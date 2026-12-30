---
title: NVIDIA MPS v3 后端设计
description: HAMi MPS v3 后端的架构、调度、分配、恢复和回收。
sidebar_label: MPS v3 设计
translated: true
---

MPS v3 是 [NVIDIA cgroup 后端](../userguide/nvidia-device/cgroup.md)的一种算力模式。两种模式都由 NVIDIA Container Toolkit 的 `apply-cuda-memory-limits` CDI hook 设置显存上限。普通时间共享跳过 MPS 管理器，直接发布带显存参数的 CDI 条目。下图展示启用 MPS 后的分配路径。

## 架构

```mermaid
%% title: MPS v3 后端架构
flowchart TB
    subgraph HAMi["HAMi 内部"]
        direction LR
        S["调度器"] --> D["设备插件"]
        D --> M["MPS 管理器"]
        M <--> ST["节点状态"]
        D --> G["物理 GPU CDI"]
        M --> A["分配 CDI"]
    end
    subgraph External["外部组件"]
        direction LR
        N["MPS daemon"]
        R["容器运行时"]
        R --> W["CUDA 应用"]
        W -->|namespace socket| N
    end
    M -->|MPS control CLI| N
    A --> R
    G --> R
    D -.->|CDI device ID| R
    class S,D,M,ST,G,A accent
    class N,R,W info
```

调度器匹配节点策略并核算每卡额度。设备插件读取分配注解，由 MPS 管理器验证资源归属，并在节点上记录分配意图和完成状态。HAMi 生成每次分配的专属 CDI，提供只读 socket 挂载、路由和显存环境变量。容器运行时应用其中的挂载和环境变量，CUDA 客户端通过挂载的 socket 连接 NVIDIA MPS namespace。设备插件调用 NVIDIA Container Toolkit 的库生成并发布物理 GPU CDI。该配置包含显存 hook，由容器运行时调用。

## 调度契约

设备插件上报 `Mode=cgroup`，并在 `CustomInfo` 中记录 `cgroupComputeMode`。调度器先匹配 Pod 的设备模式。显式请求 MPS 策略或静态 SM 时，只有 `cgroupComputeMode=mps-v3` 的卡能通过检查。调度器再匹配 `mpsV3ComputeStrategy`，未指定策略时按 `namespace-cap` 处理。普通时间共享按 0 核记账。若节点在调度后切换到普通时间共享，设备插件会拒绝带有 MPS 注解或非零算力分配的请求。

调度器在汇总 Pod 用量的同时保留各容器的 GPU 集合。百分比和时间片请求共用每卡 100 单位的算力预算，解析结果为 0 时按 100 记账。

| 策略 | Server 身份 | 运行时配置 |
| --- | --- | --- |
| `namespace-cap` | 排序后的 GPU UUID 集合 | 每个 Pod UID 和容器名对应一个 namespace，设置活跃线程百分比或逐卡绑定静态分区。 |
| `server-timeslice` | Pod UID、容器名和排序后的 GPU UUID 集合 | 每个 GPU 容器使用独立 server。容器启动前写入并回读 `timeslice-pct`，namespace 百分比设为 100。 |

同一容器在每张卡上使用相同的显存和算力额度。相同 GPU 集合在 `namespace-cap` 下可共用 server，在 `server-timeslice` 下可运行多个独立 server。调度器和管理器均拒绝部分重叠的集合。同一 GPU 不能混用静态 SM 分区和 namespace 百分比。

静态分区按剩余 SM 数判断能否分配。每卡的余数 SM 只能分配一次。各分区向上取整后的算力之和即使超过 100，也不会单凭这个值拒绝分配。创建静态分区前，管理器核对驱动报告的总 SM 数和 chunk 数。调度器按 `ceil(基础 SM 数 / 总 SM 数 × 100)` 记账。开启借出或借入时，基础额度须由整 chunk 组成，有限峰值须覆盖基础额度并符合每卡容量。驱动在运行时决定借用量，调度预留保持基础额度。

## 分配与容器启动

### 分配流程

```mermaid
%% title: MPS v3 分配流程
flowchart TD
    V["校验请求"] --> CP["新建 server 前核对策略"]
    CP --> I["记录意图"]
    I --> B{"算力策略"}
    B -->|server-timeslice| T["创建加权 server"]
    B -->|namespace-cap| C["获取共享 server"]
    T --> TN["创建 namespace"]
    C --> CN["配置 namespace"]
    TN --> Q["回读校验"]
    CN --> Q
    Q --> P["发布 CDI 并落盘"]
    P --> A["返回 Allocate 响应"]
    T -.->|操作失败| X["回滚"]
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

1. 校验 GPU 集合、策略、显存和算力设置。复用 server 前验证其归属。
2. 如需新建 server，先核对 daemon 的 compute policy。创建分配资源前，将资源名称和分配意图写入节点状态。
3. 创建或复用 server。新时间片 server 先设置权重，再创建 namespace。静态 SM 请求先按卡创建分区，再逐卡单独执行 `namespace set --device=<uuid> --sm-partition=<name>`。
4. 回读 GPU 集合、namespace 百分比、时间片权重和 SM 绑定，检查 socket。静态分区校验覆盖基础 chunks、余数、借出和借入选项。借用造成的有效 SM 数变化属于正常运行行为。
5. 发布专属 CDI 并持久化准备完成状态，再返回分配结果。请求内任一容器分配失败时，回滚本次新建的资源。

分配专属 CDI 提供只读 namespace socket 挂载、`CUDA_MPS_PIPE_DIRECTORY` 和`NVIDIA_GPU_MEMORY_REQUEST=0` 和以 MiB 表示的 `NVIDIA_GPU_MEMORY_LIMIT`。物理 GPU CDI 的 `createRuntime` hook 在应用启动前配置显存上限。对于每张 GPU，namespace 的 SM 分区绑定优先于客户端的 `CUDA_MPS_SM_PARTITION` 设置。[NVIDIA namespace 绑定](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#sm-partition-assignments)

本版通过专属 namespace socket 路由算力。接入 cgroup 路由需要 Toolkit 提供正式接口，在容器启动前绑定真实 cgroup、重启时更新映射、退出时清理。绑定失败须阻止启动，并保留显存 hook 的正常执行。[NVIDIA cgroup 路由](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#cgroup-matching)

显存环境变量给 hook 传递额度。Toolkit 在容器创建时读取 OCI 配置，定位实际的容器 cgroup，并通过 NVML 按 GPU UUID 应用显存额度。HAMi 启动时校验物理 GPU 的 CDI 条目是否包含该 hook。显式选择 cgroup 或请求 MPS 的 GPU 容器在 webhook 阶段会被拒绝设置保留的 `CUDA_MPS_*` 和 `NVIDIA_GPU_MEMORY_*` 环境变量。分配阶段也会检查显式环境变量。

管理命令通过 r620 的 v3 接口执行。静态分区使用 v3 的 chunk 规格并显式申请余数 SM，由 namespace 按卡绑定分区名。`CUDA_MPS_PIPE_DIRECTORY` 是两种协议共用的变量，在 v3 下可直接选择 namespace 的 socket 目录。 [NVIDIA 静态分区](https://docs.nvidia.com/deploy/mps/620/when-to-use-mps.html#static-sm-partitioning) · [NVIDIA namespace 路由](https://docs.nvidia.com/deploy/mps/620/mpsv3-namespaces.html#namespace-routing)

## Daemon、恢复与回收

管理器对专用状态目录加独占锁，在 `allocations.json` 记录版本、Pod 与容器身份、GPU 集合、额度、SM 选项、资源名称和准备状态。启动时根据权威节点 Pod 列表和 daemon 状态恢复分配。

插件启动时检查 daemon 的 compute policy。创建新 server 前会再次核对基础时间片和 yield。daemon 没有 server 且基础时间片不一致时，HAMi 会重新设置时间片并回读。插件不能清除已经写上的 yield。要恢复到 `unset`，须排空并重启宿主机 daemon，同时省略其启动配置中的 yield。已有 server 时，配置不符会使该次分配失败。r620 只允许显式设置 yield 为 `1` 或 `2`。[NVIDIA 加权时间片](https://docs.nvidia.com/deploy/mps/620/mpsv3-interface.html#weighted-timeslicing)

各策略的计算模式要求见[用户指南](../userguide/nvidia-device/cgroup.md#申请算力和显存)。`namespace-cap` 下，GPU 不在 `EXCLUSIVE_PROCESS` 时插件只告警。`server-timeslice` 下，GPU 不在 `DEFAULT` 时插件将其标为不兼容。

后台对账每 5 秒尝试执行一轮。它用一次只读查询检查 daemon 连通性，连续三次查询失败会将 MPS GPU 标记为不健康。单个分配的健康检查失败或回收未完成时，只会将该分配涉及的 GPU 标为不健康。设备上报读取最近一次成功落盘的只读快照，无需等待分配或清理中的 MPS CLI 调用。分配意图和清理失败的记录继续保留 GPU 归属。

配置检查优先使用 `get` 字段。资源是否存在和静态分区属性仍通过 r620 CSV 查询。静态分区解析按 620.70.06 的 `sm-partition list --all` 输出校验，要求状态列前有 contract timeout 列。未知格式会使受影响的操作报错并保留已有记录。

HAMi 在插件启动时关闭 daemon 主 socket 的 UID 自动建 server 功能。外部 daemon 重启后会恢复其启动配置。部署时应通过 daemon 的 TOML 文件设置 `default_socket = "off"`，以便每次启动都禁用这条 v2 兼容路由。 [NVIDIA v3 配置文件](https://docs.nvidia.com/deploy/mps/620/mpsv3-configuration-file.html)

恢复复用仍与记录一致的资源。遇到未知的状态版本、策略不匹配、daemon 无法连接或已有不归 HAMi 管理的 server 时，管理器拒绝启动。单个分配的资源缺失或配置不一致时，保留分配记录并将对应 GPU 标记为不健康。仅重启管理器时，可以重新连接仍存活的 daemon。daemon 由宿主机服务托管，插件重启后重新连接。如果宿主机 daemon 重启，导致已有分配的 server、namespace 或 SM 分区丢失，下一次分配健康检查会将该分配的 GPU 标记为不健康。通过 Kubernetes 恢复受影响的工作负载。

管理器用 Pod 缓存筛选待回收分配，并在回收已准备好的分配前通过 API Server 确认 Pod 已终止或不存在。管理器先持久化清理意图，确认 namespace 已删除后再清除准备完成标志。回收依次执行非强制删除 namespace、删除分区、删除无引用 server，再移除 CDI 和状态。r620 会拒绝删除仍有客户端的 namespace，失败记录保留供重试。普通容器重启保留原分配，以便 kubelet 复用 Allocate 响应。
