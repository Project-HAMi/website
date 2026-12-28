---
title: Topology-aware scheduling across nodes
sidebar_label: Topology-aware scheduling
---

HAMi can keep Pods of the same distributed job close together on the cluster interconnect. The scheduler builds a hierarchy from node labels, then ranks or filters nodes for Pods that opt in. This is separate from the in-node `topology-aware` GPU policy, which only chooses cards on one node. See [Scheduling](../core-concepts/scheduling.md).

The feature is off until you set topology tier labels. Pods without topology annotations keep the existing placement path.

## Describe the fabric with node labels

Label each participating node with the domains it belongs to. Canonical keys are:

| Node label               | Meaning                                                              |
| ------------------------ | -------------------------------------------------------------------- |
| `kubernetes.io/hostname` | The node itself. Kubernetes already sets this label. It is tier `0`. |
| `hami.io/rackid`         | Optional rack or other mid-level domain.                             |
| `hami.io/superpodid`     | The largest domain the job should stay inside, such as a SuperPod.   |

Only node labels are accepted. The scheduler reads the labels that already exist; it does not invent topology.

```bash
kubectl label node worker-0 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-1 hami.io/rackid=rack-a hami.io/superpodid=sp-0
kubectl label node worker-2 hami.io/rackid=rack-b hami.io/superpodid=sp-0
```

A fabric with only one domain level can publish `hami.io/superpodid` alone.

## Enable the topology model

Set the ordered label keys from the smallest domain to the largest:

```yaml
scheduler:
  topology:
    tierLabels: "hami.io/rackid,hami.io/superpodid"
    mode: soft
    scoreWeight: 20
```

With that list, tier `1` is the rack and tier `2` is the SuperPod. `key=N` can pin a level explicitly, for example `hami.io/rackid=1,hami.io/superpodid=2`. Every entry must use the same style. An empty `tierLabels` value leaves the model disabled.

`mode` is the default for Pods that opt in without naming a mode. `soft` keeps every fitting node eligible and ranks closer nodes higher. `hard` rejects nodes outside the allowed tier. `scoreWeight` scales the locality bonus; `0` disables that bonus.

These values map to `--topology-tier-labels`, `--topology-mode`, and `--topology-score-weight`. See the [Chart values reference](https://github.com/Project-HAMi/HAMi/blob/master/charts/hami/README.md#values).

## Opt a Pod in

Set topology annotations on the Pod. For a Job or Deployment, put them on `spec.template.metadata`. Annotation values must be strings.

| Annotation | Purpose |
| --- | --- |
| `hami.io/topology-mode` | `"soft"` or `"hard"`. Overrides `scheduler.topology.mode`. A mode without a tier asks for ranking only. |
| `hami.io/topology-highest-tier-allowed` | Integer LCA cap used by hard mode and by gang admission. Soft mode ignores the cap and only ranks closer nodes higher. |
| `hami.io/topology-group` | Optional group name. Without it, the scheduler uses the native scheduling group, then PodGroup, JobSet, Volcano, Kubeflow, and `job-name` labels, then the controlling owner. |
| `hami.io/topology-gang-size` | Number of Pods that must fit together in one allowed domain before the first Pod binds. Used in hard mode when the value is greater than `1`. |

A Pod opts in when it sets `hami.io/topology-mode` or `hami.io/topology-highest-tier-allowed`. Gang size alone does not enable the feature.

### Soft placement

This Job prefers to keep workers in the same rack, and still schedules them when that rack is full:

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

### Hard placement with gang admission

This Job requires every worker to land in the same rack. The scheduler checks that one rack can hold all four Pods before it binds the first one:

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

The example assumes `tierLabels` is `hami.io/rackid,hami.io/superpodid`, so `"1"` is the rack. Use `"2"` to allow the whole SuperPod. Replace the image, command, and device resource with those of your workload.

Hard mode rejects a node that is missing the labels needed to prove it is inside the allowed domain. Soft mode still considers that node and gives it no locality bonus.

## Relationship to inference convergence

Inference services that already pin replicas with `podAffinity` on `hami.io/superpodid` can keep that path. Topology-aware scheduling uses the same node labels for distributed jobs that opt in with the annotations above. The two features share the node contract and apply to different workloads.

## Learn more

- [Configuration](./configure.md) for Helm values and Pod annotations
- [Scheduling](../core-concepts/scheduling.md) for node and card policies
