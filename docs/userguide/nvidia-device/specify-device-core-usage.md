---
title: Set a GPU compute limit for a container
sidebar_label: Allocate device core usage
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="core">
<h1 id="为容器设置-gpu-算力上限">Set a GPU compute limit for a container</h1>
<div className="plan-b-heading">
<p>Set a limit as a percentage of the compute capacity of the entire NVIDIA GPU. Only integer percentages can be used.</p>
</div>
<div className="methods core-methods">
<section className="method" aria-label="GPU compute configuration">
<div className="tabset">
<div role="tablist" aria-label="Deployment options"><button type="button" id="hami-tab" role="tab" aria-selected="true" aria-controls="hami-panel" tabIndex={0} aria-label="HAMi, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi</span></span></span></button><button type="button" id="dra-tab" role="tab" aria-selected="false" aria-controls="dra-panel" tabIndex={-1} aria-label="HAMi-DRA, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="volcano-tab" role="tab" aria-selected="false" aria-controls="volcano-panel" tabIndex={-1} aria-label="Volcano vGPU, supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="kai-tab" role="tab" aria-selected="false" aria-controls="kai-panel" tabIndex={-1} aria-label="KAI, not supported"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="6" r="5.25" /><path d="M3 6h6" /></svg></span><span className="tab-caption-text"><span>KAI</span></span></span></button></div>
<div data-panels="">
<section id="hami-panel" role="tabpanel" aria-labelledby="hami-tab" tabIndex={0} aria-describedby="hami-rules">
<div className="example-header">
<p className="example">Example: Set to{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="50">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: 50
```

</YamlExample>
<div className="note">
<div id="hami-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the compute limit for each GPU in{" "}<code>nvidia.com/gpucores</code>.</p>
</li>
<li>
<p>Entering{" "}<code>50</code>{" "}in the example means setting the compute limit to{" "}<code>50%</code>{" "}of the entire GPU compute capacity.</p>
</li>
<li>
<p>Omit the{" "}<code>%</code>{" "}suffix.</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>Runtime notes</strong>
<ul className="rule-list">
<li>
<p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p>
</li>
<li>
<p>To apply throttling even when running alone, enable the{" "}<code>force</code>{" "}policy.</p>
</li>
<li>
<p>The GPU utilization displayed by{" "}<code>nvidia-smi</code>{" "}may fluctuate.</p>
</li>
<li>
<p>When{" "}<code>nvidia.com/gpucores</code>{" "}is not specified, HAMi does not reserve GPU compute capacity by default.</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div>
</div>
</div>
</section>
<section id="dra-panel" role="tabpanel" aria-labelledby="dra-tab" tabIndex={0} hidden={true} inert={true} aria-describedby="dra-rules">
<div className="example-header">
<p className="example">Example: Set to{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="50">

```yaml
resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: 50
```

</YamlExample>
<div className="note">
<div id="dra-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the compute limit for each GPU in{" "}<code>nvidia.com/gpucores</code>.</p>
</li>
<li>
<p>Entering{" "}<code>50</code>{" "}in the example means setting the compute limit to{" "}<code>50%</code>{" "}of the entire GPU compute capacity.</p>
</li>
<li>
<p>Omit the{" "}<code>%</code>{" "}suffix.</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode">View DRA compatibility mode ↗</a></div>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>Runtime notes</strong>
<ul className="rule-list">
<li>
<p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p>
</li>
<li>
<p>To apply throttling even when running alone, enable the{" "}<code>force</code>{" "}policy.</p>
</li>
<li>
<p>The GPU utilization displayed by{" "}<code>nvidia-smi</code>{" "}may fluctuate.</p>
</li>
<li>
<p>When{" "}<code>nvidia.com/gpucores</code>{" "}is not specified, HAMi-DRA compatibility mode reserves the compute capacity of the entire GPU by default.</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div>
</div>
</div>
</section>
<section id="volcano-panel" role="tabpanel" aria-labelledby="volcano-tab" tabIndex={0} hidden={true} inert={true} aria-describedby="volcano-rules">
<div className="example-header">
<p className="example">Example: Set to{" "}<strong>50%</strong></p>
<span className="mode">HAMi-core software sharing mode</span>
</div>
<YamlExample highlight="50">

```yaml
resources:
  limits:
    volcano.sh/vgpu-number: 1
    volcano.sh/vgpu-cores: 50
```

</YamlExample>
<div className="note">
<div id="volcano-rules">
<strong>Filling rules</strong>
<ul className="rule-list">
<li>
<p>Enter the compute limit for each vGPU in{" "}<code>volcano.sh/vgpu-cores</code>.</p>
</li>
<li>
<p>Entering{" "}<code>50</code>{" "}in the example means setting the compute limit to{" "}<code>50%</code>{" "}of the entire GPU compute capacity.</p>
</li>
<li>
<p>Omit the{" "}<code>%</code>{" "}suffix.</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs">View the Volcano job example ↗</a></div>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>Runtime notes</strong>
<ul className="rule-list">
<li>
<p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p>
</li>
<li>
<p>To apply throttling even when running alone, enable the{" "}<code>force</code>{" "}policy.</p>
</li>
<li>
<p>The GPU utilization displayed by{" "}<code>nvidia-smi</code>{" "}may fluctuate.</p>
</li>
<li>
<p>When{" "}<code>volcano.sh/vgpu-cores</code>{" "}is not specified, Volcano vGPU does not reserve GPU compute capacity by default.</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div>
</div>
</div>
</section>
<section id="kai-panel" role="tabpanel" aria-labelledby="kai-tab" tabIndex={0} hidden={true} inert={true}>
<p className="unavailable">KAI does not support limiting GPU compute capacity</p>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler">View KAI GPU memory isolation configuration ↗</a></div>
</section>
</div>
</div>
</section>
</div>
</GpuComparison>
