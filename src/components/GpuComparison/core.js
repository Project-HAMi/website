export const markup = `<div class="plan-b-heading">
      <div>

        <h1 id="为容器设置-gpu-算力上限">为容器设置 GPU 算力上限</h1>
        <p>按整张 NVIDIA GPU 算力的百分比设置上限，仅能用整数百分数表示。</p>
      </div>

    </div>
    <div class="methods core-methods"><section class="method" aria-label="GPU 算力配置"><div class="tabset"><div role="tablist" aria-label="部署方案">
      <button type="button" id="hami-tab" role="tab" aria-selected="true" aria-controls="hami-panel" tabindex="0" aria-label="HAMi，支持"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>HAMi</span></span></span></button>
<button type="button" id="dra-tab" role="tab" aria-selected="false" aria-controls="dra-panel" tabindex="-1" aria-label="HAMi-DRA，支持"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>HAMi-</span><wbr><span>DRA</span></span></span></button>
<button type="button" id="volcano-tab" role="tab" aria-selected="false" aria-controls="volcano-panel" tabindex="-1" aria-label="Volcano vGPU，支持"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>Volcano</span> <span>vGPU</span></span></span></button>
<button type="button" id="kai-tab" role="tab" aria-selected="false" aria-controls="kai-panel" tabindex="-1" aria-label="KAI，不支持"><span class="tab-caption"><span class="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="5.25"/><path d="M3 6h6"/></svg></span><span class="tab-caption-text"><span>KAI</span></span></span></button>
    </div>
    <div data-panels>
      <section id="hami-panel" role="tabpanel" aria-labelledby="hami-tab" tabindex="0" aria-describedby="hami-rules">
        <div class="example-header">
          <p class="example">例如，设置为 <strong>50%</strong></p>
          <span class="mode">Device Plugin 模式</span>
        </div>
        <pre tabindex="0" aria-label="容器资源配置片段"><code>resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="hami-rules"><strong>填写规则</strong>
          <ul class="rule-list">
          <li><p>在 <code>nvidia.com/gpucores</code> 中填写每张 GPU 的算力上限。</p></li>
          <li><p>示例中填写 <code>50</code> 表示将算力上限设为整张 GPU 算力的 <code>50%</code>。</p></li>
          <li><p>省略 <code>%</code> 后缀。</p></li>
          </ul>
        </div></div>
        <div class="note core-runtime">
          <div><strong>运行时说明</strong>
          <ul class="rule-list">
          <li><p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p></li>
          <li><p>如需独跑时也限流，可启用 <code>force</code> 策略。</p></li>
          <li><p><code>nvidia-smi</code> 显示的 GPU 利用率可能波动。</p></li>
          <li><p>未填写 <code>nvidia.com/gpucores</code> 时，HAMi 默认不预留 GPU 算力。</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div></div></div>
      </section>
<section id="dra-panel" role="tabpanel" aria-labelledby="dra-tab" tabindex="0" hidden inert aria-describedby="dra-rules">
        <div class="example-header">
          <p class="example">例如，设置为 <strong>50%</strong></p>
          <span class="mode">Device Plugin 兼容模式</span>
        </div>
        <pre tabindex="0" aria-label="容器资源配置片段"><code>resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="dra-rules"><strong>填写规则</strong>
          <ul class="rule-list">
          <li><p>在 <code>nvidia.com/gpucores</code> 中填写每张 GPU 的算力上限。</p></li>
          <li><p>示例中填写 <code>50</code> 表示将算力上限设为整张 GPU 算力的 <code>50%</code>。</p></li>
          <li><p>省略 <code>%</code> 后缀。</p></li>
          </ul>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode">查看 DRA 兼容模式 ↗</a></div>
        </div></div>
        <div class="note core-runtime">
          <div><strong>运行时说明</strong>
          <ul class="rule-list">
          <li><p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p></li>
          <li><p>如需独跑时也限流，可启用 <code>force</code> 策略。</p></li>
          <li><p><code>nvidia-smi</code> 显示的 GPU 利用率可能波动。</p></li>
          <li><p>未填写 <code>nvidia.com/gpucores</code> 时，HAMi-DRA 兼容模式默认预留整张 GPU 的算力。</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div>
        </div></div>
      </section>
<section id="volcano-panel" role="tabpanel" aria-labelledby="volcano-tab" tabindex="0" hidden inert aria-describedby="volcano-rules">
        <div class="example-header">
          <p class="example">例如，设置为 <strong>50%</strong></p>
          <span class="mode">HAMi-core 软件共享模式</span>
        </div>
        <pre tabindex="0" aria-label="容器资源配置片段"><code>resources:
  limits:
    volcano.sh/vgpu-number: 1
    volcano.sh/vgpu-cores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="volcano-rules"><strong>填写规则</strong>
          <ul class="rule-list">
          <li><p>在 <code>volcano.sh/vgpu-cores</code> 中填写每张 vGPU 的算力上限。</p></li>
          <li><p>示例中填写 <code>50</code> 表示将算力上限设为整张 GPU 算力的 <code>50%</code>。</p></li>
          <li><p>省略 <code>%</code> 后缀。</p></li>
          </ul>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs">查看 Volcano 作业示例 ↗</a></div>
        </div></div>
        <div class="note core-runtime">
          <div><strong>运行时说明</strong>
          <ul class="rule-list">
          <li><p>默认限流：如果同一张 GPU 上只有一个容器在执行计算，就不会限流。</p></li>
          <li><p>如需独跑时也限流，可启用 <code>force</code> 策略。</p></li>
          <li><p><code>nvidia-smi</code> 显示的 GPU 利用率可能波动。</p></li>
          <li><p>未填写 <code>volcano.sh/vgpu-cores</code> 时，Volcano vGPU 默认不预留 GPU 算力。</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">查看持续限流配置 ↗</a></div>
        </div></div>
      </section>
<section id="kai-panel" role="tabpanel" aria-labelledby="kai-tab" tabindex="0" hidden inert>
        <p class="unavailable">KAI 不支持限制 GPU 算力</p>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler">查看 KAI 显存隔离配置 ↗</a></div>
      </section>
    </div>
  </div>`;

export const englishMarkup = `<div class="plan-b-heading">
      <div>

        <h1 id="为容器设置-gpu-算力上限">Set a GPU compute limit for a container</h1>
        <p>Set a limit as a percentage of the compute capacity of the entire NVIDIA GPU. Only integer percentages can be used.</p>
      </div>

    </div>
    <div class="methods core-methods"><section class="method" aria-label="GPU compute configuration"><div class="tabset"><div role="tablist" aria-label="Deployment options">
      <button type="button" id="hami-tab" role="tab" aria-selected="true" aria-controls="hami-panel" tabindex="0" aria-label="HAMi, supported"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>HAMi</span></span></span></button>
<button type="button" id="dra-tab" role="tab" aria-selected="false" aria-controls="dra-panel" tabindex="-1" aria-label="HAMi-DRA, supported"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>HAMi-</span><wbr><span>DRA</span></span></span></button>
<button type="button" id="volcano-tab" role="tab" aria-selected="false" aria-controls="volcano-panel" tabindex="-1" aria-label="Volcano vGPU, supported"><span class="tab-caption"><span class="tab-support-icon" aria-hidden="true"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg></span><span class="tab-caption-text"><span>Volcano</span> <span>vGPU</span></span></span></button>
<button type="button" id="kai-tab" role="tab" aria-selected="false" aria-controls="kai-panel" tabindex="-1" aria-label="KAI, not supported"><span class="tab-caption"><span class="tab-support-icon tab-support-icon--unsupported" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="5.25"/><path d="M3 6h6"/></svg></span><span class="tab-caption-text"><span>KAI</span></span></span></button>
    </div>
    <div data-panels>
      <section id="hami-panel" role="tabpanel" aria-labelledby="hami-tab" tabindex="0" aria-describedby="hami-rules">
        <div class="example-header">
          <p class="example">Example: Set to <strong>50%</strong></p>
          <span class="mode">Device Plugin mode</span>
        </div>
        <pre tabindex="0" aria-label="Container resource configuration snippet"><code>resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="hami-rules"><strong>Filling rules</strong>
          <ul class="rule-list">
          <li><p>Enter the compute limit for each GPU in <code>nvidia.com/gpucores</code>.</p></li>
          <li><p>Entering <code>50</code> in the example means setting the compute limit to <code>50%</code> of the entire GPU compute capacity.</p></li>
          <li><p>Omit the <code>%</code> suffix.</p></li>
          </ul>
        </div></div>
        <div class="note core-runtime">
          <div><strong>Runtime notes</strong>
          <ul class="rule-list">
          <li><p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p></li>
          <li><p>To apply throttling even when running alone, enable the <code>force</code> policy.</p></li>
          <li><p>The GPU utilization displayed by <code>nvidia-smi</code> may fluctuate.</p></li>
          <li><p>When <code>nvidia.com/gpucores</code> is not specified, HAMi does not reserve GPU compute capacity by default.</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div></div></div>
      </section>
<section id="dra-panel" role="tabpanel" aria-labelledby="dra-tab" tabindex="0" hidden inert aria-describedby="dra-rules">
        <div class="example-header">
          <p class="example">Example: Set to <strong>50%</strong></p>
          <span class="mode">Device Plugin compatibility mode</span>
        </div>
        <pre tabindex="0" aria-label="Container resource configuration snippet"><code>resources:
  limits:
    nvidia.com/gpu: 1
    nvidia.com/gpucores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="dra-rules"><strong>Filling rules</strong>
          <ul class="rule-list">
          <li><p>Enter the compute limit for each GPU in <code>nvidia.com/gpucores</code>.</p></li>
          <li><p>Entering <code>50</code> in the example means setting the compute limit to <code>50%</code> of the entire GPU compute capacity.</p></li>
          <li><p>Omit the <code>%</code> suffix.</p></li>
          </ul>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode">View DRA compatibility mode ↗</a></div>
        </div></div>
        <div class="note core-runtime">
          <div><strong>Runtime notes</strong>
          <ul class="rule-list">
          <li><p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p></li>
          <li><p>To apply throttling even when running alone, enable the <code>force</code> policy.</p></li>
          <li><p>The GPU utilization displayed by <code>nvidia-smi</code> may fluctuate.</p></li>
          <li><p>When <code>nvidia.com/gpucores</code> is not specified, HAMi-DRA compatibility mode reserves the compute capacity of the entire GPU by default.</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div>
        </div></div>
      </section>
<section id="volcano-panel" role="tabpanel" aria-labelledby="volcano-tab" tabindex="0" hidden inert aria-describedby="volcano-rules">
        <div class="example-header">
          <p class="example">Example: Set to <strong>50%</strong></p>
          <span class="mode">HAMi-core software sharing mode</span>
        </div>
        <pre tabindex="0" aria-label="Container resource configuration snippet"><code>resources:
  limits:
    volcano.sh/vgpu-number: 1
    volcano.sh/vgpu-cores: <span class="example-value">50</span></code></pre>
        <div class="note">
          <div id="volcano-rules"><strong>Filling rules</strong>
          <ul class="rule-list">
          <li><p>Enter the compute limit for each vGPU in <code>volcano.sh/vgpu-cores</code>.</p></li>
          <li><p>Entering <code>50</code> in the example means setting the compute limit to <code>50%</code> of the entire GPU compute capacity.</p></li>
          <li><p>Omit the <code>%</code> suffix.</p></li>
          </ul>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs">View the Volcano job example ↗</a></div>
        </div></div>
        <div class="note core-runtime">
          <div><strong>Runtime notes</strong>
          <ul class="rule-list">
          <li><p>Default throttling: If only one container is performing computation on the same GPU, throttling will not occur.</p></li>
          <li><p>To apply throttling even when running alone, enable the <code>force</code> policy.</p></li>
          <li><p>The GPU utilization displayed by <code>nvidia-smi</code> may fluctuate.</p></li>
          <li><p>When <code>volcano.sh/vgpu-cores</code> is not specified, Volcano vGPU does not reserve GPU compute capacity by default.</p></li>
          </ul>
          <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/configure#container-environment">View continuous throttling configuration ↗</a></div>
        </div></div>
      </section>
<section id="kai-panel" role="tabpanel" aria-labelledby="kai-tab" tabindex="0" hidden inert>
        <p class="unavailable">KAI does not support limiting GPU compute capacity</p>
        <div class="core-guide-links"><a href="https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler">View KAI GPU memory isolation configuration ↗</a></div>
      </section>
    </div>
  </div>`;

export function initialize(root, signal) {
  const observers = [];
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => root.querySelector("#" + tab.getAttribute("aria-controls")));

  const entries = tabs.map((tab) => ({ captionText: tab.querySelector(".tab-caption-text") }));

  function alignTabCaptions() {
    const range = document.createRange();
    for (const { captionText } of entries) captionText.style.maxWidth = "";
    // Fit each text column to its longest rendered line.
    const widths = entries.map(({ captionText }) => {
      range.selectNodeContents(captionText);
      const lines = Array.from(range.getClientRects());
      return lines.length > 1 ? Math.ceil(Math.max(...lines.map((line) => line.width))) + "px" : "";
    });
    entries.forEach(({ captionText }, index) => {
      captionText.style.maxWidth = widths[index];
    });
  }
  const captionObserver = new ResizeObserver(alignTabCaptions);
  captionObserver.observe(tabs[0].closest('[role="tablist"]'));
  observers.push(captionObserver);
  document.fonts.ready.then(() => {
    if (root.isConnected && !signal.aborted) alignTabCaptions();
  });

  function selectTab(index, moveFocus = false) {
    tabs.forEach((tab, current) => {
      const selected = current === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[current].hidden = !selected;
      panels[current].inert = !selected;
    });
    alignTabCaptions();
    if (moveFocus) tabs[index].focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index), { signal });
    tab.addEventListener(
      "keydown",
      (event) => {
        let target;
        if (event.key === "Home") target = 0;
        else if (event.key === "End") target = tabs.length - 1;
        else if (event.key === "ArrowRight") target = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") target = (index + tabs.length - 1) % tabs.length;
        else return;
        event.preventDefault();
        selectTab(target, true);
      },
      { signal },
    );
  });
  return () => observers.forEach((observer) => observer.disconnect());
}
