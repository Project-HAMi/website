---
title: 跨节点拓扑感知调度
sidebar_label: 拓扑感知调度
translated: true
---

HAMi 可以把同一分布式任务的 Pod 放在集群互联更近的位置。调度器根据节点 label 建立层级，再为选择启用该能力的 Pod 排序或过滤节点。这与节点内的 `topology-aware` GPU 策略不同，后者只在一台机器上选卡。见[调度](../core-concepts/scheduling.md)。

在设置拓扑层级 label 之前，该能力保持关闭。没有拓扑注解的 Pod 仍走原来的放置路径。

## 用节点 label 描述织物

为参与调度的节点打上所属域的 label。规范键如下：

| 节点 label               | 含义                                                |
| ------------------------ | --------------------------------------------------- |
| `kubernetes.io/hostname` | 节点自身。Kubernetes 已设置该 label，对应层级 `0`。 |
| `hami.io/rackid`         | 可选的机架或其他中间层域。                          |
| `hami.io/superpodid`     | 任务应停留的最大域，例如 SuperPod。                 |

只接受节点 label。调度器读取已有 label，不会自行推断拓扑。

```bash
kubectl label node worker-0 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-1 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-2 hami.io/rackid=rack-b hami.io/superpodid=sp-0
```

只有一层域的织物可以只发布 `hami.io/superpodid`。

## 启用拓扑模型

按从小域到大域的顺序设置 label 键：

```yaml
scheduler:
  topology:
    tierLabels: "hami.io/rackid,hami.io/superpodid"
    mode: soft
    scoreWeight: 20
```

使用上述列表时，层级 `1` 是机架，层级 `2` 是 SuperPod。也可以用 `key=N` 显式指定层级，例如 `hami.io/rackid=1,hami.io/superpodid=2`。每一项必须使用同一种写法。`tierLabels` 为空时模型保持关闭。

`mode` 是 Pod 启用拓扑调度但未写明模式时的默认值。`soft` 保留所有能放下该 Pod 的节点，并把更近的节点排在前面。`hard` 拒绝超出允许层级的节点。`scoreWeight` 缩放局部性加分；`0` 关闭该加分。

这些值分别对应 `--topology-tier-labels`、`--topology-mode` 和 `--topology-score-weight`。完整说明见 [Chart values 参数表](https://github.com/Project-HAMi/HAMi/blob/master/charts/hami/README.md#values)。

## 让 Pod 选择启用

在 Pod 上设置拓扑注解。Job 或 Deployment 应写在 `spec.template.metadata`。注解值必须是字符串。

| 注解 | 用途 |
| --- | --- |
| `hami.io/topology-mode` | `"soft"` 或 `"hard"`，覆盖 `scheduler.topology.mode`。只写模式、不写层级时，只做排序。 |
| `hami.io/topology-highest-tier-allowed` | hard 模式和 gang 准入使用的 LCA 上限整数。soft 模式忽略该上限，只把更近的节点排在前面。 |
| `hami.io/topology-group` | 可选的组名。未设置时，调度器依次使用原生 scheduling group、PodGroup、JobSet、Volcano、Kubeflow 和 `job-name` label，以及控制该 Pod 的 owner。 |
| `hami.io/topology-gang-size` | 第一个 Pod 绑定前，必须能一起放入同一允许域的 Pod 数量。hard 模式且该值大于 `1` 时生效。 |

Pod 设置了 `hami.io/topology-mode` 或 `hami.io/topology-highest-tier-allowed` 才会启用该能力。只写 gang size 不会启用。

### Soft 放置

下面的 Job 优先把 worker 放在同一机架，机架满时仍会调度：

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: train-soft
spec:
  parallelism: 4
  template:
    metadata:
      annotations:
        hami.io/topology-mode: "soft"
    spec:
      schedulerName: hami-scheduler
      containers:
        - name: worker
          image: ubuntu:22.04
          command: ["sleep", "infinity"]
          resources:
            limits:
              nvidia.com/gpu: 1
```

### Hard 放置与 gang 准入

下面的 Job 要求每个 worker 都落在同一机架。调度器会先确认某一个机架能放下全部 4 个 Pod，再绑定第一个 Pod：

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: train-hard
spec:
  parallelism: 4
  template:
    metadata:
      annotations:
        hami.io/topology-mode: "hard"
        hami.io/topology-highest-tier-allowed: "1"
        hami.io/topology-gang-size: "4"
    spec:
      schedulerName: hami-scheduler
      containers:
        - name: worker
          image: ubuntu:22.04
          command: ["sleep", "infinity"]
          resources:
            limits:
              nvidia.com/gpu: 1
```

示例假设 `tierLabels` 为 `hami.io/rackid,hami.io/superpodid`，因此 `"1"` 表示机架。若允许整个 SuperPod，使用 `"2"`。镜像、命令和设备资源按业务替换。

Hard 模式会拒绝缺少足够 label、因而无法证明位于允许域内的节点。Soft 模式仍会考虑这类节点，只是不给局部性加分。

## 与推理收敛的关系

已经用 `hami.io/superpodid` 上的 `podAffinity` 固定副本的推理服务可以继续走原路径。拓扑感知调度使用同一套节点 label，服务于通过上述注解选择启用的分布式任务。两项能力共享节点契约，面向不同负载。

## 了解更多

- [配置](./configure.md)：Helm 值与 Pod 注解
- [调度](../core-concepts/scheduling.md)：节点和卡的策略
