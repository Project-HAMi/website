---
title: Allocate to a Specific Device Type
sidebar_label: Specify device type
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="device-type">Allocate to a Specific Device Type</h1>
<div className="plan-b-heading">
<p>You can specify the NVIDIA GPUs you want to use, and you can also exclude the NVIDIA GPUs you do not want to use.</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">Specify a Model</h2>
<p className="intro">Select the GPU to use.</p>
<div className="tabset">
<div role="tablist" aria-label="Specify a Model deployment options"><button type="button" id="capacity-hami-tab" role="tab" aria-controls="capacity-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="capacity-dra-tab" role="tab" aria-controls="capacity-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="capacity-volcano-tab" role="tab" aria-controls="capacity-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="capacity-kai-tab" role="tab" aria-controls="capacity-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, Limited support"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--partial" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 1a5 5 0 0 1 0 10z" fill="currentColor" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">For example, allow the use of <strong>A100 and V100</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="A100,V100">

```yaml
metadata:
  annotations:
    nvidia.com/use-gputype: "A100,V100"
```

</YamlExample>
<div className="note">
<div id="capacity-hami-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models allowed for use in <code>nvidia.com/use-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>It is sufficient to enter part of the model name. For example, if you enter <code>A100</code>, all NVIDIA GPUs whose names contain <code>A100</code> will be listed as candidates.</p>
</li>
<li>
<p>Matching is case-insensitive.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} aria-describedby="capacity-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, allow the use of <strong>A100</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="NVIDIA A100-SXM4-40GB">

```yaml
metadata:
  annotations:
    nvidia.com/use-gputype: "NVIDIA A100-SXM4-40GB"
```

</YamlExample>
<div className="note">
<div id="capacity-dra-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models allowed for use in <code>nvidia.com/use-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>Please enter the full model name displayed by <code>nvidia-smi</code>. Note that it is case-sensitive.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} aria-describedby="capacity-volcano-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, allow the use of <strong>A100 and V100</strong></p>
</div>
<YamlExample highlight="A100,V100">

```yaml
metadata:
  annotations:
    nvidia.com/use-gputype: "A100,V100"
```

</YamlExample>
<div className="note">
<div id="capacity-volcano-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models allowed for use in <code>nvidia.com/use-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>It is sufficient to enter part of the model name. For example, if you enter <code>A100</code>, all NVIDIA GPUs whose names contain <code>A100</code> will be listed as candidates.</p>
</li>
<li>
<p>Matching is case-insensitive.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} aria-describedby="capacity-kai-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, select only <strong>A100 nodes</strong></p>
<span className="mode">Filter by node label</span>
</div>
<YamlExample highlight="A100-SXM4-40GB">

```yaml
spec:
  schedulerName: kai-scheduler
  nodeSelector:
    nvidia.com/gpu.product: "A100-SXM4-40GB"
```

</YamlExample>
<div className="note">
<div id="capacity-kai-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the full node label value corresponding to the GPU you need in <code>nvidia.com/gpu.product</code>.</p>
</li>
<li>
<p>Matching is case-sensitive.</p>
</li>
<li>
<p>Only filtering by node is supported. You cannot specify a particular type of GPU on a given node.</p>
</li>
</ul>
</div>
</div>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">Exclude a Model</h2>
<p className="intro">Exclude the GPU you do not want to use.</p>
<div className="tabset">
<div role="tablist" aria-label="Exclude a Model deployment options"><button type="button" id="percentage-hami-tab" role="tab" aria-controls="percentage-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="percentage-dra-tab" role="tab" aria-controls="percentage-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="percentage-volcano-tab" role="tab" aria-controls="percentage-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, Supported"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="percentage-kai-tab" role="tab" aria-controls="percentage-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, Limited support"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--partial" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 1a5 5 0 0 1 0 10z" fill="currentColor" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">For example, exclude <strong>1080 and 2080</strong></p>
<span className="mode">Device Plugin mode</span>
</div>
<YamlExample highlight="1080,2080">

```yaml
metadata:
  annotations:
    nvidia.com/nouse-gputype: "1080,2080"
```

</YamlExample>
<div className="note">
<div id="percentage-hami-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models to exclude in <code>nvidia.com/nouse-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>It is sufficient to enter part of the model name. For example, if you enter <code>1080</code>, all NVIDIA GPUs whose names contain <code>1080</code> will be excluded, including the 1080 Ti.</p>
</li>
<li>
<p>Matching is case-insensitive.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} aria-describedby="percentage-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, exclude <strong>A100</strong></p>
<span className="mode">Device Plugin compatibility mode</span>
</div>
<YamlExample highlight="NVIDIA A100-SXM4-40GB">

```yaml
metadata:
  annotations:
    nvidia.com/nouse-gputype: "NVIDIA A100-SXM4-40GB"
```

</YamlExample>
<div className="note">
<div id="percentage-dra-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models to exclude in <code>nvidia.com/nouse-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>Please enter the full model name displayed by <code>nvidia-smi</code>. Note that it is case-sensitive.</p>
</li>
</ul>
<a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode" target="_blank" rel="noopener noreferrer">View DRA compatibility mode ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} aria-describedby="percentage-volcano-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, exclude <strong>1080 and 2080</strong></p>
</div>
<YamlExample highlight="1080,2080">

```yaml
metadata:
  annotations:
    nvidia.com/nouse-gputype: "1080,2080"
```

</YamlExample>
<div className="note">
<div id="percentage-volcano-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the models to exclude in <code>nvidia.com/nouse-gputype</code>. Separate multiple models with English commas.</p>
</li>
<li>
<p>It is sufficient to enter part of the model name. For example, if you enter <code>1080</code>, all NVIDIA GPUs whose names contain <code>1080</code> will be excluded, including the 1080 Ti.</p>
</li>
<li>
<p>Matching is case-insensitive.</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} aria-describedby="percentage-kai-rules" hidden={true}>
<div className="example-header">
<p className="example">For example, exclude <strong>A100 nodes</strong></p>
<span className="mode">Filter by node label</span>
</div>
<YamlExample highlight="A100-SXM4-40GB">

```yaml
spec:
  schedulerName: kai-scheduler
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: nvidia.com/gpu.product
                operator: Exists
              - key: nvidia.com/gpu.product
                operator: NotIn
                values:
                  - "A100-SXM4-40GB"
```

</YamlExample>
<div className="note">
<div id="percentage-kai-rules">
<strong>Rules for Filling In</strong>
<ul className="rule-list">
<li>
<p>Enter the full node label value corresponding to the GPU you need to exclude in <code>values</code>.</p>
</li>
<li>
<p>Matching is case-sensitive.</p>
</li>
<li>
<p>Only filtering by node is supported. You cannot exclude a particular type of GPU on a given node.</p>
</li>
</ul>
</div>
</div>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
