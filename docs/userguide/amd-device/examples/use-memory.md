---
title: Allocate AMD GPU memory to a container
sidebar_label: Allocate device memory
hide_title: true
hide_table_of_contents: true
---

import DeviceTabs from '@site/src/components/GpuComparison/DeviceTabs';

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

import Heading from '@theme/Heading';

<GpuComparison page="memory">
<h1 id="amd-gpu-memory">Allocate AMD GPU memory to a container</h1>
<div className="plan-b-heading">
<p>You can request a fixed amount of GPU memory or a percentage of the GPU's total memory.</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<Heading as="h2" id="capacity-title">Request a fixed amount</Heading>
<p className="intro">Specify the required GPU memory capacity. Only positive integers in MiB can be entered.</p>
<div>
<DeviceTabs mode="capacity" label="Deployment options for requesting by capacity" lang="en" volcanoStatus="unsupported" kaiStatus="unsupported" />
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">Request <strong>4096 MiB</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="4096">

```yaml
resources:
  limits:
    amd.com/gpu: 1
    amd.com/gpumem: 4096
```

</YamlExample>
<div className="note">
<div id="capacity-hami-rules">
<strong>How to set the limit</strong>
<ul className="rule-list">
<li><p>Enter the amount of GPU memory to request on each GPU in{" "}<code>amd.com/gpumem</code>.</p></li>
<li><p>Do not add any unit suffix.</p></li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} hidden={true} aria-describedby="capacity-dra-rules">
<div className="example-header">
<p className="example">Request <strong>4096 MiB</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="4096">

```yaml
resources:
  limits:
    amd.com/gpu: 1
    amd.com/gpumem: 4096
```

</YamlExample>
<div className="note">
<div id="capacity-dra-rules">
<strong>How to set the limit</strong>
<ul className="rule-list">
<li><p>Enter the amount of GPU memory to request on each GPU in{" "}<code>amd.com/gpumem</code>.</p></li>
<li><p>Do not add any unit suffix.</p></li>
</ul>
<a href="https://github.com/Project-HAMi/HAMi-DRA/blob/main/docs/amd-dra.md" target="_blank" rel="noopener noreferrer">HAMi-DRA docs: AMD GPUs ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} hidden={true}>
<p className="unavailable">Volcano vGPU does not support AMD GPUs</p>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI does not support allocating AMD GPUs through HAMi</p>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<Heading as="h2" id="percentage-title">Request a percentage</Heading>
<p className="intro">Request a percentage of the entire GPU memory.</p>
<div>
<DeviceTabs mode="percentage" label="Deployment options for requesting by percentage" lang="en" volcanoStatus="unsupported" kaiStatus="unsupported" />
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">Request <strong>25%</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="25">

```yaml
resources:
  limits:
    amd.com/gpu: 1
    amd.com/gpumem-percentage: 25
```

</YamlExample>
<div className="note">
<div id="percentage-hami-rules">
<strong>How to set the limit</strong>
<ul className="rule-list">
<li><p>Set <code>amd.com/gpumem-percentage</code> to the percentage of memory per GPU.</p></li>
<li><p>For most requests, use an integer from 1 to 100 without the <code className="symbol">%</code> sign.</p></li>
<li><p>When <code>amd.com/gpumem</code> is omitted or <code>0</code>, a percentage of <code>0</code> requests the full GPU memory.</p></li>
<li><p>Percentage requests require HAMi v2.11.0 or later.</p></li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} hidden={true} aria-describedby="percentage-dra-rules">
<div className="example-header">
<p className="example">Request <strong>25%</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="25">

```yaml
resources:
  limits:
    amd.com/gpu: 1
    amd.com/gpumem-percentage: 25
```

</YamlExample>
<div className="note">
<div id="percentage-dra-rules">
<strong>How to set the limit</strong>
<ul className="rule-list">
<li><p>Set <code>amd.com/gpumem-percentage</code> to the percentage of memory per GPU.</p></li>
<li><p>Use an integer from 1 to 100 without the <code className="symbol">%</code> sign.</p></li>
</ul>
<a href="https://github.com/Project-HAMi/HAMi-DRA/blob/main/docs/amd-dra.md" target="_blank" rel="noopener noreferrer">HAMi-DRA docs: AMD GPUs ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} hidden={true}>
<p className="unavailable">Volcano vGPU does not support AMD GPUs</p>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI does not support allocating AMD GPUs through HAMi</p>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
