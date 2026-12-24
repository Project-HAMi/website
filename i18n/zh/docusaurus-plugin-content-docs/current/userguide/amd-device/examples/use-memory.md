---
title: 为容器分配 AMD GPU 显存
sidebar_label: 分配设备显存
translated: true
hide_title: true
hide_table_of_contents: true
---

import DeviceTabs from '@site/src/components/GpuComparison/DeviceTabs';

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

import Heading from '@theme/Heading';

<GpuComparison page="memory">
<h1 id="amd-gpu-memory">为容器分配 AMD GPU 显存</h1>
<div className="plan-b-heading">
<p>可以按固定容量或按整张 GPU 的显存比例申请显存。</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<Heading as="h2" id="capacity-title">按容量申请</Heading>
<p className="intro">指定所需的显存容量，仅能填写以 MiB 为单位的正整数。</p>
<div>
<DeviceTabs mode="capacity" label="按容量申请的部署方案" lang="zh" volcanoStatus="unsupported" kaiStatus="unsupported" />
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">申请 <strong>4096 MiB</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li><p>在{" "}<code>amd.com/gpumem</code>{" "}中填写每张 GPU 上要申请的显存量。</p></li>
<li><p>不要加任何单位后缀。</p></li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} hidden={true} aria-describedby="capacity-dra-rules">
<div className="example-header">
<p className="example">申请 <strong>4096 MiB</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li><p>在{" "}<code>amd.com/gpumem</code>{" "}中填写每张 GPU 上要申请的显存量。</p></li>
<li><p>不要加任何单位后缀。</p></li>
</ul>
<a href="https://github.com/Project-HAMi/HAMi-DRA/blob/main/docs/amd-dra.md" target="_blank" rel="noopener noreferrer">HAMi-DRA 文档：AMD GPU ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} hidden={true}>
<p className="unavailable">Volcano vGPU 不支持 AMD GPU</p>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI 不支持通过 HAMi 分配 AMD GPU</p>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<Heading as="h2" id="percentage-title">按比例申请</Heading>
<p className="intro">按整张 GPU 显存的比例申请。</p>
<div>
<DeviceTabs mode="percentage" label="按比例申请的部署方案" lang="zh" volcanoStatus="unsupported" kaiStatus="unsupported" />
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">申请 <strong>25%</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li><p>用 <code>amd.com/gpumem-percentage</code> 指定每张 GPU 的显存比例。</p></li>
<li><p>通常填 1 到 100 的整数，不加 <code className="symbol">%</code>。</p></li>
<li><p>当 <code>amd.com/gpumem</code> 未设置或为 <code>0</code> 时，百分比 <code>0</code> 表示申请整卡显存。</p></li>
<li><p>按比例申请显存需要 HAMi v2.11.0 或更高版本。</p></li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} hidden={true} aria-describedby="percentage-dra-rules">
<div className="example-header">
<p className="example">申请 <strong>25%</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li><p>用 <code>amd.com/gpumem-percentage</code> 指定每张 GPU 的显存比例。</p></li>
<li><p>填 1 到 100 的整数，不加 <code className="symbol">%</code>。</p></li>
</ul>
<a href="https://github.com/Project-HAMi/HAMi-DRA/blob/main/docs/amd-dra.md" target="_blank" rel="noopener noreferrer">HAMi-DRA 文档：AMD GPU ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} hidden={true}>
<p className="unavailable">Volcano vGPU 不支持 AMD GPU</p>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI 不支持通过 HAMi 分配 AMD GPU</p>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
