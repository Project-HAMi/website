---
title: 跨节点拓扑感知调度
sidebar_label: 拓扑感知调度
translated: true
---

`topology-aware` 只在一台机器上选卡。分布式任务还可以让 HAMi 尽量把同一组 Pod 放到更近的节点上，比如同一机架或同一个 SuperPod。

这项能力默认关闭。先设置 `scheduler.topology.tierLabels`，再在需要的 Pod 上加拓扑注解。没加这些注解的 Pod，调度方式和以前一样。

## 给节点打 label

把域的名字写到节点上。HAMi 只读节点 label，不会自己去发现集群布局。

| 节点 label               | 含义                                                               |
| ------------------------ | ------------------------------------------------------------------ |
| `kubernetes.io/hostname` | 节点本身。Kubernetes 已经设置了这个 label。HAMi 把它当作层级 `0`。 |
| `hami.io/rackid`         | 可选。机架，或其他中间一层的域。                                   |
| `hami.io/superpodid`     | 任务应停留的最大域，例如 SuperPod。                                |

```bash
kubectl label node worker-0 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-1 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-2 hami.io/rackid=rack-b hami.io/superpodid=sp-0
```

如果集群只有一层域，只打 `hami.io/superpodid` 就够了。

## 在 Helm 里打开

按从小域到大域的顺序列出 label 键：

```yaml
scheduler:
  topology:
    tierLabels: "hami.io/rackid,hami.io/superpodid"
    mode: soft
    scoreWeight: 20
```

按这个列表，层级 `1` 是机架，层级 `2` 是 SuperPod。也可以自己写层级，例如 `hami.io/rackid=1,hami.io/superpodid=2`。同一份列表里只用一种写法。`tierLabels` 留空时，这项能力保持关闭。

Pod 申请了拓扑调度、但没写模式时，用 `mode` 作为默认值。`soft` 仍会考虑所有能放下该 Pod 的节点，只是更近的节点排在前面。`hard` 会丢掉超出允许层级的节点。`scoreWeight` 是给更近节点的额外分数。`0` 表示不加这项分数。

这些值分别对应 `--topology-tier-labels`、`--topology-mode` 和 `--topology-score-weight`。完整列表见 [Chart values 参数表](https://github.com/Project-HAMi/HAMi/blob/master/charts/hami/README.md#values)。

## 在 Pod 上申请

注解写在 Pod 上。Job 或 Deployment 写在 `spec.template.metadata`。值必须是字符串。

| 注解 | 用途 |
| --- | --- |
| `hami.io/topology-mode` | `"soft"` 或 `"hard"`，覆盖 `scheduler.topology.mode`。只写模式、不写层级时，只改排序。 |
| `hami.io/topology-highest-tier-allowed` | hard 模式允许的最高层级，例如 `"1"` 表示机架。soft 模式忽略这个值，只优先更近的节点。 |
| `hami.io/topology-group` | 可选的组名。不写时，HAMi 依次看 scheduling group、PodGroup、JobSet、Volcano、Kubeflow 和 `job-name` label，最后看 owner。 |
| `hami.io/topology-gang-size` | 第一个 Pod 绑定前，必须能放进同一允许域的 Pod 数量。hard 模式且该值大于 `1` 时生效。 |

Pod 写了 `hami.io/topology-mode` 或 `hami.io/topology-highest-tier-allowed` 才会打开这项能力。只写 `hami.io/topology-gang-size` 不会生效。

### Soft 放置

下面的 Job 优先把 worker 放在同一机架。机架满了，这些 Pod 仍会调度：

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
      restartPolicy: Never
      containers:
        - name: worker
          image: ubuntu:22.04
          command: ["sleep", "infinity"]
          resources:
            limits:
              nvidia.com/gpu: 1
```

### Hard 放置和 gang 准入

下面的 Job 要求每个 worker 都落在同一机架。HAMi 会先确认某一个机架能放下全部 4 个 Pod，再绑定第一个：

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
      restartPolicy: Never
      containers:
        - name: worker
          image: ubuntu:22.04
          command: ["sleep", "infinity"]
          resources:
            limits:
              nvidia.com/gpu: 1
```

hard 示例假设 `tierLabels` 是 `hami.io/rackid,hami.io/superpodid`，所以 `"1"` 表示机架。如果整个 SuperPod 都可以，改成 `"2"`。镜像、命令和设备资源按你的任务改。

hard 模式下，缺少所需 label 的节点会被拒绝。soft 模式下，这类节点仍可使用，只是不加局部性分数。

## 已经用 podAffinity 的推理任务

如果推理服务已经用 `hami.io/superpodid` 上的 `podAffinity` 固定副本，继续用原来的方式即可。拓扑感知调度使用同一套节点 label，但只作用于写了上述注解的任务。

## 了解更多

- [配置](./configure.md)：Helm 值与 Pod 注解
- [调度](../core-concepts/scheduling.md)：节点和卡的策略
