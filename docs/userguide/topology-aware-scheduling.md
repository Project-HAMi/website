---
title: Topology-aware scheduling across nodes
sidebar_label: Topology-aware scheduling
---

`topology-aware` only chooses cards on one node. For a distributed job, HAMi can also try to put the Pods on nodes that sit close together, such as the same rack or SuperPod.

This stays off until you set `scheduler.topology.tierLabels`. A Pod still has to request topology scheduling with an annotation. Pods without those annotations keep the old placement.

## Label the nodes

Put the domain names on the nodes. HAMi only reads node labels. It does not discover the layout by itself.

| Node label               | Meaning                                                             |
| ------------------------ | ------------------------------------------------------------------- |
| `kubernetes.io/hostname` | The node. Kubernetes already sets this. HAMi treats it as tier `0`. |
| `hami.io/rackid`         | Optional rack, or another middle-level domain.                      |
| `hami.io/superpodid`     | The largest domain the job should stay in, such as a SuperPod.      |

```bash
kubectl label node worker-0 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-1 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-2 hami.io/rackid=rack-b hami.io/superpodid=sp-0
```

If the cluster only has one domain level, `hami.io/superpodid` is enough.

## Turn it on in Helm

List the label keys from the smallest domain to the largest:

```yaml
scheduler:
  topology:
    tierLabels: "hami.io/rackid,hami.io/superpodid"
    mode: soft
    scoreWeight: 20
```

With that list, tier `1` is the rack and tier `2` is the SuperPod. You can also write the level yourself, for example `hami.io/rackid=1,hami.io/superpodid=2`. Use one style for the whole list. Leave `tierLabels` empty to keep the feature off.

`mode` is the default when a Pod requests topology scheduling but does not name a mode. `soft` still considers every node that can take the Pod, and prefers closer nodes. `hard` drops nodes outside the allowed tier. `scoreWeight` is the extra score for closer nodes. `0` turns that bonus off.

These values become `--topology-tier-labels`, `--topology-mode`, and `--topology-score-weight`. See the [Chart values reference](https://github.com/Project-HAMi/HAMi/blob/master/charts/hami/README.md#values).

## Request it on the Pod

Put the annotations on the Pod. For a Job or Deployment, that is `spec.template.metadata`. Values must be strings.

| Annotation | Purpose |
| --- | --- |
| `hami.io/topology-mode` | `"soft"` or `"hard"`. Overrides `scheduler.topology.mode`. A mode with no tier only changes ranking. |
| `hami.io/topology-highest-tier-allowed` | Highest tier hard mode may use, for example `"1"` for the rack. Soft mode ignores this and only prefers closer nodes. |
| `hami.io/topology-group` | Optional group name. If you leave it out, HAMi uses the scheduling group, then PodGroup, JobSet, Volcano, Kubeflow, and `job-name` labels, then the owner. |
| `hami.io/topology-gang-size` | How many Pods must fit in one allowed domain before the first Pod binds. Hard mode uses this when the value is greater than `1`. |

A Pod turns this on with `hami.io/topology-mode` or `hami.io/topology-highest-tier-allowed`. Setting only `hami.io/topology-gang-size` does nothing.

### Soft placement

This Job prefers to keep the workers in the same rack. If that rack is full, the Pods still schedule:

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

### Hard placement with gang admission

This Job requires every worker to land in the same rack. HAMi checks that one rack can hold all four Pods before it binds the first one:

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

The hard example assumes `tierLabels` is `hami.io/rackid,hami.io/superpodid`, so `"1"` means the rack. Use `"2"` if the whole SuperPod is fine. Change the image, command, and device resource for your job.

In hard mode, a node that is missing the needed labels is rejected. In soft mode, that node can still be used, but it gets no locality bonus.

## Inference jobs that already use podAffinity

If an inference service already pins replicas with `podAffinity` on `hami.io/superpodid`, leave that as it is. Topology-aware scheduling uses the same node labels, but only for jobs that set the annotations above.

## Learn more

- [Configuration](./configure.md) for Helm values and Pod annotations
- [Scheduling](../core-concepts/scheduling.md) for node and card policies
