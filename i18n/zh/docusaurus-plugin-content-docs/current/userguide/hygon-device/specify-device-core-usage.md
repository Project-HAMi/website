---
title: 分配设备核心给容器
sidebar_label: 指定核心
translated: true
---

import FeatureSupport from '@site/src/components/FeatureSupport';

<FeatureSupport features="hygonCores" />

通过指定资源 `hygon.com/hcucores` 来分配设备核心资源的百分比。可选项，每个 `hygon.com/hcucores` 单位等于设备核心的 1%。

请同时设置 `hygon.com/hcumem`，否则设备插件会拒绝只设置了 `hygon.com/hcucores` 的请求。

```yaml
resources:
  limits:
    hygon.com/hcunum: 1 # 请求 1 个 HCU
    hygon.com/hcumem: 2000 # 每个 HCU 分配 2000 MiB 显存
    hygon.com/hcucores: 15 # 每个 HCU 分配 15% 的设备核心
```
