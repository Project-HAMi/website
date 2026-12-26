---
title: Init Container GPU Resource Accounting
---

[HAMi PR #1773](https://github.com/Project-HAMi/HAMi/pull/1773) introduced peak GPU accounting for regular init containers in v2.10.0. [HAMi PR #3880](https://github.com/Project-HAMi/HAMi/pull/3880) changed how long HAMi keeps that reservation. The examples use values such as 20Gi to describe capacity. HAMi extended-resource fields take numeric values in the units defined by the device plugin.

## Problem Summary

Before PR #1773, HAMi accounted for regular init containers and app containers as if they ran concurrently. But Kubernetes runs the init container sequentially to completion before any app container starts, so init and app containers never execute at the same time.

For init containers with `restartPolicy: Always`, see [Sidecar Container GPU Resource Accounting](./sidecar-container-design.md).

## Problems Before PR #1773

`device.Resourcereqs()` this is built for one request entry per container, **init containers first, then app containers**, in this order.

**1. Admission, `fitResourceQuota` (`webhook.go`)**

```
for _, ctr := range pod.Spec.Containers {
    memoryReq += memReq * req
}

```

`pod.Spec.InitContainers` is never referenced. An init container's GPU request is invisible to the quota check.

**2. Scheduling, `calcScore` / `fitInDevices` (`score.go`)**

```
for ctrid, n := range resourceReqs {
    fit, reason := fitInDevices(node, n, task, nodeInfo, &score.Devices)
}
```

`calcScore` passes the **same `node` object** into `fitInDevices` on every iteration, and it permanently adds each container's request onto that node's tracked usage. That addition carries into the _next_ container's check, with no reset and no idea that init containers finish before app containers start.

**Example:** A pod with an init container requesting 20Gi and an app container requesting 10Gi, on a node with 24Gi free. The scheduler checks it as if it needs `20 + 10 = 30Gi` at once, and rejects it, even though the pod never uses more than 20Gi at any single moment.

**3. Usage recording, `AddPod`/`AddUsage`/`getNodesUsage`**

```
for _, ctrdevice := range ctrdevices {
    res[memName] += int64(ctrdevice.Usedmem)
}
```

Both the namespace quota tracker and the per-node capacity aggregator sum every container's stored usage, with no idea some entries came from containers that terminated long ago.

These three problems share a root cause, nothing in HAMi knows "init containers are sequential and finish before app containers start", but they are three independent code paths that each need to know it.

## The Core Idea

Think of a pod like a kitchen: one chef (the **init container**) preps ingredients and leaves; only then does a second chef (the **app container**) start cooking. They are never both in the kitchen at once.

![Init and app containers never overlap](/img/docs/common/developers/init-container-design/timeline-init-vs-app.svg)

HAMi compares the largest regular init request with the sum of the app requests to determine how much capacity to reserve.

```
effective = max( sum(app container requests), max(single init container request) )
```

## GPU Resource Accounting

Applying this formula consistently for all resource dimensions (GPU count, memory, cores, and per-device UUID; a multi-GPU pod where init and app containers land on different physical devices must not have usage on those devices merged):

- **Admission quota check** computes this effective value and checks it against namespace quota.
- **Scheduler fit & scoring** evaluates init containers independently against a fresh copy of node state, app containers cumulatively against a separate copy, then merges per device UUID via the same `max()`.
- **Usage recording** stores the peak for each resource on each device. The scheduler uses these reservations to determine how much capacity remains for other pods.

Pod annotations are untouched, the device plugin still needs the full per-container device list to know which physical GPU each container uses. Only accounting changes.

### Different cases

Assume a GPU cluster with one node, `node1`, with a single 24Gi GPU, and a namespace quota of `requests.nvidia.com/gpumem: 24576` (24 GiB with the default NVIDIA memory factor).

#### Case 1, Admission catches an init container request that could never fit

- **Pod request:** init container `convert-weights` requests 30Gi, app container `server` requests 4Gi.
- **Before:** allowed, only `server`'s 4Gi is checked.
- **After:** denied, `max(4Gi, 30Gi) = 30Gi` exceeds the 24Gi quota.

#### Case 2, A pod that fits is no longer wrongly rejected

- **Node state:** empty, 24Gi available.
- **Pod request:** the init container `convert-weights` requests 20Gi and the app container `server` requests 10Gi.
- **Before:** rejected, "0 nodes fit", scheduler required `20+10=30Gi`.
- **After:** scheduled, effective usage `max(10,20)=20Gi`, 4Gi headroom.

#### Case 3, The scheduler records the peak

- **Node state:** the pod from Case 2 is bound and running.
- **Before:** recorded `Used = 30Gi`, exceeds the node's entire capacity.
- **After:** recorded `Used = 20Gi`, the larger of the two requests.

#### Case 4, A second pod requests 12Gi after initialization

The `convert-weights` container from Case 2 exits successfully. While `server` runs, another pod requests 12Gi on the same GPU.

HAMi still reserves 20Gi for the first pod. Only `24 - 20 = 4Gi` is available, so the second pod cannot fit on this GPU. If the sandbox restarts, `convert-weights` can run again without competing with the second pod for that memory.

![Wrong math versus right math](/img/docs/common/developers/init-container-design/before-after-math.svg)

## Design Details

### Per-Resource, Per-Device Formulas

```
effective_gpu_count[uuid] = max( sum(app count requests on uuid),  max(init count requests on uuid) )
effective_mem[uuid]       = max( sum(app memory requests on uuid), max(init memory requests on uuid) )
effective_cores[uuid]     = max( sum(app core requests on uuid),   max(init core requests on uuid) )
```

Scoping per UUID also handles init and app containers landing on different physical devices: each device gets its own effective value.

### Admission Quota Check

1. `initReq` per resource = **max** across init containers.
2. `appReq` per resource = **sum** across app containers.
3. `effectiveReq = max(appReq, initReq)`; deny if it exceeds quota.

**GPU count:** today's quota check enforces **memory and cores only**, GPU count is not an independent quota dimension. `effectiveReq` is still computed for count (steps 1–2) so the scheduler and usage recorder have a consistent value to work with, but `FitQuota` does not compare it against a namespace quota. Threading count through `FitQuota` the same way memory and cores are is a possible future extension, not part of this change.

**Memory factor:** applied **once**, to the already-computed effective value, not per container.

```
effective_mem = max(app_mem_sum, init_mem_peak)
if memoryFactor > 1:
    quota_check_mem = effective_mem * memoryFactor
```

### Scheduler Fit & Scoring

1. **Init pass:** fit each init container independently against a fresh deep-copy of node state; track the **max** per-device usage seen.
2. **App pass:** fit app containers cumulatively against a separate fresh copy.
3. **Merge**, per device UUID and resource: `effective_usage[uuid][resource] = max(app_cumulative, init_peak)`. Reject the node if this exceeds capacity.

### Usage Recording (Quota & Node Capacity)

Before storing usage, collapse the raw per-container `PodDevices` into an accounting-only view:

```
collapsed = CollapseInitContainerUsage(pod, podDevices)
```

HAMi uses the collapsed values for node capacity and quota accounting. The device plugin still needs the original allocation for each container.

If the device allocation changes, `syncAllocationLocked` reads the updated annotations and calls `CollapseInitContainerUsage` again. `ReplacePodDevices` returns the previous allocation so that `ReplaceUsage` can update the quota using the old and new values.

### How long HAMi reserves the peak

HAMi holds the peak reservation until the pod reaches `Succeeded` or `Failed`, or the pod is deleted. A successful init exit, a retry after a failed init, and a pod sandbox restart all leave the reservation in place.

![HAMi keeps 20Gi reserved while the app uses 10Gi and releases it when the pod terminates or is deleted](/img/docs/common/developers/init-container-design/pod-lifecycle-journey-next.svg)

The kubelet can run a completed init container again when it recreates the pod sandbox. In Case 4, admitting the second pod would bring demand to `20 + 12 = 32Gi` during that rerun, exceeding the GPU's 24Gi capacity.

On a terminal update or deletion, `TakeAndDeletePod` removes the cached entry. If it returns an entry, `RmUsage` subtracts the recorded allocation from quota usage. A later delete event finds no entry to subtract a second time.

## Interaction with Kubernetes ResourceQuota

For a pod with regular init containers and apps, Kubernetes uses the same `max(sum(app), max(init))` rule for each requested resource. The namespace quota still includes the peak after initialization.

For example, suppose the quota for `requests.nvidia.com/gpumem` is 10000. Pod A requests 8000 for initialization and 5000 for the app. Once the app starts, Pod A still counts as 8000, leaving 2000. Pod B needs 5000, so it exceeds the quota even if the node has enough free memory.
