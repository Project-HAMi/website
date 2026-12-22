---
title: 分配到特定设备
sidebar_label: 指定设备
translated: true
hide_title: true
hide_table_of_contents: true
---

import DeviceTabs from '@site/src/components/GpuComparison/DeviceTabs';

import GpuComparison, { YamlExample } from '@site/src/components/GpuComparison';

<GpuComparison page="memory">
<h1 id="分配到特定设备">分配到特定设备</h1>
<div className="plan-b-heading">
<p>每张 NVIDIA GPU 都有唯一的 UUID，可通过 UUID 选择想使用的 GPU，也可以排除不想使用的 GPU。</p>
</div>
<div className="methods">
<section className="method" data-mode="capacity" aria-labelledby="capacity-title">
<h2 id="capacity-title">指定设备</h2>
<p className="intro">选择想使用的 GPU。</p>
<div className="tabset">
<DeviceTabs mode="capacity" label="指定设备 的部署方案" lang="zh" kaiStatus="unsupported" />
<div data-panels="">
<div id="capacity-hami-panel" role="tabpanel" aria-labelledby="capacity-hami-tab" tabIndex={0} aria-describedby="capacity-hami-rules">
<div className="example-header">
<p className="example">例如，使用 <strong>指定 GPU</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/use-gpuuuid</code> 中填写想使用的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="capacity-dra-panel" role="tabpanel" aria-labelledby="capacity-dra-tab" tabIndex={0} aria-describedby="capacity-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，使用 <strong>指定 GPU</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/use-gpuuuid</code> 中填写想使用的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="capacity-volcano-panel" role="tabpanel" aria-labelledby="capacity-volcano-tab" tabIndex={0} aria-describedby="capacity-volcano-rules capacity-volcano-requirements" hidden={true}>
<div className="example-header">
<p className="example">例如，使用 <strong>指定 GPU</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>volcano.sh/vgpu-use-gpuuuid</code> 中填写想使用的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div id="capacity-volcano-requirements">
<strong>使用条件</strong>
<ul className="rule-list">
<li>
<p>需要 Volcano v1.16.0 及以上。</p>
</li>
</ul>
<a href="https://github.com/volcano-sh/volcano/blob/master/docs/user-guide/how_to_use_volcano_vgpu.md#selecting-vgpu-devices-by-uuid" target="_blank" rel="noopener noreferrer">查看 Volcano 按 UUID 选卡文档 ↗</a>
</div>
</div>
</div>
<div id="capacity-kai-panel" role="tabpanel" aria-labelledby="capacity-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI 不支持按 GPU UUID 指定设备。</p>
</div>
</div>
</div>
</section>
<section className="method" data-mode="percentage" aria-labelledby="percentage-title">
<h2 id="percentage-title">排除设备</h2>
<p className="intro">排除不想使用的 GPU。</p>
<div className="tabset">
<DeviceTabs mode="percentage" label="排除设备 的部署方案" lang="zh" kaiStatus="unsupported" />
<div data-panels="">
<div id="percentage-hami-panel" role="tabpanel" aria-labelledby="percentage-hami-tab" tabIndex={0} aria-describedby="percentage-hami-rules">
<div className="example-header">
<p className="example">例如，排除 <strong>指定 GPU</strong></p>
<span className="mode">Device Plugin 模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/nouse-gpuuuid</code> 中填写想排除的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
</div>
</div>
</div>
<div id="percentage-dra-panel" role="tabpanel" aria-labelledby="percentage-dra-tab" tabIndex={0} aria-describedby="percentage-dra-rules" hidden={true}>
<div className="example-header">
<p className="example">例如，排除 <strong>指定 GPU</strong></p>
<span className="mode">Device Plugin 兼容模式</span>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>nvidia.com/nouse-gpuuuid</code> 中填写想排除的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
<a href="https://project-hami.io/zh/docs/installation/how-to-use-hami-dra#deviceplugin-兼容模式" target="_blank" rel="noopener noreferrer">查看 DRA 兼容模式 ↗</a>
</div>
</div>
</div>
<div id="percentage-volcano-panel" role="tabpanel" aria-labelledby="percentage-volcano-tab" tabIndex={0} aria-describedby="percentage-volcano-rules percentage-volcano-requirements" hidden={true}>
<div className="example-header">
<p className="example">例如，排除 <strong>指定 GPU</strong></p>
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
<strong>填写规则</strong>
<ul className="rule-list">
<li>
<p>在 <code>volcano.sh/vgpu-nouse-gpuuuid</code> 中填写想排除的 NVIDIA GPU 的 UUID，多个 UUID 用英文逗号分隔。</p>
</li>
<li>
<p>NVIDIA GPU 的完整 UUID，可通过 <code>nvidia-smi -L</code> 查看。</p>
</li>
</ul>
</div>
</div>
<div className="note core-runtime">
<div id="percentage-volcano-requirements">
<strong>使用条件</strong>
<ul className="rule-list">
<li>
<p>需要 Volcano v1.16.0 及以上。</p>
</li>
</ul>
<a href="https://github.com/volcano-sh/volcano/blob/master/docs/user-guide/how_to_use_volcano_vgpu.md#selecting-vgpu-devices-by-uuid" target="_blank" rel="noopener noreferrer">查看 Volcano 按 UUID 选卡文档 ↗</a>
</div>
</div>
</div>
<div id="percentage-kai-panel" role="tabpanel" aria-labelledby="percentage-kai-tab" tabIndex={0} hidden={true}>
<p className="unavailable">KAI 不支持按 GPU UUID 排除设备。</p>
</div>
</div>
</div>
</section>
</div>
</GpuComparison>
