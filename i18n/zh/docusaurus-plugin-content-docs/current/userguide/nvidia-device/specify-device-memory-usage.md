---
title: Allocate GPU memory to a container
sidebar_label: Allocate device memory
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="为容器分配显存">Allocate GPU memory to a container</h1>
<div className="plan-b-heading">
<p>Each GPU memory request can use only one method: by fixed capacity or by a percentage of the entire GPU memory.</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">Request by capacity</h2>
<p className="intro">Specify the required GPU memory capacity. Only positive integers in MiB can be entered.</p>
<div className="tabset">
<div role="tablist" aria-label="Deployment options for requesting by capacity"><button type="button" id="capacity-hami-tab" role="tab" aria-controls="capacity-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="capacity-dra-tab" role="tab" aria-controls="capacity-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi-DRA</span></span></button><button type="button" id="capacity-volcano-tab" role="tab" aria-controls="capacity-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">Volcano vGPU</span></span></button><button type="button" id="capacity-kai-tab" role="tab" aria-controls="capacity-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>3,000 MiB</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="3000">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpumem: 3000
```

</YamlExample>
<div className="note">
<div id="capacity-hami-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the amount of GPU memory to request on each GPU in{" "}<code>nvidia.com/gpumem</code>.</p>
</li>
<li>
<p>Do not add any unit suffix.</p>
</li>
<li>
<p>This example uses the default configuration (<code>memoryFactor: 1</code>).</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} hidden={true} aria-describedby="capacity-dra-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>3,000 MiB</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="3000">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpumem: 3000
```

</YamlExample>
<div className="note">
<div id="capacity-dra-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the amount of GPU memory to request on each GPU in{" "}<code>nvidia.com/gpumem</code>.</p>
</li>
<li>
<p>The webhook will generate a{" "}<code>ResourceClaim</code>{" "}for this request.</p>
</li>
<li>
<p>Do not add any unit suffix.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} hidden={true} aria-describedby="capacity-volcano-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>3,000 MiB</strong></p>
</div>
<YamlExample highlight="3000">

```yaml
resources:
  limits:
    volcano.sh/vgpu-number: 1
    volcano.sh/vgpu-memory: 3000
```

</YamlExample>
<div className="note">
<div id="capacity-volcano-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the amount of GPU memory to request on each vGPU in{" "}<code>volcano.sh/vgpu-memory</code>.</p>
</li>
<li>
<p>Do not add any unit suffix.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs" target="_blank" rel="noopener noreferrer">View the Volcano job example ↗</a>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true} aria-describedby="capacity-kai-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>3,000 MiB</strong></p>
</div>
<YamlExample highlight="3000">

```yaml
metadata:
  annotations:
    gpu-memory: "3000"
spec:
  schedulerName: kai-scheduler
```

</YamlExample>
<div className="note">
<div id="capacity-kai-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the amount of GPU memory to request in{" "}<code>gpu-memory</code>.</p>
</li>
<li>
<p>KAI converts the capacity to a proportion, and the actual GPU memory limit may differ slightly.</p>
</li>
<li>
<p>Do not add any unit suffix.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler#memory-value-precision" target="_blank" rel="noopener noreferrer">View the KAI GPU memory precision explanation ↗</a>
</div>
</div>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">Request by percentage</h2>
<p className="intro">Request a percentage of the entire GPU memory.</p>
<div className="tabset">
<div role="tablist" aria-label="Deployment options for requesting by percentage"><button type="button" id="percentage-hami-tab" role="tab" aria-controls="percentage-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="percentage-dra-tab" role="tab" aria-controls="percentage-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi-DRA</span></span></button><button type="button" id="percentage-volcano-tab" role="tab" aria-controls="percentage-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, not supported"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="6" r="5.25" /><path d="M3 6h6" /></svg></span><span className="tab-caption-text">Volcano vGPU</span></span></button><button type="button" id="percentage-kai-tab" role="tab" aria-controls="percentage-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="50">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpumem-percentage: 50
```

</YamlExample>
<div className="note">
<div id="percentage-hami-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the percentage of GPU memory to request in{" "}<code>nvidia.com/gpumem-percentage</code>, expressed as an integer percentage.</p>
</li>
<li>
<p>Entering{" "}<code>50</code>{" "}in the example means requesting{" "}<code>50%</code>{" "}of the entire GPU memory.</p>
</li>
<li>
<p>Omit the{" "}<code className="symbol">%</code>{" "}suffix.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} hidden={true} aria-describedby="percentage-dra-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="50">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpumem-percentage: 50
```

</YamlExample>
<div className="note">
<div id="percentage-dra-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the percentage of GPU memory to request in{" "}<code>nvidia.com/gpumem-percentage</code>, expressed as an integer percentage.</p>
</li>
<li>
<p>Entering{" "}<code>50</code>{" "}in the example means requesting{" "}<code>50%</code>{" "}of the entire GPU memory.</p>
</li>
<li>
<p>Omit the{" "}<code className="symbol">%</code>{" "}suffix.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} hidden={true} className="message-panel">
<p className="unavailable">Volcano vGPU does not support requesting by percentage</p>
<div className="message-actions"><button type="button" className="switch" data-switch-to-capacity="volcano">View Volcano vGPU capacity configuration →</button></div>
<div className="message-actions"><a href="https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs" target="_blank" rel="noopener noreferrer">View the Volcano job example ↗</a></div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true} aria-describedby="percentage-kai-rules">
<div className="example-header">
<p className="example">Example: Request{" "}<strong>50%</strong></p>
</div>
<YamlExample highlight="0.5">

```yaml
metadata:
  annotations:
    gpu-fraction: "0.5"
spec:
  schedulerName: kai-scheduler
```

</YamlExample>
<div className="note">
<div id="percentage-kai-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the proportion of GPU memory to request in{" "}<code>gpu-fraction</code>, using a decimal{" "}<code>&gt;0</code>{" "}and{" "}<code>&lt;1</code>.</p>
</li>
<li>
<p>Entering{" "}<code>0.5</code>{" "}in the example means requesting{" "}<code>50%</code>{" "}of the entire GPU memory.</p>
</li>
<li>
<p>Omit the{" "}<code className="symbol">%</code>{" "}suffix.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler" target="_blank" rel="noopener noreferrer">View KAI configuration ↗</a>
</div>
</div>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
