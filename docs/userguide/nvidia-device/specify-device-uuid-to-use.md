---
title: Allocate to a Specific Device
sidebar_label: Specify device
hide_title: true
hide_table_of_contents: true
---

import DeviceTabs from '@site/src/components/GpuComparison/DeviceTabs';

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="device-uuid">Allocate to a Specific Device</h1>
<div className="plan-b-heading">
<p>Each NVIDIA GPU has a unique UUID. You can use the UUID to select the GPU you want to use, and you can also exclude the GPU you do not want to use.</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">Specify a Device</h2>
<p className="intro">Select the GPU you want to use.</p>
<div className="tabset">
<DeviceTabs mode="capacity" label="Specify a Device deployment options" lang="en" kaiStatus="unsupported" />
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">For example, use <strong>the specified GPU</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    nvidia.com/use-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="capacity-hami-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to use in <code>nvidia.com/use-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} aria-describedby="capacity-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, use <strong>the specified GPU</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    nvidia.com/use-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="capacity-dra-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to use in <code>nvidia.com/use-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} aria-describedby="capacity-volcano-rules capacity-volcano-requirements" hidden={true}>
<div className="example-header">
<p className="example">For example, use <strong>the specified GPU</strong></p>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    volcano.sh/vgpu-use-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="capacity-volcano-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to use in <code>volcano.sh/vgpu-use-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div id="capacity-volcano-requirements">
<strong>Requirements</strong>
<ul className="rule-list">
<li>
<p>Requires Volcano v1.16.0 or later.</p>
</li>
</ul>
<a href="https://github.com/volcano-sh/volcano/blob/master/docs/user-guide/how_to_use_volcano_vgpu.md#selecting-vgpu-devices-by-uuid" target="_blank" rel="noopener noreferrer">View the Volcano documentation on selecting GPUs by UUID ↗</a>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI does not support specifying a device by GPU UUID.</p>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">Exclude a Device</h2>
<p className="intro">Exclude the GPU you do not want to use.</p>
<div className="tabset">
<DeviceTabs mode="percentage" label="Exclude a Device deployment options" lang="en" kaiStatus="unsupported" />
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">For example, exclude <strong>the specified GPU</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    nvidia.com/nouse-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="percentage-hami-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to exclude in <code>nvidia.com/nouse-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} aria-describedby="percentage-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, exclude <strong>the specified GPU</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    nvidia.com/nouse-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="percentage-dra-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to exclude in <code>nvidia.com/nouse-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} aria-describedby="percentage-volcano-rules percentage-volcano-requirements" hidden={true}>
<div className="example-header">
<p className="example">For example, exclude <strong>the specified GPU</strong></p>
</div>
<YamlExample highlight="GPU-12345678-1234-1234-1234-123456789abc">

```yaml
metadata:
  annotations:
    volcano.sh/vgpu-nouse-gpuuuid: "GPU-12345678-1234-1234-1234-123456789abc"
```

</YamlExample>
<div className="note">
<div id="percentage-volcano-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the UUID of the NVIDIA GPU you want to exclude in <code>volcano.sh/vgpu-nouse-gpuuuid</code>. Separate multiple UUIDs with English commas.</p>
</li>
<li>
<p>The full UUID of an NVIDIA GPU can be viewed using <code>nvidia-smi -L</code>.</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div id="percentage-volcano-requirements">
<strong>Requirements</strong>
<ul className="rule-list">
<li>
<p>Requires Volcano v1.16.0 or later.</p>
</li>
</ul>
<a href="https://github.com/volcano-sh/volcano/blob/master/docs/user-guide/how_to_use_volcano_vgpu.md#selecting-vgpu-devices-by-uuid" target="_blank" rel="noopener noreferrer">View the Volcano documentation on selecting GPUs by UUID ↗</a>
</div>
</div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI does not support excluding a device by GPU UUID.</p>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
