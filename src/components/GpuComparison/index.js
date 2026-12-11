import React, { useEffect, useRef } from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import * as memory from "./memory";
import * as core from "./core";
import "./styles.css";

const pages = { memory, core };

export default function GpuComparison({ page }) {
  const container = useRef(null);
  const { i18n } = useDocusaurusContext();
  const locale = i18n.currentLocale;
  const { markup, englishMarkup, initialize } = pages[page];

  useEffect(() => {
    const root = container.current;
    const events = new AbortController();
    const disconnect = initialize(root, events.signal, locale);
    return () => {
      events.abort();
      disconnect();
      // The memory demo creates its tabs and panels on mount.
      if (page === "memory") {
        root.querySelectorAll('[role="tablist"], [data-panels]').forEach((node) => {
          node.replaceChildren();
        });
      }
    };
  }, [initialize, page, locale]);

  return (
    <div
      key={page + locale}
      ref={container}
      className="plan-b-preview"
      dangerouslySetInnerHTML={{ __html: locale === "en" ? englishMarkup : markup }}
    />
  );
}
