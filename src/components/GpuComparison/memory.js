export const markup = `<div class="plan-b-heading">
      <div>

        <h1 id="为容器分配显存">为容器分配显存</h1>
        <p>每次申请显存只能选择一种方式：按固定容量，或按整张 GPU 的显存比例。</p>
      </div>

    </div>
    <div class="methods">
      <section class="method" data-mode="capacity" aria-labelledby="capacity-title">
        <h2 id="capacity-title">按容量申请</h2>
        <p class="intro">指定所需的显存容量，仅能填写以 MiB 为单位的正整数。</p>
        <div class="tabset"><div role="tablist" aria-label="按容量申请的部署方案"></div><div data-panels></div></div>
      </section>
      <section class="method" data-mode="percentage" aria-labelledby="percentage-title">
        <h2 id="percentage-title">按比例申请</h2>
        <p class="intro">按整张 GPU 显存的比例申请。</p>
        <div class="tabset"><div role="tablist" aria-label="按比例申请的部署方案"></div><div data-panels></div></div>
      </section>
    </div>
  </div>`;

export const englishMarkup = `<div class="plan-b-heading">
      <div>

        <h1 id="为容器分配显存">Allocate GPU memory to a container</h1>
        <p>Each GPU memory request can use only one method: by fixed capacity or by a percentage of the entire GPU memory.</p>
      </div>

    </div>
    <div class="methods">
      <section class="method" data-mode="capacity" aria-labelledby="capacity-title">
        <h2 id="capacity-title">Request by capacity</h2>
        <p class="intro">Specify the required GPU memory capacity. Only positive integers in MiB can be entered.</p>
        <div class="tabset"><div role="tablist" aria-label="Deployment options for requesting by capacity"></div><div data-panels></div></div>
      </section>
      <section class="method" data-mode="percentage" aria-labelledby="percentage-title">
        <h2 id="percentage-title">Request by percentage</h2>
        <p class="intro">Request a percentage of the entire GPU memory.</p>
        <div class="tabset"><div role="tablist" aria-label="Deployment options for requesting by percentage"></div><div data-panels></div></div>
      </section>
    </div>
  </div>`;

const englishText = {
  "Device Plugin 模式": "Device Plugin mode",
  "在 `nvidia.com/gpumem` 中填写每张 GPU 上要申请的显存量。":
    "Enter the amount of GPU memory to request on each GPU in `nvidia.com/gpumem`.",
  "不要加任何单位后缀。": "Do not add any unit suffix.",
  "此示例采用默认配置（`memoryFactor: 1`）。":
    "This example uses the default configuration (`memoryFactor: 1`).",
  "Device Plugin 兼容模式": "Device Plugin compatibility mode",
  "查看 DRA 兼容模式": "View DRA compatibility mode",
  "Webhook 会为该请求生成 `ResourceClaim`。":
    "The webhook will generate a `ResourceClaim` for this request.",
  "查看 Volcano 作业示例": "View the Volcano job example",
  "在 `volcano.sh/vgpu-memory` 中填写每张 vGPU 上要申请的显存量。":
    "Enter the amount of GPU memory to request on each vGPU in `volcano.sh/vgpu-memory`.",
  "查看 KAI 显存精度说明": "View the KAI GPU memory precision explanation",
  "在 `gpu-memory` 中填写要申请的显存量。":
    "Enter the amount of GPU memory to request in `gpu-memory`.",
  "KAI 会将容量换算为比例，实际显存限额可能略有差异。":
    "KAI converts the capacity to a proportion, and the actual GPU memory limit may differ slightly.",
  "在 `nvidia.com/gpumem-percentage` 中填写要申请的显存比例，用整数百分数表示。":
    "Enter the percentage of GPU memory to request in `nvidia.com/gpumem-percentage`, expressed as an integer percentage.",
  "示例中填写 `50` 表示申请整张 GPU 显存的 `50%`。":
    "Entering `50` in the example means requesting `50%` of the entire GPU memory.",
  "省略 `%` 后缀。": "Omit the `%` suffix.",
  "Volcano vGPU 不支持按比例申请": "Volcano vGPU does not support requesting by percentage",
  "查看 KAI 配置": "View KAI configuration",
  "在 `gpu-fraction` 中填写要申请的显存比例，用 `>0` 且 `<1` 的小数。":
    "Enter the proportion of GPU memory to request in `gpu-fraction`, using a decimal `>0` and `<1`.",
  "示例中填写 `0.5` 表示申请整张 GPU 显存的 `50%`。":
    "Entering `0.5` in the example means requesting `50%` of the entire GPU memory.",
  "，支持": ", supported",
  "，不支持": ", not supported",
  "例如，申请 ": "Example: Request ",
  "查看 ": "View ",
  " 容量配置 →": " capacity configuration →",
  填写规则: "Filling rules",
};

export function initialize(root, signal, locale) {
  const t = (text) => (locale === "en" ? (englishText[text] ?? text) : text);
  const observers = [];
  const links = {
    dra: "https://project-hami.io/docs/installation/how-to-use-hami-dra#deviceplugin-compatible-mode",
    volcano:
      "https://project-hami.io/docs/userguide/volcano-vgpu/nvidia-gpu/how-to-use-volcano-vgpu#running-vgpu-jobs",
    kai: "https://project-hami.io/docs/userguide/kai-scheduler/how-to-use-kai-scheduler",
  };
  const names = { hami: "HAMi", dra: "HAMi-DRA", volcano: "Volcano vGPU", kai: "KAI" };
  const limits = (gpuField, memoryField) =>
    ["resources:", "  limits:", "    " + gpuField, "    " + memoryField].join("\n");
  const hamiCapacity = limits("nvidia.com/gpu: 1", "nvidia.com/gpumem: 3000");
  const hamiPercentage = limits("nvidia.com/gpu: 1", "nvidia.com/gpumem-percentage: 50");
  const kaiPod = (annotation) =>
    [
      "metadata:",
      "  annotations:",
      "    " + annotation,
      "spec:",
      "  schedulerName: kai-scheduler",
    ].join("\n");
  const devicePlugin = "Device Plugin 模式";
  const draCompatible = "Device Plugin 兼容模式";
  const data = {
    capacity: {
      hami: {
        example: "3,000 MiB",
        code: hamiCapacity,
        mode: devicePlugin,
        notes: [
          "在 `nvidia.com/gpumem` 中填写每张 GPU 上要申请的显存量。",
          "不要加任何单位后缀。",
          "此示例采用默认配置（`memoryFactor: 1`）。",
        ],
      },
      dra: {
        example: "3,000 MiB",
        code: hamiCapacity,
        mode: draCompatible,
        notes: [
          "在 `nvidia.com/gpumem` 中填写每张 GPU 上要申请的显存量。",
          "Webhook 会为该请求生成 `ResourceClaim`。",
          "不要加任何单位后缀。",
        ],
        link: links.dra,
        linkLabel: "查看 DRA 兼容模式",
      },
      volcano: {
        example: "3,000 MiB",
        code: limits("volcano.sh/vgpu-number: 1", "volcano.sh/vgpu-memory: 3000"),
        notes: [
          "在 `volcano.sh/vgpu-memory` 中填写每张 vGPU 上要申请的显存量。",
          "不要加任何单位后缀。",
        ],
        link: links.volcano,
        linkLabel: "查看 Volcano 作业示例",
      },
      kai: {
        example: "3,000 MiB",
        code: kaiPod('gpu-memory: "3000"'),
        notes: [
          "在 `gpu-memory` 中填写要申请的显存量。",
          "KAI 会将容量换算为比例，实际显存限额可能略有差异。",
          "不要加任何单位后缀。",
        ],
        link: links.kai + "#memory-value-precision",
        linkLabel: "查看 KAI 显存精度说明",
      },
    },
    percentage: {
      hami: {
        example: "50%",
        code: hamiPercentage,
        mode: devicePlugin,
        notes: [
          "在 `nvidia.com/gpumem-percentage` 中填写要申请的显存比例，用整数百分数表示。",
          "示例中填写 `50` 表示申请整张 GPU 显存的 `50%`。",
          "省略 `%` 后缀。",
        ],
      },
      dra: {
        example: "50%",
        code: hamiPercentage,
        mode: draCompatible,
        notes: [
          "在 `nvidia.com/gpumem-percentage` 中填写要申请的显存比例，用整数百分数表示。",
          "示例中填写 `50` 表示申请整张 GPU 显存的 `50%`。",
          "省略 `%` 后缀。",
        ],
        link: links.dra,
        linkLabel: "查看 DRA 兼容模式",
      },
      volcano: {
        title: "Volcano vGPU 不支持按比例申请",
        switchToCapacity: "volcano",
      },
      kai: {
        example: "50%",
        code: kaiPod('gpu-fraction: "0.5"'),
        notes: [
          "在 `gpu-fraction` 中填写要申请的显存比例，用 `>0` 且 `<1` 的小数。",
          "示例中填写 `0.5` 表示申请整张 GPU 显存的 `50%`。",
          "省略 `%` 后缀。",
        ],
        link: links.kai,
        linkLabel: "查看 KAI 配置",
      },
    },
  };

  function el(tag, text, className) {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (className) item.className = className;
    return item;
  }
  function ruleParagraph(text, className) {
    const paragraph = el("p", "", className);
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/);
    for (const part of parts) {
      if (part.startsWith("`")) {
        const token = part.slice(1, -1);
        paragraph.append(el("code", token, token === "%" ? "symbol" : ""));
      } else if (part.startsWith("**")) {
        paragraph.append(el("strong", part.slice(2, -2)));
      } else if (part) {
        paragraph.append(document.createTextNode(part));
      }
    }
    return paragraph;
  }
  function guide(item) {
    const anchor = el("a", t(item.linkLabel) + " ↗");
    anchor.href = item.link;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    return anchor;
  }
  const methods = {};
  root.querySelectorAll("[data-mode]").forEach((section) => {
    const mode = section.dataset.mode;
    const tabList = section.querySelector('[role="tablist"]');
    const panelContainer = section.querySelector("[data-panels]");
    const entries = Object.entries(data[mode]).map(([scheme, item]) => {
      const id = mode + "-" + scheme;
      const button = el("button");
      const supported = Boolean(item.example);
      const icon = el(
        "span",
        "",
        supported ? "tab-support-icon" : "tab-support-icon tab-support-icon--unsupported",
      );
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = supported
        ? '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="currentColor"/><path d="m3.4 6.2 1.7 1.7 3.5-3.6" fill="none" stroke="var(--surface)" stroke-width="1.5"/></svg>'
        : '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="5.25"/><path d="M3 6h6"/></svg>';
      const caption = el("span", "", "tab-caption");
      const captionText = el("span", names[scheme], "tab-caption-text");
      caption.append(icon, captionText);
      button.append(caption);
      button.setAttribute("aria-label", names[scheme] + t(supported ? "，支持" : "，不支持"));
      button.type = "button";
      button.id = id + "-tab";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", id + "-panel");

      const panel = el("div");
      panel.id = id + "-panel";
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", button.id);
      panel.tabIndex = 0;
      if (item.example) {
        const heading = el("p", t("例如，申请 "), "example");
        heading.append(el("strong", item.example));
        const codeBlock = el("pre");
        const code = el("code");
        const value = item.code.match(
          /(?:nvidia\.com\/gpumem(?:-percentage)?|volcano\.sh\/vgpu-memory|gpu-memory|gpu-fraction): "?(\d+(?:\.\d+)?)/,
        );
        if (value) {
          const start = value.index + value[0].length - value[1].length;
          code.append(
            item.code.slice(0, start),
            el("span", value[1], "example-value"),
            item.code.slice(start + value[1].length),
          );
        } else {
          code.textContent = item.code;
        }
        codeBlock.append(code);
        const exampleHeader = el("div", "", "example-header");
        exampleHeader.append(heading);
        if (item.mode) exampleHeader.append(el("span", t(item.mode), "mode"));
        panel.append(exampleHeader, codeBlock);
      } else {
        panel.className = "message-panel";
        panel.append(el("p", t(item.title), "unavailable"));
        if (item.switchToCapacity) {
          const jump = el("button", t("查看 ") + names[scheme] + t(" 容量配置 →"), "switch");
          jump.type = "button";
          jump.addEventListener("click", () => methods.capacity(item.switchToCapacity, true, true));
          const actions = el("div", "", "message-actions");
          actions.append(jump);
          panel.append(actions);
          const exampleLink = el("div", "", "message-actions");
          exampleLink.append(guide(data.capacity[item.switchToCapacity]));
          panel.append(exampleLink);
        }
      }

      const rules = item.notes?.length ? el("div") : null;
      if (rules) {
        rules.id = id + "-rules";
        panel.setAttribute("aria-describedby", rules.id);
        const list = el("ul", "", "rule-list");
        for (const text of item.notes) {
          const listItem = el("li");
          listItem.append(ruleParagraph(t(text)));
          list.append(listItem);
        }
        rules.append(el("strong", t("填写规则")), list);
        if (item.link) rules.append(guide(item));
        const note = el("div", "", "note");
        note.append(rules);
        panel.append(note);
      }
      tabList.append(button);
      panelContainer.append(panel);
      return { scheme, button, panel, captionText };
    });

    function alignTabCaptions() {
      const range = document.createRange();
      for (const { captionText } of entries) captionText.style.maxWidth = "";
      // Fit each text column to its longest rendered line.
      const widths = entries.map(({ captionText }) => {
        range.selectNodeContents(captionText);
        const lines = Array.from(range.getClientRects());
        return lines.length > 1
          ? Math.ceil(Math.max(...lines.map((line) => line.width))) + "px"
          : "";
      });
      entries.forEach(({ captionText }, index) => {
        captionText.style.maxWidth = widths[index];
      });
    }
    const captionObserver = new ResizeObserver(alignTabCaptions);
    captionObserver.observe(tabList);
    observers.push(captionObserver);
    document.fonts.ready.then(() => {
      if (root.isConnected && !signal.aborted) alignTabCaptions();
    });

    function activate(scheme, focus = false, scroll = false) {
      for (const entry of entries) {
        const selected = entry.scheme === scheme;
        entry.button.setAttribute("aria-selected", String(selected));
        entry.button.tabIndex = selected ? 0 : -1;
        entry.panel.hidden = !selected;
        if (selected && focus) entry.button.focus({ preventScroll: true });
      }
      alignTabCaptions();
      if (scroll) section.scrollIntoView({ block: "nearest", behavior: "auto" });
    }
    methods[mode] = activate;
    entries.forEach((entry, index) => {
      entry.button.addEventListener("click", () => activate(entry.scheme));
      entry.button.addEventListener("keydown", (event) => {
        let target;
        if (event.key === "Home") target = 0;
        else if (event.key === "End") target = entries.length - 1;
        else if (event.key === "ArrowRight") target = (index + 1) % entries.length;
        else if (event.key === "ArrowLeft") target = (index - 1 + entries.length) % entries.length;
        else return;
        event.preventDefault();
        activate(entries[target].scheme, true);
      });
    });
    activate("hami");
  });
  return () => observers.forEach((observer) => observer.disconnect());
}
