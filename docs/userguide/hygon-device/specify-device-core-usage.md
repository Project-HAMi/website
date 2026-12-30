---
title: Allocate device core to container
sidebar_label: Allocate device core usage
---

import FeatureSupport from '@site/src/components/FeatureSupport';

<FeatureSupport features="hygonCores" />

Allocate a percentage of device core resources by specifying resource `hygon.com/hcucores`. Optional, each unit of `hygon.com/hcucores` equals 1% of device cores.

Set `hygon.com/hcumem` too, the device plugin rejects `hygon.com/hcucores` without it.

```yaml
resources:
  limits:
    hygon.com/hcunum: 1 # requesting 1 HCU
    hygon.com/hcumem: 2000 # Allocate 2000 MiB per HCU
    hygon.com/hcucores: 15 # Each HCU allocates 15% device cores.
```
