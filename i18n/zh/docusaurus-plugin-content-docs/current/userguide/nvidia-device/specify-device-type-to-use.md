---
title: 分配到特定设备类型
sidebar_label: 指定设备类型
translated: true
hide_title: true
hide_table_of_contents: true
---

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="device-type">分配到特定设备类型</h1>
<div className="plan-b-heading">
<p>可以指定想要使用的 NVIDIA GPU，也可以排除不想使用的 NVIDIA GPU。</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">指定型号</h2>
<p className="intro">选择要使用的 GPU。</p>
<div className="tabset">
<div role="tablist" aria-label="指定型号 的部署方案"><button type="button" id="capacity-hami-tab" role="tab" aria-controls="capacity-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="capacity-dra-tab" role="tab" aria-controls="capacity-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="capacity-volcano-tab" role="tab" aria-controls="capacity-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="capacity-kai-tab" role="tab" aria-controls="capacity-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, 有限支持"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--partial" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 1a5 5 0 0 1 0 10z" fill="currentColor" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">例如，允许使用 <strong>A100 和 V100</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/use-gputype</code> 中填写允许使用的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>填写型号名的一部分即可。例如，填写 <code>A100</code>，名称中包含 <code>A100</code> 的 NVIDIA GPU 都会列为候选。</p>
</li>
<li>
<p>匹配时不区分大小写。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} aria-describedby="capacity-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，允许使用 <strong>A100</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/use-gputype</code> 中填写允许使用的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>请填写 <code>nvidia-smi</code> 显示的完整型号名，注意区分大小写。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} aria-describedby="capacity-volcano-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，允许使用 <strong>A100 和 V100</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/use-gputype</code> 中填写允许使用的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>填写型号名的一部分即可。例如，填写 <code>A100</code>，名称中包含 <code>A100</code> 的 NVIDIA GPU 都会列为候选。</p>
</li>
<li>
<p>匹配时不区分大小写。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} aria-describedby="capacity-kai-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，只选 <strong>A100 节点</strong></p>
<span className="mode">按节点标签筛选</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/gpu.product</code> 中填写需要的 GPU 对应的完整节点标签值。</p>
</li>
<li>
<p>匹配时需区分大小写。</p>
</li>
<li>
<p>仅支持按节点筛选，无法指定某一节点中的某种 GPU。</p>
</li>
</ul>
</div>
</div>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">排除型号</h2>
<p className="intro">排除不想使用的 GPU。</p>
<div className="tabset">
<div role="tablist" aria-label="排除型号 的部署方案"><button type="button" id="percentage-hami-tab" role="tab" aria-controls="percentage-hami-panel" aria-selected="true" tabIndex={0} aria-label="HAMi, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text">HAMi</span></span></button><button type="button" id="percentage-dra-tab" role="tab" aria-controls="percentage-dra-panel" aria-selected="false" tabIndex={-1} aria-label="HAMi-DRA, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>HAMi-</span><wbr /><span>DRA</span></span></span></button><button type="button" id="percentage-volcano-tab" role="tab" aria-controls="percentage-volcano-panel" aria-selected="false" tabIndex={-1} aria-label="Volcano vGPU, 支持"><span className="tab-caption"><span className="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></svg></span><span className="tab-caption-text"><span>Volcano</span>{" "}<span>vGPU</span></span></span></button><button type="button" id="percentage-kai-tab" role="tab" aria-controls="percentage-kai-panel" aria-selected="false" tabIndex={-1} aria-label="KAI, 有限支持"><span className="tab-caption"><span className="tab-support-icon tab-support-icon--partial" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6 1a5 5 0 0 1 0 10z" fill="currentColor" /></svg></span><span className="tab-caption-text">KAI</span></span></button></div>
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">例如，排除 <strong>1080 和 2080</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/nouse-gputype</code> 中填写要排除的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>填写型号名的一部分即可。例如，填写 <code>1080</code>，名称中包含 <code>1080</code> 的 NVIDIA GPU 都会被排除，包括 1080 Ti。</p>
</li>
<li>
<p>匹配时不区分大小写。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} aria-describedby="percentage-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，排除 <strong>A100</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/nouse-gputype</code> 中填写要排除的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>请填写 <code>nvidia-smi</code> 显示的完整型号名，注意区分大小写。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} aria-describedby="percentage-volcano-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，排除 <strong>1080 和 2080</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/nouse-gputype</code> 中填写要排除的型号，多个型号用英文逗号分隔。</p>
</li>
<li>
<p>填写型号名的一部分即可。例如，填写 <code>1080</code>，名称中包含 <code>1080</code> 的 NVIDIA GPU 都会被排除，包括 1080 Ti。</p>
</li>
<li>
<p>匹配时不区分大小写。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} aria-describedby="percentage-kai-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，排除 <strong>A100 节点</strong></p>
<span className="mode">按节点标签筛选</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>values</code> 中填写需要排除的 GPU 对应的完整节点标签值。</p>
</li>
<li>
<p>匹配时需区分大小写。</p>
</li>
<li>
<p>仅支持按节点筛选，无法排除某一节点中的某种 GPU。</p>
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
