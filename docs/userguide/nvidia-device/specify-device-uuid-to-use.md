---
title: Allocate to a Specific Device
sidebar_label: Specify device
hide_title: true
hide_table_of_contents: true
---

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
<div role="tablist" aria-label="Specify a Device deployment options"><button type="button" id="capacity-hami-tab" role="tab" aria-controls="capacity-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="capacity-dra-tab" role="tab" aria-controls="capacity-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="capacity-volcano-tab" role="tab" aria-controls="capacity-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="capacity-kai-tab" role="tab" aria-controls="capacity-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, Not supported"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3 6h6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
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
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} aria-describedby="capacity-volcano-rules" hidden={true}>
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
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true} className="message-panel">
<p className="unavailable">KAI does not support specifying a device by GPU UUID.</p>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">Exclude a Device</h2>
<p className="intro">Exclude the GPU you do not want to use.</p>
<div className="tabset">
<div role="tablist" aria-label="Exclude a Device deployment options"><button type="button" id="percentage-hami-tab" role="tab" aria-controls="percentage-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="percentage-dra-tab" role="tab" aria-controls="percentage-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="percentage-volcano-tab" role="tab" aria-controls="percentage-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="percentage-kai-tab" role="tab" aria-controls="percentage-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, Not supported"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3 6h6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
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
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} aria-describedby="percentage-volcano-rules" hidden={true}>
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
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true} className="message-panel">
<p className="unavailable">KAI does not support excluding a device by GPU UUID.</p>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
