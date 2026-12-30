---
title: NVIDIA cgroup 后端
description: 使用 cgroup 限制 GPU 显存，在普通时间共享和 MPS v3 之间选择算力策略。
sidebar_label: cgroup 后端
translated: true
---

`operatingmode: cgroup` 通过 NVIDIA Container Toolkit 的 CDI hook 为容器设置每张 GPU 的显存硬上限，无需挂载 `libvgpu.so`。节点上的 `cgroup.computeMode` 决定应用如何共享算力。

| 节点配置 | 应用如何使用 GPU | 适用场景 |
| --- | --- | --- |
| `time-slicing`（默认） | 应用直接向 GPU 提交任务。HAMi 按 0 核记账，`nvidia.com/gpucores` 不生效 | 只需要限制显存 |
| `mps-v3` | 宿主机 MPS daemon 管理 server，`mpsv3.computeMode` 选择算力策略 | 需要限制活跃线程、分配静态 SM 或设置时间片权重 |

## 准备节点

- 使用 r620 或更高版本的 NVIDIA 驱动，以及 1.20.1 或更高版本的 NVIDIA Container Toolkit。
- 确认宿主机使用 cgroup v2，以下命令输出的控制器列表中应包含 `misc` 或 `dmem`。
- 容器运行时须支持 CDI。设备插件使用 UUID 标识 GPU，设备列表策略只选 `cdi-cri` 或 `cdi-annotations`，显存和算力缩放系数均设为 1。

```bash
nvidia-smi --query-gpu=uuid,driver_version --format=csv
cat /sys/fs/cgroup/cgroup.controllers
```

## 只限制显存

以下 Helm values 在 `gpu-node-01` 上启用普通时间共享。无需启动 MPS daemon。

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

Pod 注解 `nvidia.com/vgpu-mode: cgroup` 可以匹配两种算力模式。下面的 Pod 通过节点标签限定使用普通时间共享，申请一张卡和 4 GiB 显存。将镜像替换为你的 CUDA 应用。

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

两种模式都支持[按 MiB 或百分比申请显存](./specify-device-memory-usage.md)。同一容器在每张卡上的显存上限必须相同且大于 0。例如，24 GiB 和 48 GiB 的卡按 50% 计算分别是 12 GiB 和 24 GiB，无法组成一组。可以改为每卡申请 12288 MiB。请勿自行设置 `NVIDIA_GPU_MEMORY_*` 或 `CUDA_MPS_*` 环境变量。

## 使用 MPS v3 限制算力

确保设备插件可以访问与驱动配套的 `nvidia-cuda-mps-control` 和驱动库。以下示例使用 r620 的 v3 命令行接口。

### 在宿主机运行 MPS daemon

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

### 配置 MPS 节点

下面的 Helm values 将同一节点改为 `server-timeslice`。如果需要静态 SM 或活跃线程上限，将整个 `mpsv3` 对象替换为 `{"computeMode":"namespace-cap"}`。保留 `cgroup.computeMode: mps-v3`。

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

### 申请算力和显存

显式设置 `hami.io/mps-compute-mode`，让调度器只选择策略匹配的 MPS 节点。若从旧版配置迁移，节点的 `operatingmode` 和 Pod 的 `nvidia.com/vgpu-mode` 都要从 `mps-v3` 改为 `cgroup`。只打开 `devicePlugin.mpsV3.enabled` 不会切换节点的算力模式。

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

申请两张卡时使用 `nvidia.com/gpu: 2`。同一容器在每张卡上的最终显存和算力额度必须相同。不同容器可以使用完全相同或互不相交的 GPU 集合。若 GPU A 已被单卡分配使用，A+B 的请求会与现有分配冲突。

GPU compute mode 由节点管理员设置。`server-timeslice` 只接受 `DEFAULT` 模式的 GPU。`namespace-cap` 模式强烈建议使用 `EXCLUSIVE_PROCESS`。未设置 `EXCLUSIVE_PROCESS` 时，MPS server 持卡期间，直接创建的 CUDA context 可以绕开 MPS 算力限制。[NVIDIA GPU Compute Modes](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#gpu-compute-modes)

## 申请静态 SM 和可选借用

在另一台配置为 `namespace-cap` 的节点上，假设每个 chunk 有 4 个 SM，且至少有 4 个 chunk。将上例的注解替换为以下内容，移除 `nvidia.com/gpucores`。基础分区占 4 个 SM，借入后最多使用 4 个 chunk（16 个 SM）。

```yaml
metadata:
  annotations:
    nvidia.com/vgpu-mode: cgroup
    hami.io/mps-compute-mode: namespace-cap
    hami.io/mps-sm-count: "4"
    hami.io/mps-sm-shareable: "true"
    hami.io/mps-sm-max-chunks: "4"
```

- `hami.io/mps-sm-count` 适用于 Pod 内每个 GPU 容器申请的每张卡。HAMi 按该卡的 chunk 把这个 SM 数换成 chunk。chunk 与 SM 关系见 NVIDIA [Static SM Partitioning](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning)。
- `hami.io/mps-sm-shareable` 对应 `--shareable`。默认 `false`。
- `hami.io/mps-sm-max-chunks` 对应 `--max-chunks`。默认 `0`。
- 借出、借入和 chunk 上限的含义见 NVIDIA [SM Partition Load Balancing](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing)。

HAMi 按 GPU UUID 将分区绑定到 namespace，并将 namespace 的活跃线程百分比设为 100。同一 GPU 同时只支持静态 SM 分区或 namespace 百分比。该 GPU 仍有客户端时，驱动会拒绝创建新分区。HAMi 返回驱动错误并回滚这次分配。[NVIDIA SM 借用](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#sm-partition-load-balancing)、[NVIDIA namespace 绑定](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

:::warning

静态 SM 分区要求计算能力 8.0 或更高的 GPU（Ampere 及更新架构）。

:::

## 检查节点状态

设备插件启动成功后发布算力模式标签。切换模式前先排空相关工作负载，更新配置并重启设备插件，再检查标签。

```bash
kubectl get nodes -L hami.io/cgroup-compute,hami.io/cgroup-fallback
```

正常情况下，`hami.io/cgroup-compute` 为 `time-slicing` 或 `mps-v3`。驱动低于 r620 时，插件默认启动失败。只有显式设置节点的 `cgroup.fallbackToHamiCore: true`，旧驱动才会触发回退。此时两个标签分别为 `hami-core` 和 `driver-before-620`，要求 `cgroup` 的 Pod 无法匹配该节点。CDI 或控制器检查失败不会触发此回退。

## 常见问题

`CardCgroupMemoryMismatch` 表示同一容器选中的多张卡显存额度不一致。检查百分比换算后的 MiB 数。

`cannot connect to externally managed r620 MPS daemon at <root>/pipe`：确认宿主机 daemon 已启动，且它的 `CUDA_MPS_PIPE_DIRECTORY` 与该路径一致。在宿主机把同一路径设为 `CUDA_MPS_PIPE_DIRECTORY` 后，执行 `nvidia-cuda-mps-control -p 3 compute-policy get timeslice` 可以复现这次探测。

`unexpected r620 server inventory row`、或 `unexpected r620 device inventory row` 类似错误： `nvidia-cuda-mps-control` 的 CSV 列与 620.70.06 不一致。核对驱动和控制工具版本。

`1/2 CardMPSV3Incompatible` 无法调度：Pod 请求的策略与节点不一致、SM 数量与卡的 chunk 不匹配、GPU 集合非法，或同一容器申请了显存和算力不一致的 GPU。
