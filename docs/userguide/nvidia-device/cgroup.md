---
title: NVIDIA cgroup backend
description: Set hard GPU memory limits with cgroup and choose between time-slicing and MPS v3.
sidebar_label: cgroup backend
---

With `operatingmode: cgroup`, the NVIDIA Container Toolkit CDI hook sets a hard memory limit per GPU for each container. HAMi leaves `libvgpu.so` out of the container. Set `cgroup.computeMode` on each node to choose how applications share compute.

| Node setting | How applications use the GPU | When to use it |
| --- | --- | --- |
| `time-slicing` (default) | Applications submit work directly to the GPU. HAMi charges zero cores and ignores `nvidia.com/gpucores` | You need only a memory limit |
| `mps-v3` | A host MPS daemon manages servers. Set `mpsv3.computeMode` to choose a policy | You need an active-thread cap, static SM partitions or weighted timeslices |

## Prepare the node

- Use NVIDIA driver r620 or later and NVIDIA Container Toolkit 1.20.1 or later.
- Check that the host uses cgroup v2. The controller list below must include `misc` or `dmem`.
- Use a CDI-capable runtime and UUID device IDs. Select only `cdi-cri` or `cdi-annotations` and set both memory and core scaling to 1.

```bash
nvidia-smi --query-gpu=uuid,driver_version --format=csv
cat /sys/fs/cgroup/cgroup.controllers
```

## Limit memory with time-slicing

These Helm values enable time-slicing on `gpu-node-01`. You can leave the MPS daemon stopped.

```yaml
devicePlugin:
  deviceListStrategy: cdi-cri
  nodeConfiguration:
    config: |
      {
        "nodeconfig": [
          {
            "name": "gpu-node-01",
            "operatingmode": "cgroup",
            "cgroup": {"computeMode": "time-slicing"},
            "devicememoryscaling": 1,
            "devicecorescaling": 1
          }
        ]
      }
```

The Pod annotation `nvidia.com/vgpu-mode: cgroup` matches both compute modes. This Pod uses a node label to select only time-slicing nodes and requests 4 GiB on one GPU. Replace the image with your CUDA application.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: memory-only
  annotations:
    nvidia.com/vgpu-mode: cgroup
spec:
  nodeSelector:
    hami.io/cgroup-compute: time-slicing
  restartPolicy: Never
  containers:
    - name: app
      image: your-cuda-application:tag
      resources:
        limits:
          nvidia.com/gpu: 1
          nvidia.com/gpumem: 4096
```

Both modes accept [memory requests in MiB or as a percentage](./specify-device-memory-usage.md). A container needs the same positive limit on every GPU. For example, 50% of a 24 GiB GPU and a 48 GiB GPU gives 12 GiB and 24 GiB, so the scheduler cannot pair them. Request 12288 MiB per GPU to use the same limit on both. Leave `NVIDIA_GPU_MEMORY_*` and `CUDA_MPS_*` variables to HAMi.

## Control compute with MPS v3

Give the device plugin access to the driver libraries and the matching `nvidia-cuda-mps-control` binary. The examples use the r620 v3 CLI.

### Run the MPS daemon on the host

Start a dedicated daemon on each MPS v3 node before enabling the device plugin. The following systemd unit is an example.

Save the following as `/etc/nvidia-mps/hami-mps-v3.toml`. [NVIDIA v3 configuration file](https://docs.nvidia.com/deploy/mps/620/mpsv3-configuration-file.html)

```toml
schema_version = "1.0"

[features.context-share]
enabled = true
default_socket = "off"
```

```ini
[Unit]
Description=HAMi NVIDIA MPS v3 daemon

[Service]
Type=simple
Environment=CUDA_MPS_PIPE_DIRECTORY=/var/run/hami/mps-v3/pipe
Environment=CUDA_MPS_LOG_DIRECTORY=/var/run/hami/mps-v3/log
ExecStartPre=/usr/bin/mkdir -p /var/run/hami/mps-v3/pipe /var/run/hami/mps-v3/log
ExecStart=/usr/bin/nvidia-cuda-mps-control -p 3 -f -m -a /etc/nvidia-mps/hami-mps-v3.toml

[Install]
WantedBy=multi-user.target
```

Save the unit as `/etc/systemd/system/hami-mps-v3.service` and run the following on the node.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now hami-mps-v3.service
sudo env CUDA_MPS_PIPE_DIRECTORY=/var/run/hami/mps-v3/pipe \
  nvidia-cuda-mps-control -p 3 compute-policy get timeslice
```

The device plugin connects only to a daemon that is already running. Drain MPS workloads before stopping or restarting the host service.

### Configure the MPS node

These alternative Helm values select `server-timeslice` on the same node. For static SMs or an active-thread cap, replace the entire `mpsv3` object with `{"computeMode":"namespace-cap"}`. Keep `cgroup.computeMode: mps-v3`.

```yaml
devicePlugin:
  deviceListStrategy: cdi-cri
  mpsV3:
    enabled: true
    binary: nvidia-cuda-mps-control
  nodeConfiguration:
    config: |
      {
        "nodeconfig": [
          {
            "name": "gpu-node-01",
            "operatingmode": "cgroup",
            "cgroup": {"computeMode": "mps-v3"},
            "devicememoryscaling": 1,
            "devicecorescaling": 1,
            "mpsv3": {
              "computeMode": "server-timeslice",
              "timeslice": "long",
              "timesliceYieldLevel": 1
            }
          }
        ]
      }
```

### Request compute and memory

Set `hami.io/mps-compute-mode` explicitly to select MPS nodes with the matching policy. When migrating an older configuration, change both the node's `operatingmode` and the Pod's `nvidia.com/vgpu-mode` from `mps-v3` to `cgroup`. Enabling `devicePlugin.mpsV3.enabled` alone leaves the node's compute mode unchanged.

| Strategy | Meaning of `nvidia.com/gpucores: 25` |
| --- | --- |
| `namespace-cap` | CUDA client contexts attached to the namespace have a 25% active-thread cap. The cap applies per context. |
| `server-timeslice` | The container's server uses 25% of the daemon's base compute timeslice. Actual GPU time and throughput depend on which servers have work ready to run. |

The following Pod requests 4 GiB of GPU memory and 25% of the base timeslice.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: mps-training
  annotations:
    nvidia.com/vgpu-mode: cgroup
    hami.io/mps-compute-mode: server-timeslice
spec:
  restartPolicy: Never
  containers:
    - name: training
      image: your-cuda-application:tag
      resources:
        limits:
          nvidia.com/gpu: 1
          nvidia.com/gpumem: 4096
          nvidia.com/gpucores: 25
```

Use `nvidia.com/gpu: 2` for two GPUs. Each GPU in a container must receive the same final memory and compute allocation. GPU sets can be identical or disjoint across containers. A request for GPUs A and B conflicts with an existing allocation for A alone.

The node administrator sets the GPU compute mode. `server-timeslice` accepts only GPUs in `DEFAULT`. `namespace-cap` should use `EXCLUSIVE_PROCESS`. Without `EXCLUSIVE_PROCESS`, a direct CUDA context can bypass the MPS compute limit while the server holds the GPU. [NVIDIA GPU Compute Modes](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#gpu-compute-modes)

## Request static SMs and optional borrowing

On a node configured for `namespace-cap`, assume four SMs per chunk and at least four chunks. Replace the previous Pod's annotations with the following and remove `nvidia.com/gpucores`. The base partition has four SMs. Borrowing can increase it to four chunks (16 SMs).

```yaml
metadata:
  annotations:
    nvidia.com/vgpu-mode: cgroup
    hami.io/mps-compute-mode: namespace-cap
    hami.io/mps-sm-count: "4"
    hami.io/mps-sm-shareable: "true"
    hami.io/mps-sm-max-chunks: "4"
```

- `hami.io/mps-sm-count` applies to each GPU requested by every GPU container in the Pod. HAMi converts that SM count into chunks for the GPU. For how many SMs a chunk contains, see NVIDIA [Static SM Partitioning](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning).
- `hami.io/mps-sm-shareable` maps to `--shareable`. The default is `false`.
- `hami.io/mps-sm-max-chunks` maps to `--max-chunks`. The default is `0`.
- Lending, borrowing, and the chunk cap are defined in NVIDIA [SM Partition Load Balancing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing).

HAMi binds each partition to the namespace by GPU UUID and sets the namespace active-thread percentage to 100. A GPU can serve either static SM partitions or a namespace percentage at one time. The driver rejects a new partition while clients are still attached to that GPU. HAMi returns the driver error and rolls back the allocation. [NVIDIA SM borrowing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing), [NVIDIA namespace assignment](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

:::warning

Static SM partitions require a GPU with compute capability 8.0 or newer (Ampere or newer).

:::

## Check node status

The plugin publishes its compute mode after startup. Drain affected workloads before switching modes, apply the configuration, restart the device plugin and check the labels.

```bash
kubectl get nodes -L hami.io/cgroup-compute,hami.io/cgroup-fallback
```

Expect `hami.io/cgroup-compute` to show `time-slicing` or `mps-v3`. With a driver older than r620, startup fails by default. Set `cgroup.fallbackToHamiCore: true` on the node to allow fallback for an old driver. The labels then read `hami-core` and `driver-before-620`, respectively. Pods that require `cgroup` cannot use that node. CDI or controller errors do not trigger fallback.

## FAQ

`CardCgroupMemoryMismatch` means a container would receive different limits across GPUs. Check the MiB values after percentage conversion.

`cannot connect to externally managed r620 MPS daemon at <root>/pipe`: confirm that the host daemon is running and that its `CUDA_MPS_PIPE_DIRECTORY` matches the path in the error. On the host, set `CUDA_MPS_PIPE_DIRECTORY` to that same path and run `nvidia-cuda-mps-control -p 3 compute-policy get timeslice` to repeat the probe.

`unexpected r620 server inventory row`, `unexpected r620 device inventory row`, and similar errors mean the CSV columns from `nvidia-cuda-mps-control` do not match the 620.70.06 layout. Check the driver and control-utility versions.

`1/2 CardMPSV3Incompatible` means the Pod cannot be scheduled. The requested strategy does not match the node, the SM count does not match the GPU chunk size, the GPU set is invalid, or one container requests GPUs with different memory or compute allocations.
