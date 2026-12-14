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
