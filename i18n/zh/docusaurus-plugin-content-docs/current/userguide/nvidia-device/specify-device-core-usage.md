---
title: 为容器设置 GPU 算力上限
sidebar_label: 指定核心
translated: true
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="core">
<h1 id="为容器设置-gpu-算力上限">为容器设置 GPU 算力上限</h1>
<div className="plan-b-heading">
<p>按整张 NVIDIA GPU 算力的百分比设置上限，仅能用整数百分数表示。</p>
</div>
<div className="methods core-methods">
<section className="method" aria-label="GPU 算力配置">
<div className="tabset">
<div role="tablist" aria-label="部署方案"><button type="button" id="hami-tab" role="tab" aria-selected="true" aria-controls="hami-panel" tabIndex={0} aria-label="HAMi，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi</span></span></span></button><button type="button" id="dra-tab" role="tab" aria-selected="false" aria-controls="dra-panel" tabIndex={-1} aria-label="HAMi-DRA，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="volcano-tab" role="tab" aria-selected="false" aria-controls="volcano-panel" tabIndex={-1} aria-label="Volcano vGPU，支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="kai-tab" role="tab" aria-selected="false" aria-controls="kai-panel" tabIndex={-1} aria-label="KAI，不支持"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="6" r="5.25" /><path d="M3 6h6" /></svg></span><span className="tab-caption-text"><span>KAI</span></span></span></button></div>
<div data-panels="">
<section id="hami-panel" role="tabpanel" aria-labelledby="hami-tab" tabIndex={0} aria-describedby="hami-rules">
<div className="example-header">
<p className="example">例如，设置为{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpucores</code>{" "}中填写每张 GPU 的算力上限。</p>
</li>
<li>
<p>示例中填写{" "}<code>50</code>{" "}表示将算力上限设为整张 GPU 算力的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code>%</code>{" "}后缀。</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>运行时说明</strong>
<ul className="rule-list">
<li>
<p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p>
</li>
<li>
<p>如需独跑时也限流，可启用{" "}<code>force</code>{" "}策略。</p>
</li>
<li>
<p><code>nvidia-smi</code>{" "}显示的 GPU 利用率可能波动。</p>
</li>
<li>
<p>未填写{" "}<code>nvidia.com/gpucores</code>{" "}时，HAMi 默认不预留 GPU 算力。</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div>
</div>
</div>
</section>
<section id="dra-panel" role="tabpanel" aria-labelledby="dra-tab" tabIndex={0} hidden={true} inert={true} aria-describedby="dra-rules">
<div className="example-header">
<p className="example">例如，设置为{" "}<strong>50%</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>nvidia.com/gpucores</code>{" "}中填写每张 GPU 的算力上限。</p>
</li>
<li>
<p>示例中填写{" "}<code>50</code>{" "}表示将算力上限设为整张 GPU 算力的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code>%</code>{" "}后缀。</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式">查看 DRA 兼容模式 ↗</a></div>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>运行时说明</strong>
<ul className="rule-list">
<li>
<p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p>
</li>
<li>
<p>如需独跑时也限流，可启用{" "}<code>force</code>{" "}策略。</p>
</li>
<li>
<p><code>nvidia-smi</code>{" "}显示的 GPU 利用率可能波动。</p>
</li>
<li>
<p>未填写{" "}<code>nvidia.com/gpucores</code>{" "}时，HAMi-DRA 兼容模式默认预留整张 GPU 的算力。</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div>
</div>
</div>
</section>
<section id="volcano-panel" role="tabpanel" aria-labelledby="volcano-tab" tabIndex={0} hidden={true} inert={true} aria-describedby="volcano-rules">
<div className="example-header">
<p className="example">例如，设置为{" "}<strong>50%</strong></p>
<span className="mode">HAMi-core 软件共享模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在{" "}<code>volcano.sh/vgpu-cores</code>{" "}中填写每张 vGPU 的算力上限。</p>
</li>
<li>
<p>示例中填写{" "}<code>50</code>{" "}表示将算力上限设为整张 GPU 算力的{" "}<code>50%</code>。</p>
</li>
<li>
<p>省略{" "}<code>%</code>{" "}后缀。</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#运行-vgpu-作业">查看 Volcano 作业示例 ↗</a></div>
</div>
</div>
<div className="note core-runtime">
<div>
<strong>运行时说明</strong>
<ul className="rule-list">
<li>
<p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p>
</li>
<li>
<p>如需独跑时也限流，可启用{" "}<code>force</code>{" "}策略。</p>
</li>
<li>
<p><code>nvidia-smi</code>{" "}显示的 GPU 利用率可能波动。</p>
</li>
<li>
<p>未填写{" "}<code>volcano.sh/vgpu-cores</code>{" "}时，Volcano vGPU 默认不预留 GPU 算力。</p>
</li>
</ul>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div>
</div>
</div>
</section>
<section id="kai-panel" role="tabpanel" aria-labelledby="kai-tab" tabIndex={0} hidden={true} inert={true}>
<p className="unavailable">KAI 不支持限制 GPU 算力</p>
<div className="core-guide-links"><a target="_blank" rel="noopener noreferrer" href="https://project-hami.io/zh/docs/userguide/kai-scheduler/how-to-use-kai-scheduler">查看 KAI 显存隔离配置 ↗</a></div>
</section>
</div>
</div>
</section>
</div>
</GpuComparison>
