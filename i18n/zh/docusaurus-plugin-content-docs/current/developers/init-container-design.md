---
title: Init 容器 GPU 资源核算
---

[HAMi PR #1773](https://github.com/Project-HAMi/HAMi/pull/1773) 在 v2.10.0 中引入了普通 init 容器的 GPU 峰值核算。[HAMi PR #3880](https://github.com/Project-HAMi/HAMi/pull/3880) 调整了释放预留资源的时机。示例中的 20Gi 等数值表示容量。填写 HAMi 扩展资源字段时，请按设备插件规定的单位填写数值。

## 问题概述

在 PR #1773 之前，HAMi 会把普通 init 容器和应用容器的 GPU 请求按并发运行来核算。但 Kubernetes 会按顺序运行 init 容器，并等它们全部完成后才启动应用容器，所以 init 容器和应用容器从来不会同时运行。

对于设置了 `restartPolicy: Always` 的 init 容器，请参阅 [Sidecar 容器 GPU 资源核算](./sidecar-container-design.md)。

## PR #1773 之前的问题

`device.Resourcereqs()` 为每个容器生成一个请求条目，顺序是**先 init 容器，再应用容器**。

**1. 准入：`fitResourceQuota`（`webhook.go`）**

```
for _, ctr := range pod.Spec.Containers {
    memoryReq += memReq * req
}

```

代码从未引用 `pod.Spec.InitContainers`，配额检查完全看不到 init 容器的 GPU 请求。

**2. 调度：`calcScore` / `fitInDevices`（`score.go`）**

```
for ctrid, n := range resourceReqs {
    fit, reason := fitInDevices(node, n, task, nodeInfo, &score.Devices)
}
```

`calcScore` 在每次循环中都把**同一个 `node` 对象**传给 `fitInDevices`，并把每个容器的请求永久累加到该节点记录的用量上。这部分累加会带到*下一个*容器的检查中，既不会重置，也不知道 init 容器会在应用容器启动前结束。

**示例：** 一个 Pod 的 init 容器申请 20Gi，应用容器申请 10Gi，节点上有 24Gi 空闲。调度器按同时需要 `20 + 10 = 30Gi` 来检查，于是拒绝了这个 Pod，而实际上该 Pod 在任何时刻的用量都不会超过 20Gi。

**3. 用量记录：`AddPod`/`AddUsage`/`getNodesUsage`**

```
for _, ctrdevice := range ctrdevices {
    res[memName] += int64(ctrdevice.Usedmem)
}
```

命名空间配额统计和节点容量汇总都会把每个容器记录的用量直接相加，并不知道其中一些条目来自早已结束的容器。

这三个问题的根源相同：HAMi 中没有任何地方知道“init 容器按顺序执行，并在应用容器启动前结束”。但它们分布在三条独立的代码路径上，每一条都需要单独处理这件事。

## 核心思路

可以把 Pod 想象成一间厨房：一位厨师（**init 容器**）备好食材后离开，然后另一位厨师（**应用容器**）才开始做菜。两人从来不会同时在厨房里。

![init 容器和应用容器的运行时间从不重叠](/img/docs/zh/developers/init-container-design/timeline-init-vs-app.svg)

HAMi 将普通 init 容器中的最大请求量与所有应用容器的请求量之和进行比较，取较大值作为预留量。

```
effective = max( sum(app container requests), max(single init container request) )
```

## GPU 资源核算流程

在所有资源维度上统一应用这个公式，包括 GPU 数量、显存、算力，并且按设备 UUID 分别计算（对于多 GPU 的 Pod，如果 init 容器和应用容器落在不同的物理设备上，不能把这些设备上的用量合并计算）：

- **准入配额检查**：计算出这个有效值，并与命名空间配额比较。
- **调度器适配与打分**：init 容器各自在一份全新的节点状态副本上独立评估，应用容器在另一份副本上累加评估，最后按设备 UUID 用同样的 `max()` 合并。
- **用量记录**按设备和资源类型保存峰值。调度器根据这些预留量计算还能分配给其他 Pod 的容量。

Pod 注解保持不变，因为 device plugin 仍然需要完整的逐容器设备列表，才能知道每个容器使用的是哪块物理 GPU。改动只涉及核算。

### 场景示例

假设 GPU 集群中只有一个节点 `node1`，节点上有一块 24Gi 的 GPU，命名空间配额为 `requests.nvidia.com/gpumem: 24576`（使用 NVIDIA 默认显存系数时为 24 GiB）。

#### 场景 1：准入阶段拦截永远无法满足的 init 容器请求

- **Pod 请求：** init 容器 `convert-weights` 申请 30Gi，应用容器 `server` 申请 4Gi。
- **修改前：** 允许创建，只检查了 `server` 的 4Gi。
- **修改后：** 拒绝创建，`max(4Gi, 30Gi) = 30Gi` 超过了 24Gi 的配额。

#### 场景 2：本可以调度的 Pod 不再被误拒

- **节点状态：** 空闲，可用 24Gi。
- **Pod 请求：** init 容器 `convert-weights` 申请 20Gi，应用容器 `server` 申请 10Gi。
- **修改前：** 被拒绝，提示 "0 nodes fit"，调度器要求 `20+10=30Gi`。
- **修改后：** 调度成功，有效用量为 `max(10,20)=20Gi`，还剩 4Gi 余量。

#### 场景 3：调度器记录峰值

- **节点状态：** 场景 2 中的 Pod 已绑定并正在运行。
- **修改前：** 记录 `Used = 30Gi`，超过了节点的全部容量。
- **修改后：** 记录 `Used = 20Gi`，即两个容器请求量中的较大值。

#### 场景 4：初始化完成后，另一个 Pod 申请 12Gi

场景 2 中的 `convert-weights` 成功退出。`server` 运行期间，另一个 Pod 在同一张 GPU 上申请 12Gi 显存。

HAMi 仍为第一个 Pod 预留 20Gi，只剩 `24 - 20 = 4Gi` 可供分配，因此第二个 Pod 无法调度到这张 GPU 上。如果 Pod 沙箱重启，`convert-weights` 可以再次运行，无需与第二个 Pod 争用这部分显存。

![错误算法与正确算法对比](/img/docs/zh/developers/init-container-design/before-after-math.svg)

## 设计细节

### 按资源、按设备计算的公式

```
effective_gpu_count[uuid] = max( sum(app count requests on uuid),  max(init count requests on uuid) )
effective_mem[uuid]       = max( sum(app memory requests on uuid), max(init memory requests on uuid) )
effective_cores[uuid]     = max( sum(app core requests on uuid),   max(init core requests on uuid) )
```

按 UUID 计算也顺带解决了 init 容器和应用容器落在不同物理设备上的问题：每个设备都有自己的有效值。

### 准入配额检查

1. 每种资源的 `initReq` = 所有 init 容器中的**最大值**。
2. 每种资源的 `appReq` = 所有应用容器的**总和**。
3. `effectiveReq = max(appReq, initReq)`；超过配额则拒绝。

**GPU 数量：** 目前的配额检查**只限制显存和算力**，GPU 数量并不是独立的配额维度。仍然会为数量计算 `effectiveReq`（第 1–2 步），让调度器和用量记录有一致的值可用，但 `FitQuota` 不会拿它和命名空间配额比较。像显存和算力那样让 `FitQuota` 也检查数量，可以作为以后的扩展，不在本次改动范围内。

**显存系数：** 只在算出的有效值上应用**一次**，而不是逐容器应用。

```
effective_mem = max(app_mem_sum, init_mem_peak)
if memoryFactor > 1:
    quota_check_mem = effective_mem * memoryFactor
```

### 调度器适配与打分

1. **init 阶段：** 每个 init 容器在一份新深拷贝的节点状态上独立适配，记录每个设备上出现过的**最大**用量。
2. **应用容器阶段：** 应用容器在另一份新副本上累加适配。
3. **合并：** 按设备 UUID 和资源计算 `effective_usage[uuid][resource] = max(app_cumulative, init_peak)`。超过容量则排除该节点。

### 用量记录（配额与节点容量）

存储用量之前，先把原始的逐容器 `PodDevices` 折叠成仅用于核算的视图：

```
collapsed = CollapseInitContainerUsage(pod, podDevices)
```

HAMi 用合并后的数值核算节点容量和配额。设备插件仍需要每个容器的原始分配信息。

设备分配发生变化时，`syncAllocationLocked` 读取更新后的注解，再次调用 `CollapseInitContainerUsage`。`ReplacePodDevices` 返回原来的分配记录，`ReplaceUsage` 据此用新旧分配值更新配额用量。

### 峰值预留何时释放

HAMi 按峰值预留资源，直到 Pod 进入 `Succeeded` 或 `Failed` 阶段，或 Pod 被删除。init 容器成功退出、失败后重试或 Pod 沙箱重启，都不会释放这部分预留。

![应用容器使用 10Gi 时，HAMi 仍预留 20Gi，直到 Pod 终止或删除才释放](/img/docs/zh/developers/init-container-design/pod-lifecycle-journey-next.svg)

kubelet 重建 Pod 沙箱时，可能再次执行已经完成的 init 容器。以场景 4 为例，如果调度器允许第二个 Pod 使用这张卡，init 容器再次运行时，两个 Pod 共需 `20 + 12 = 32Gi`，超出这张 GPU 的 24Gi 容量。

当 Pod 进入终止阶段或被删除时，`TakeAndDeletePod` 移除缓存中的记录。如果取到了记录，`RmUsage` 就从配额用量中扣除该记录对应的分配量。之后再收到删除事件时，缓存中已没有这条记录，因此不会重复扣减。

## 与 Kubernetes ResourceQuota 的交互

对于仅包含普通 init 容器和应用容器的 Pod，Kubernetes 对每种请求的资源也按 `max(sum(app), max(init))` 计算。初始化完成后，峰值仍计入命名空间配额。

例如，`requests.nvidia.com/gpumem` 的配额为 10000。Pod A 的 init 容器申请 8000，应用容器申请 5000。应用启动后，Pod A 仍占用 8000 的配额，只剩 2000。即使节点上有足够的空闲显存，申请 5000 的 Pod B 也会超出配额。
