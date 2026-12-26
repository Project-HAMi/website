---
title: Sidecar 容器 GPU 资源核算
---

[HAMi PR #2723](https://github.com/Project-HAMi/HAMi/pull/2723) 在 v2.10.0 之后加入了对原生 sidecar 的支持。下文示例按 [HAMi PR #3880](https://github.com/Project-HAMi/HAMi/pull/3880) 更新后的规则说明预留何时释放。

## 问题概述

原生 sidecar 声明在 `spec.initContainers` 中，并设置 `restartPolicy: Always`。它启动后，可以与后续的 init 容器以及应用容器同时运行。

在 PR #2723 之前，HAMi 将 `spec.initContainers` 中的所有容器都当作普通 init 容器处理。例如，同一张 GPU 上的 sidecar 和应用容器各申请 4000 MiB，HAMi 只计入 `max(4000, 4000) = 4000` MiB。两个容器同时运行时需要 8000 MiB。

## 核心思路

上游公式（即 apiserver 自身的计费方式）：

```text
effective = max( max over non-sidecar init_i ( init_i + sum(sidecars declared before init_i) ),
                 sum(apps) + sum(all sidecars) )
```

设计最初考虑用更简单的 `sidecar_sum + max(init_peak, app_sum)` 作为近似（思路和 init 设计中的假设一致，只是用 `sum(all sidecars)` 代替了与声明顺序相关的那一项）。但实际发现，按声明顺序遍历 `spec.initContainers`、每遇到一个 sidecar 就把它的用量累加进当前峰值，实现起来并不更难。PR #2723 实现了上面这个与顺序相关的公式。其计算形式与 apiserver 一致，但 HAMi 按设备 UUID 分别核算。按设备 UUID 和资源（数量、显存、算力）分别计算：

```text
effective[uuid] = max( max over non-sidecar init_i ( init_i[uuid] + sidecar_sum_so_far[uuid] ),
                        app_sum[uuid] + sidecar_sum[uuid] )
```

其中 `sidecar_sum_so_far` 只累加 `spec.initContainers` 中在当前容器之前声明的 sidecar，第二项中的 `sidecar_sum` 则是所有 sidecar 的总和。如果没有非 sidecar 的 init 容器，第一项为 0；某个 UUID 没有对应条目时，在做 `max()` 和加法之前也按 0 处理。

**分类规则：**

```text
isSidecar(c) := c ∈ spec.initContainers && c.RestartPolicy != nil &&
                *c.RestartPolicy == corev1.ContainerRestartPolicyAlways
```

有了 nil 检查，这条规则在任何环境下都是安全的：字段不存在就意味着没有 sidecar，行为与现在完全一致。不需要按 Kubernetes 版本区分，也不需要新增配置。

## PR #2723 实现的设计

- **准入配额检查：** 按顺序遍历 `spec.initContainers`，累加当前的 sidecar 总和，并把它计入每个非 sidecar init 容器的峰值（`pkg/scheduler/webhook.go` 中的 `fitResourceQuota`）；最终的 `effectiveReq` 是这个峰值与“所有 sidecar 总和加应用容器总和”两者中的较大值；显存系数只在结果上应用一次。
- **调度器适配与打分：** 稳态计算时，sidecar 和应用容器在同一份共享的节点副本上累加适配；每个非 sidecar init 容器使用独立的新副本，这个副本是在遍历到该容器时从共享副本深拷贝出来的，因此只预先计入了在它之前声明的 sidecar；最后按 UUID 用 `max()` 合并。
- **用量记录：** `CollapseInitContainerUsage` 按声明顺序遍历容器，对每个普通 init 容器只累加在它之前声明的 sidecar，而应用容器总量会加上所有 sidecar 的用量。每个条目的槽位数（[HAMi#2623](https://github.com/Project-HAMi/HAMi/pull/2623)）也按同样方式拆分：sidecar 的槽位像应用容器一样累加，非 sidecar init 容器仍然取峰值 1。`getNodesUsage` 只使用存储后的结果，本身不需要修改。新增、更新、删除之间的对称性保持不变。

注解格式不变，但 sidecar 在 `hami.io/vgpu-devices-allocated` 中仍然位于 init 容器区间，并且注解本身不携带“是否为 sidecar”的信息。位置 `i` 在 `i < len(InitContainers)` 时对应 `pod.Spec.InitContainers[i]`，否则对应 `pod.Spec.Containers[i - len(InitContainers)]`。核算逻辑需要检查该容器的 `restartPolicy`，以区分 sidecar 和普通 init 容器，不能只看位置。

### 单张 24Gi GPU 上的示例

- **避免超卖：** sidecar 10Gi + 应用容器 10Gi。修改前：记为 `max(10,10) = 10Gi`，之后一个 12Gi 的 Pod 也能调度上来，实际需求达到 32Gi。修改后：记为 20Gi，12Gi 的 Pod 会被拒绝。
- **声明顺序：** 普通 init 容器申请 20Gi，sidecar 申请 2Gi，应用容器申请 10Gi。普通 init 容器和 sidecar 在 `spec.initContainers` 中的声明顺序决定了两者是否会同时运行。

| 最先声明的容器 | 普通 init 容器运行期间 | 应用容器与 sidecar 同时运行期间 | 峰值预留 |
| -------------- | ---------------------- | ------------------------------- | -------- |
| sidecar        | 2 + 20 = 22Gi          | 2 + 10 = 12Gi                   | 22Gi     |
| 普通 init 容器 | 20Gi                   | 2 + 10 = 12Gi                   | 20Gi     |

两种情况下，应用容器和 sidecar 合计都申请 12Gi。初始化完成后，HAMi 在第一种情况下仍预留 22Gi，在第二种情况下仍预留 20Gi，直到 Pod 进入 `Succeeded` 或 `Failed` 阶段，或 Pod 被删除。sidecar 重启也不会释放预留。

没有 sidecar 时，计算方式与[普通 init 容器的核算方式](./init-container-design.md)相同。该文也解释了为什么预留量需要覆盖再次执行初始化时的需求。

## 与 Kubernetes ResourceQuota 的交互

Kubernetes API 服务器和 HAMi 都按声明顺序计入 sidecar 的请求量。HAMi 在检查内部配额之前，对计算结果应用一次显存系数，因此两者对同一个 Pod 进行配额检查时采用的数值可能不同。
