---
title: NVIDIA MPS v3 backend design
description: Architecture, GPU scheduling, allocation, recovery, and cleanup for the HAMi MPS v3 backend.
sidebar_label: MPS v3 design
---

MPS v3 is a compute mode of the [NVIDIA cgroup backend](../userguide/nvidia-device/cgroup.md). Both modes use the NVIDIA Container Toolkit `apply-cuda-memory-limits` CDI hook. Time-slicing skips the MPS manager and publishes a CDI entry with the memory settings. The diagram shows the allocation path with MPS enabled.

## Architecture

```mermaid
%% title: MPS v3 backend architecture
flowchart TB
    subgraph HAMi["HAMi internals"]
        direction LR
        S["Scheduler"] --> D["Device plugin"]
        D --> M["MPS manager"]
        M <--> ST["Node state"]
        D --> G["Physical GPU CDI"]
        M --> A["Allocation CDI"]
    end
    subgraph External["External components"]
        direction LR
        N["MPS daemon"]
        R["Container runtime"]
        R --> W["CUDA application"]
        W -->|namespace socket| N
    end
    M -->|MPS control CLI| N
    A --> R
    G --> R
    D -.->|CDI device ID| R
    class S,D,M,ST,G,A accent
    class N,R,W info
```

The scheduler matches the node strategy and accounts for each GPU. The device plugin reads allocation annotations, and the MPS manager checks resource ownership and records allocation intent and completion on the node. HAMi generates the allocation CDI with a read-only socket mount and environment variables for routing and memory. The container runtime applies its mount and environment edits, and the CUDA client connects to the NVIDIA MPS namespace through the mounted socket. The device plugin uses NVIDIA Container Toolkit libraries to generate and publish the physical GPU CDI. The runtime invokes the memory hook specified in that CDI.

## Scheduling contract

The device plugin reports `Mode=cgroup` and records `cgroupComputeMode` in `CustomInfo`. The scheduler first matches the Pod's device mode. An explicit MPS policy or static SM request requires `cgroupComputeMode=mps-v3`. On MPS GPUs the scheduler matches `mpsV3ComputeStrategy`, defaulting the Pod policy to `namespace-cap`. Time-slicing charges zero cores. If a node switches to time-slicing after scheduling, the plugin rejects allocations with MPS annotations or a nonzero core assignment.

The scheduler retains each container's GPU set alongside aggregate Pod usage. Percentage and timeslice requests use a 100-unit budget per GPU. A parsed core count of zero costs 100 units.

| Strategy | Server identity | Runtime provisioning |
| --- | --- | --- |
| `namespace-cap` | Sorted GPU UUID set | One namespace per Pod UID and container name. HAMi sets its active-thread percentage or assigns a static SM partition on every GPU. |
| `server-timeslice` | Pod UID, container name, and sorted GPU UUID set | One server per GPU container. HAMi programs and reads back `timeslice-pct` before the container starts and sets the namespace percentage to 100. |

Each container uses the same memory and compute allocation on every requested GPU. Identical GPU sets can share a server in `namespace-cap` and can have independent servers in `server-timeslice`. Partial overlaps are rejected by scheduling and checked again by the manager. Percentage and static SM provisioning cannot share a GPU.

Static partitions must fit the remaining SM count. Only one partition can take the GPU's remainder. Rounded charges can add up to more than 100 while the partitions still fit. Before creating static partitions, the manager checks the driver-reported total SMs and chunks against the scheduler geometry. The scheduler charges `ceil(base SMs / total SMs × 100)`. If lending or borrowing is enabled, the base must consist of whole chunks. The finite maximum must cover the base and fit the GPU. The driver's runtime borrowing decisions do not change scheduler reservations.

## Allocation and runtime

### Allocation flow

```mermaid
%% title: MPS v3 allocation flow
flowchart TD
    V["Validate request"] --> CP["Check policy for new server"]
    CP --> I["Record intent"]
    I --> B{"Compute strategy"}
    B -->|server-timeslice| T["Create weighted server"]
    B -->|namespace-cap| C["Get shared server"]
    T --> TN["Create namespace"]
    C --> CN["Configure namespace"]
    TN --> Q["Verify allocation"]
    CN --> Q
    Q --> P["Publish CDI and save state"]
    P --> A["Return Allocate response"]
    T -.->|Operation failed| X["Roll back"]
    C -.-> X
    TN -.-> X
    CN -.-> X
    Q -.-> X
    P -.-> X
    class V,CP,I,B accent
    class T,C,TN,CN,Q,P run
    class A ok
    class X bad
```

1. Resolve the GPU set and check the allocation's strategy, memory, and compute settings. Check that any server to be reused has recorded ownership.
2. If the allocation requires a new server, check the daemon compute policy first. Persist the allocation intent with stable resource names before creating allocation resources.
3. Create or reuse the server. Set the weight for a new timeslice server before creating the namespace. For static SM requests, create each GPU's partition and bind it to the namespace using a separate `namespace set --device=<uuid> --sm-partition=<name>` operation.
4. Check the server's GPU set, namespace percentage, timeslice weight where applicable, and the socket. Read `sm-partitions` by GPU UUID and check the underlying partition configuration. Recovery checks base chunks, remainder, lending and borrowing parameters, and binding. Changes to effective SM capacity during borrowing are expected.
5. Publish the allocation's CDI entry and persist the completed state before returning the allocation. If any container in the request fails, roll back the resources newly created for that request.

The allocation-specific CDI entry supplies the read-only namespace socket mount, `CUDA_MPS_PIPE_DIRECTORY`, and `NVIDIA_GPU_MEMORY_REQUEST=0` and `NVIDIA_GPU_MEMORY_LIMIT` in MiB. The physical GPU's CDI entry invokes the Toolkit hook during `createRuntime`. The namespace mount exposes only the allocated namespace. For each GPU, the namespace’s SM partition assignment takes precedence over the client’s `CUDA_MPS_SM_PARTITION` setting. [NVIDIA namespace assignments](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

Compute routing uses the namespace socket. A future cgroup routing integration requires a Toolkit interface that can bind the real container cgroup before startup, refresh the mapping on restart, and remove it on exit. Startup must fail if that mapping fails, and the memory hook must still run. [NVIDIA cgroup matching](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#cgroup-matching)

The memory environment variables supply values to the hook. At container creation, Toolkit reads the OCI configuration, resolves the container's cgroup and applies the GPU memory limits by UUID through NVML. At startup HAMi verifies that the physical GPU CDI entries include this hook. The webhook rejects explicit `CUDA_MPS_*` and `NVIDIA_GPU_MEMORY_*` environment variables on GPU containers that explicitly select cgroup or request MPS. Allocation also checks the explicit environment.

Management commands use the r620 v3 interface. Static partitions use v3 chunk sizes and explicitly request any remainder. The namespace binds a partition by name for each GPU. Both protocols use `CUDA_MPS_PIPE_DIRECTORY`, and in v3 it can select the namespace socket directory directly. [NVIDIA static partitioning](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning) · [NVIDIA namespace routing](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#namespace-routing)

## Daemon, recovery, and cleanup

The manager takes an exclusive lock on the dedicated state directory. It records the state version, Pod and container identity, GPU set, limits, SM options, resource names, and preparation status in `allocations.json`. It uses the node's Pod list to reconcile these records with the daemon.

The plugin checks the daemon compute policy at startup and again before creating a server. When the timeslice differs and the daemon has no servers, HAMi reapplies the timeslice and reads it back. HAMi cannot clear an explicit yield level. Returning yield to `unset` requires a drained host daemon restart with the yield setting omitted. A mismatch while a server exists rejects the new allocation. r620 accepts only `1` or `2` as explicit yield levels. [NVIDIA weighted timeslicing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#weighted-timeslicing)

Operator-facing compute mode requirements are in the [user guide](../userguide/nvidia-device/cgroup.md#request-compute-and-memory). The plugin warns when a `namespace-cap` GPU is outside `EXCLUSIVE_PROCESS`. It marks a `server-timeslice` GPU incompatible unless that GPU is in `DEFAULT`.

The reconciler attempts a pass every five seconds. A single read checks daemon liveness, with three consecutive failures marking MPS GPUs unhealthy. A failed allocation health check or pending cleanup marks only the GPUs in that allocation unhealthy. Device registration reads an immutable snapshot of successfully persisted allocations, so it can report GPU ownership while an allocation or cleanup command is in progress. Persisted intents and failed cleanups retain ownership in that snapshot.

Configuration checks use individual `get` fields where possible. Resource presence and static partition attributes still use r620 CSV inventories. The parser expects the 620.70.06 `sm-partition list --all` layout with the contract timeout column before status. An unknown layout fails the affected operation and preserves existing records.

At plugin startup, HAMi disables automatic UID server creation on the daemon’s main socket. An external daemon restart restores its startup settings. Configure `default_socket = "off"` in the daemon TOML so this v2 compatibility route stays disabled across daemon restarts. [NVIDIA v3 configuration file](https://docs.nvidia.com/deploy/mps/620/mpsv3-configuration-file.html)

Recovery reuses valid resources for live Pods. An unknown state version, an incompatible compute strategy, an unreachable daemon, or an unowned MPS server blocks startup. Missing or inconsistent resources for an individual allocation make its GPUs unhealthy and retain the allocation record. When the daemon survives, a manager restart can reconnect and validate the existing allocation. The host service owns the daemon lifecycle. If the host daemon restarts and an existing allocation loses its server, namespace, or SM partition, the next allocation health check marks the GPUs in that allocation unhealthy. Recover the affected workloads through Kubernetes.

The manager uses cached Pod state to identify cleanup candidates and confirms absence or termination with the API server before reclaiming a prepared allocation. It persists cleanup intent before deleting resources and clears the prepared flag once the namespace is gone. Reclamation deletes the namespace without force, deletes its partitions, deletes the server once it has no remaining allocations, then removes the allocation's CDI entry and state. r620 refuses namespace deletion while clients are attached. Failed cleanup retains its record for retry. Normal container restarts keep their allocation because kubelet can reuse its Allocate response.
