---
title: 为容器分配显存
sidebar_label: 指定显存
translated: true
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="为容器分配显存">为容器分配显存</h1>
<div className="plan-b-heading">
<p>每次申请显存只能选择一种方式：按固定容量，或按整张 GPU 的显存比例。</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">按容量申请</h2>
<p className="intro">指定所需的显存容量，仅能填写以 MiB 为单位的正整数。</p>
<div className="tabset">
<div role="tablist" aria-label="按容量申请的部署方案"><button type="button" id="capacity-hami-tab" role="tab" aria-controls="capacity-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="capacity-dra-tab" role="tab" aria-controls="capacity-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi-DRA</span></span></button><button type="button" id="capacity-volcano-tab" role="tab" aria-controls="capacity-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">Volcano vGPU</span></span></button><button type="button" id="capacity-kai-tab" role="tab" aria-controls="capacity-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>3,000 MiB</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpumem</code>{" "}中填写每张 GPU 上要申请的显存量。</p>
</li>
<li>
<p>不要加任何单位后缀。</p>
</li>
<li>
<p>此示例采用默认配置（<code>memoryFactor: 1</code>）。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} hidden={true} aria-describedby="capacity-dra-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>3,000 MiB</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpumem</code>{" "}中填写每张 GPU 上要申请的显存量。</p>
</li>
<li>
<p>Webhook 会为该请求生成{" "}<code>ResourceClaim</code>。</p>
</li>
<li>
<p>不要加任何单位后缀。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} hidden={true} aria-describedby="capacity-volcano-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>3,000 MiB</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>volcano.sh/vgpu-memory</code>{" "}中填写每张 vGPU 上要申请的显存量。</p>
</li>
<li>
<p>不要加任何单位后缀。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#运行-vgpu-作业" target="_blank" rel="noopener noreferrer">查看 Volcano 作业示例 ↗</a>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true} aria-describedby="capacity-kai-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>3,000 MiB</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>gpu-memory</code>{" "}中填写要申请的显存量。</p>
</li>
<li>
<p>KAI 会将容量换算为比例，实际显存限额可能略有差异。</p>
</li>
<li>
<p>不要加任何单位后缀。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/userguide/kai-scheduler/how-to-use-kai-scheduler#显存数值精度" target="_blank" rel="noopener noreferrer">查看 KAI 显存精度说明 ↗</a>
</div>
</div>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">按比例申请</h2>
<p className="intro">按整张 GPU 显存的比例申请。</p>
<div className="tabset">
<div role="tablist" aria-label="按比例申请的部署方案"><button type="button" id="percentage-hami-tab" role="tab" aria-controls="percentage-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="percentage-dra-tab" role="tab" aria-controls="percentage-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi-DRA</span></span></button><button type="button" id="percentage-volcano-tab" role="tab" aria-controls="percentage-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU，不支持"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="6" r="5.25" /><path d="M3 6h6" /></svg></span><span className="tab-caption-text">Volcano vGPU</span></span></button><button type="button" id="percentage-kai-tab" role="tab" aria-controls="percentage-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpumem-percentage</code>{" "}中填写要申请的显存比例，用整数百分数表示。</p>
</li>
<li>
<p>示例中填写{" "}<code>50</code>{" "}表示申请整张 GPU 显存的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code className="symbol">%</code>{" "}后缀。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} hidden={true} aria-describedby="percentage-dra-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpumem-percentage</code>{" "}中填写要申请的显存比例，用整数百分数表示。</p>
</li>
<li>
<p>示例中填写{" "}<code>50</code>{" "}表示申请整张 GPU 显存的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code className="symbol">%</code>{" "}后缀。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} hidden={true} className="message-panel">
<p className="unavailable">Volcano vGPU 不支持按比例申请</p>
<div className="message-actions"><button type="button" className="switch" data-switch-to-capacity="volcano">查看 Volcano vGPU 容量配置 →</button></div>
<div className="message-actions"><a href="https://project-hami.io/zh/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#运行-vgpu-作业" target="_blank" rel="noopener noreferrer">查看 Volcano 作业示例 ↗</a></div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true} aria-describedby="percentage-kai-rules">
<div className="example-header">
<p className="example">例如，申请{" "}<strong>50%</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>gpu-fraction</code>{" "}中填写要申请的显存比例，用{" "}<code>&gt;0</code>{" "}且{" "}<code>&lt;1</code>{" "}的小数。</p>
</li>
<li>
<p>示例中填写{" "}<code>0.5</code>{" "}表示申请整张 GPU 显存的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code className="symbol">%</code>{" "}后缀。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/userguide/kai-scheduler/how-to-use-kai-scheduler" target="_blank" rel="noopener noreferrer">查看 KAI 配置 ↗</a>
</div>
</div>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
