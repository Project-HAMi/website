---
title: Share NVIDIA GPUs with MPS v3
description: Configure MPS v3 in HAMi and request GPU memory, compute caps, static SM partitions, or weighted timeslices.
sidebar_label: MPS v3
---

The `mps-v3` backend uses NVIDIA's own mechanisms, including cgroup memory limits and MPS compute limits, to partition GPU compute and isolate GPU memory.

## Prepare the node

- Use NVIDIA driver **r620** and NVIDIA Container Toolkit **1.20.1 or later**.
- Use a CDI-capable container runtime.
- Make sure the device plugin can access the driver-matched `nvidia-cuda-mps-control` binary and the driver libraries.

```bash
nvidia-smi --query-gpu=uuid,driver_version,mig.mode.current,mig.mode.pending --format=csv
```

## Run the MPS daemon on the host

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

## Configure a node

The following Helm example enables `server-timeslice` on `gpu-node-01`.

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
            "operatingmode": "mps-v3",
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

## Request compute and memory

Set `nvidia.com/vgpu-mode: mps-v3` on the Pod to schedule it onto a node in MPS mode. `hami.io/mps-compute-mode` selects the Pod's MPS mode and defaults to `namespace-cap`. A static SM request is charged using the chunk accounting in [Request static SMs and optional borrowing](#request-static-sms-and-optional-borrowing). Request GPU memory with `nvidia.com/gpumem` or `nvidia.com/gpumem-percentage` according to the [GPU memory request rules](./specify-device-memory-usage.md).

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
    nvidia.com/vgpu-mode: mps-v3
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

On a `namespace-cap` Pod, add the following annotations:

```yaml
metadata:
  annotations:
    nvidia.com/vgpu-mode: mps-v3
    hami.io/mps-sm-count: "16"
    hami.io/mps-sm-shareable: "true"
    hami.io/mps-sm-max-chunks: "16"
```

- `hami.io/mps-sm-count` applies to each GPU requested by every GPU container in the Pod. HAMi converts that SM count into chunks for the GPU. For how many SMs a chunk contains, see NVIDIA [Static SM Partitioning](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning).
- `hami.io/mps-sm-shareable` maps to `--shareable`. The default is `false`.
- `hami.io/mps-sm-max-chunks` maps to `--max-chunks`. The default is `0`.
- Lending, borrowing, and the chunk cap are defined in NVIDIA [SM Partition Load Balancing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing).

HAMi binds each partition to the namespace by GPU UUID and sets the namespace active-thread percentage to 100. A GPU can serve either static SM partitions or a namespace percentage at one time. The driver rejects a new partition while clients are still attached to that GPU. HAMi returns the driver error and rolls back the allocation. [NVIDIA SM borrowing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing), [NVIDIA namespace assignment](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

:::warning

Static SM partitions require a GPU with compute capability 8.0 or newer (Ampere or newer).

:::

## FAQ

`cannot connect to externally managed r620 MPS daemon at <root>/pipe`: confirm that the host daemon is running and that its `CUDA_MPS_PIPE_DIRECTORY` matches the path in the error. On the host, set `CUDA_MPS_PIPE_DIRECTORY` to that same path and run `nvidia-cuda-mps-control -p 3 compute-policy get timeslice` to repeat the probe.

`unexpected r620 server inventory row`, `unexpected r620 device inventory row`, and similar errors mean the CSV columns from `nvidia-cuda-mps-control` do not match the 620.70.06 layout. Check the driver and control-utility versions.

`1/2 CardMPSV3Incompatible` means the Pod cannot be scheduled. The device plugin strategy does not match the node, the SM count does not match the GPU chunk size, the GPU set is invalid, or one container requests GPUs with different memory or compute allocations.
