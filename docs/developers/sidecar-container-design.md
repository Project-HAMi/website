---
title: Sidecar Container GPU Resource Accounting
---

[HAMi PR #2723](https://github.com/Project-HAMi/HAMi/pull/2723) added support for native sidecars after v2.10.0. The examples below use the reservation lifetime introduced by [HAMi PR #3880](https://github.com/Project-HAMi/HAMi/pull/3880).

## Problem Summary

A pod declares a native sidecar in `spec.initContainers` with `restartPolicy: Always`. Once started, it can run alongside later init containers and the app containers.

Before PR #2723, HAMi treated every entry in `spec.initContainers` as a regular init container. On one GPU, a 4000 MiB sidecar and a 4000 MiB app could run together, yet HAMi counted only `max(4000, 4000) = 4000` MiB. The two containers need 8000 MiB when both run at once.

## The Core Idea

The upstream formula (what the apiserver itself charges):

```text
effective = max( max over non-sidecar init_i ( init_i + sum(sidecars declared before init_i) ),
                 sum(apps) + sum(all sidecars) )
```

A flat `sidecar_sum + max(init_peak, app_sum)` (same spirit as the init design's assumption, using `sum(all sidecars)` instead of the ordering-aware term) was considered as a cheaper approximation. It turned out no harder to walk `spec.initContainers` in declaration order and fold each sidecar's usage into the running peak as it's seen, so PR #2723 implements the ordering-aware term above. This follows the shape of the apiserver calculation; HAMi applies it per device UUID. Per device UUID and resource (count, mem, cores):

```text
effective[uuid] = max( max over non-sidecar init_i ( init_i[uuid] + sidecar_sum_so_far[uuid] ),
                        app_sum[uuid] + sidecar_sum[uuid] )
```

where `sidecar_sum_so_far` accumulates only the sidecars declared earlier in `spec.initContainers`, and `sidecar_sum` in the second term is the total across all sidecars. If there are no non-sidecar init containers, the first term is 0, and a missing per-UUID entry also counts as 0 before the `max()` and addition.

**Classification:**

```text
isSidecar(c) := c ∈ spec.initContainers && c.RestartPolicy != nil &&
                *c.RestartPolicy == corev1.ContainerRestartPolicyAlways
```

The nil check makes this safe everywhere: absent field means no sidecars, behavior stays exactly as today. No version gating, no new config.

## Design Implemented by PR #2723

- **Admission quota check:** walk `spec.initContainers` in order, accumulating a running sidecar sum and folding it into each non-sidecar init container's peak (`pkg/scheduler/webhook.go`'s `fitResourceQuota`); the final `effectiveReq` is that peak compared against the total sidecar sum plus the app sum; memory factor applied once to the result.
- **Scheduler fit & scoring:** a steady-state pass fits sidecars plus app containers cumulatively against a shared node copy; each non-sidecar init container gets its own fresh copy, deep-copied from that shared one at the point it's reached, so it's pre-charged with only the sidecars declared before it; merge per UUID via `max()`.
- **Usage recording:** `CollapseInitContainerUsage` walks containers in declaration order, adding only preceding sidecars to each regular init container's usage and all sidecars to the app total. The same split applies to the per-entry slot count ([HAMi#2623](https://github.com/Project-HAMi/HAMi/pull/2623)): sidecar slots add like app containers, non-sidecar inits keep their peak of 1. `getNodesUsage` only consumes the stored output, so it needs no change of its own. Add/update/delete symmetry stays as it is.

Annotations don't change, but a sidecar keeps its position in the init range of `hami.io/vgpu-devices-allocated`, and the annotation itself carries no sidecar identity. Position `i` maps to `pod.Spec.InitContainers[i]` when `i < len(InitContainers)`, otherwise to `pod.Spec.Containers[i - len(InitContainers)]`; accounting readers must use that container's `restartPolicy` to distinguish a sidecar from a regular init container.

### Examples on a single 24Gi GPU

- **Oversubscription prevented:** sidecar 10Gi + app 10Gi. Before: accounted `max(10,10) = 10Gi`, so a later 12Gi pod schedules → real demand 32Gi. After: accounted 20Gi → the 12Gi pod is rejected.
- **Declaration order:** an init container requests 20Gi, a sidecar requests 2Gi, and the app requests 10Gi. The order of the first two containers in `spec.initContainers` determines whether they overlap.

| First container | During regular init | App and sidecar | Peak reservation |
| --------------- | ------------------- | --------------- | ---------------- |
| Sidecar         | 2 + 20 = 22Gi       | 2 + 10 = 12Gi   | 22Gi             |
| Regular init    | 20Gi                | 2 + 10 = 12Gi   | 20Gi             |

The app and sidecar request 12Gi together in both cases. After initialization, HAMi keeps 22Gi or 20Gi reserved, respectively, until the pod terminates (`Succeeded` or `Failed`) or is deleted. A sidecar restart leaves the reservation intact.

Without sidecars, the formula reduces to the [regular init calculation](./init-container-design.md). That page also explains why the reservation must cover a repeat of initialization.

## Interaction with Kubernetes ResourceQuota

The Kubernetes API server and HAMi both account for sidecars in declaration order. HAMi applies its memory factor once to the resulting request before checking its internal quota. This can give the two quota checks different numeric values for the same pod.
