export function initialize(root, signal) {
  const observers = [];
  const methods = {};
  root.querySelectorAll("[data-mode]").forEach((section) => {
    const mode = section.dataset.mode;
    const tabList = section.querySelector('[role="tablist"]');
    const entries = Array.from(tabList.querySelectorAll('[role="tab"]'), (button) => ({
      scheme: button.id.slice(mode.length + 1, -4),
      button,
      panel: section.querySelector("#" + button.getAttribute("aria-controls")),
      captionText: button.querySelector(".tab-caption-text"),
    }));
    section.querySelectorAll("[data-switch-to-capacity]").forEach((jump) => {
      jump.addEventListener(
        "click",
        () => methods.capacity(jump.dataset.switchToCapacity, true, true),
        { signal },
      );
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
      entry.button.addEventListener("click", () => activate(entry.scheme), { signal });
      entry.button.addEventListener(
        "keydown",
        (event) => {
          let target;
          if (event.key === "Home") target = 0;
          else if (event.key === "End") target = entries.length - 1;
          else if (event.key === "ArrowRight") target = (index + 1) % entries.length;
          else if (event.key === "ArrowLeft")
            target = (index - 1 + entries.length) % entries.length;
          else return;
          event.preventDefault();
          activate(entries[target].scheme, true);
        },
        { signal },
      );
    });
    activate("hami");
  });
  return () => observers.forEach((observer) => observer.disconnect());
}
