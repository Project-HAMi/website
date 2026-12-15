import React, { useEffect, useRef, useState } from "react";
import { translate } from "@docusaurus/Translate";
import Button from "@theme/CodeBlock/Buttons/Button";
import IconCopy from "@theme/Icon/Copy";
import IconSuccess from "@theme/Icon/Success";
import IconWordWrap from "@theme/Icon/WordWrap";

export default function YamlExample({ highlight, children }) {
  // MDX fenced code is passed as a pre element containing one code element.
  const fence = React.Children.only(children);
  const code = React.Children.only(fence.props.children).props.children.replace(/\n$/, "");
  const field =
    /(?:nvidia\.com\/gpu(?:mem(?:-percentage)?|cores)|volcano\.sh\/vgpu-(?:memory|cores)|gpu-memory|gpu-fraction): "?(\d+(?:\.\d+)?)/;
  const match = code.match(field);
  const start =
    match && match[1] === highlight ? match.index + match[0].length - highlight.length : -1;
  const pre = useRef(null);
  const measure = useRef(null);
  const timer = useRef(null);
  const [wrap, setWrap] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const block = pre.current;
    const width = measure.current;
    width.textContent = code;
    const update = () => {
      const style = getComputedStyle(block);
      const available =
        block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setOverflow(width.getBoundingClientRect().width > available + 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(block);
    observer.observe(width);
    update();
    return () => {
      observer.disconnect();
      clearTimeout(timer.current);
    };
  }, [code]);

  async function copy() {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(code);
      else {
        const { default: fallback } = await import("copy-text-to-clipboard");
        if (!fallback(code)) return;
      }
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1000);
    } catch {
      setCopied(false);
    }
  }

  const wrapLabel = translate({
    id: "theme.CodeBlock.wordWrapToggle",
    message: "Toggle word wrap",
  });
  const copyLabel = translate({
    id: "theme.CodeBlock.copyButtonAriaLabel",
    message: "Copy code to clipboard",
  });
  const copiedLabel = translate({ id: "theme.CodeBlock.copied", message: "Copied" });

  return (
    <div className="comparison-yaml">
      <pre ref={pre} className={wrap ? "comparison-yaml-wrapped" : undefined} tabIndex={0}>
        <code>
          {start < 0 ? (
            code
          ) : (
            <>
              {code.slice(0, start)}
              <span className="example-value">{highlight}</span>
              {code.slice(start + highlight.length)}
            </>
          )}
        </code>
      </pre>
      <span ref={measure} className="comparison-yaml-measure" aria-hidden="true" />
      <div className="comparison-yaml-actions">
        {(overflow || wrap) && (
          <Button
            aria-label={wrapLabel}
            title={wrapLabel}
            aria-pressed={wrap}
            onClick={() => setWrap(!wrap)}
          >
            <IconWordWrap aria-hidden="true" />
          </Button>
        )}
        <Button
          aria-label={copied ? copiedLabel : copyLabel}
          title={copied ? copiedLabel : copyLabel}
          className={copied ? "comparison-yaml-copied" : undefined}
          onClick={copy}
        >
          {copied ? <IconSuccess aria-hidden="true" /> : <IconCopy aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
