---
title: 使用 MPS v3 共享 NVIDIA GPU
description: 在 HAMi 中配置 MPS v3，并申请显存、算力上限、静态 SM 分区或加权时间片。
sidebar_label: MPS v3
translated: true
---

`mps-v3` 后端通过 NVIDIA 原生机制（包括 cgroup 显存限制，mps 算力限制）实现 GPU 算力切分和显存隔离。

## 准备节点

- 使用 **NVIDIA r620 驱动**和 **NVIDIA Container Toolkit 1.20.1 或更新版本**。
- 使用支持 CDI 的容器运行时。
- 确保 device plugin 能访问与驱动配套的 `nvidia-cuda-mps-control` 和驱动库。

```bash
nvidia-smi --query-gpu=uuid,driver_version,mig.mode.current,mig.mode.pending --format=csv
```

## 在宿主机运行 MPS daemon

在启用 MPS v3 的节点上先启动专用 daemon，再启用设备插件。下面是 systemd unit 示例：

将以下内容保存为 `/etc/nvidia-mps/hami-mps-v3.toml`。[NVIDIA v3 配置文件](https://docs.nvidia.com/deploy/mps/620/mpsv3-configuration-file.html)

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

保存为 `/etc/systemd/system/hami-mps-v3.service` 后，在节点上执行：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now hami-mps-v3.service
sudo env CUDA_MPS_PIPE_DIRECTORY=/var/run/hami/mps-v3/pipe \
  nvidia-cuda-mps-control -p 3 compute-policy get timeslice
```

设备插件只连接已有 daemon。停止或重启节点服务前，先排空 MPS 工作负载。

## 配置节点

以下示例 Helm 配置在 `gpu-node-01` 上启用 `server-timeslice`。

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

## 申请算力和显存

在 Pod 上设置 `nvidia.com/vgpu-mode: mps-v3` 指定调度到 mps 模式的节点上。Pod 的 `hami.io/mps-compute-mode` 指定节点的 mps 模式，默认为 `namespace-cap`。静态 SM 申请改按[申请静态 SM 和可选借用](#申请静态-sm-和可选借用)里的 chunk 额度记账。按[显存申请规则](./specify-device-memory-usage.md)使用 `nvidia.com/gpumem` 或 `nvidia.com/gpumem-percentage`。

| 策略 | `nvidia.com/gpucores: 25` 的含义 |
| --- | --- |
| `namespace-cap` | 已接入该 namespace 的 CUDA client context 受 25% 的活跃线程上限约束，这个值按 context 生效。 |
| `server-timeslice` | 容器专属 server 的时间片长度为 daemon 基础时间片的 25%。实际 GPU 时间和吞吐取决于各 server 有多少任务就绪。 |

以下 Pod 申请 4 GiB 显存和基础时间片长度的 25%。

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

申请两张卡时使用 `nvidia.com/gpu: 2`。同一容器在每张卡上的最终显存和算力额度必须相同。不同容器可以使用完全相同或互不相交的 GPU 集合。若 GPU A 已被单卡分配使用，A+B 的请求会与现有分配冲突。

GPU compute mode 由节点管理员设置。`server-timeslice` 只接受 `DEFAULT` 模式的 GPU。`namespace-cap` 模式强烈建议使用 `EXCLUSIVE_PROCESS`。未设置 `EXCLUSIVE_PROCESS` 时，MPS server 持卡期间，直接创建的 CUDA context 可以绕开 MPS 算力限制。[NVIDIA GPU Compute Modes](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#gpu-compute-modes)

## 申请静态 SM 和可选借用

在 `namespace-cap`模式下， 在Pod 上添加以下注解：

```yaml
metadata:
  annotations:
    nvidia.com/vgpu-mode: mps-v3
    hami.io/mps-sm-count: "16"
    hami.io/mps-sm-shareable: "true"
    hami.io/mps-sm-max-chunks: "16"
```

- `hami.io/mps-sm-count` 适用于 Pod 内每个 GPU 容器申请的每张卡。HAMi 按该卡的 chunk 把这个 SM 数换成 chunk。chunk 与 SM 关系见 NVIDIA [Static SM Partitioning](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning)。
- `hami.io/mps-sm-shareable` 对应 `--shareable`。默认 `false`。
- `hami.io/mps-sm-max-chunks` 对应 `--max-chunks`。默认 `0`。
- 借出、借入和 chunk 上限的含义见 NVIDIA [SM Partition Load Balancing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing)。

HAMi 按 GPU UUID 将分区绑定到 namespace，并将 namespace 的活跃线程百分比设为 100。同一 GPU 同时只支持静态 SM 分区或 namespace 百分比。该 GPU 仍有客户端时，驱动会拒绝创建新分区。HAMi 返回驱动错误并回滚这次分配。[NVIDIA SM 借用](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing)、[NVIDIA namespace 绑定](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

:::warning

静态 SM 分区要求计算能力 8.0 或更高的 GPU（Ampere 及更新架构）。

:::

## 常见问题

`cannot connect to externally managed r620 MPS daemon at <root>/pipe`：确认宿主机 daemon 已启动，且它的 `CUDA_MPS_PIPE_DIRECTORY` 与该路径一致。在宿主机把同一路径设为 `CUDA_MPS_PIPE_DIRECTORY` 后，执行 `nvidia-cuda-mps-control -p 3 compute-policy get timeslice` 可以复现这次探测。

`unexpected r620 server inventory row`、或 `unexpected r620 device inventory row` 类似错误： `nvidia-cuda-mps-control` 的 CSV 列与 620.70.06 不一致。核对驱动和控制工具版本。

`1/2 CardMPSV3Incompatible` 无法调度：设备插件策略与节点不一致、SM 数量与卡的 chunk 不匹配、GPU 集合非法，或同一容器申请了显存和算力不一致的 GPU。
