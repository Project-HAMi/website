import React, { useEffect, useRef } from "react";
import * as memory from "./memory";
import * as core from "./core";
import "./styles.css";

export { default as YamlExample } from "./YamlExample";

const pages = { memory, core };

export default function GpuComparison({ page, children }) {
  const container = useRef(null);
  const { initialize } = pages[page];

  useEffect(() => {
    const root = container.current;
    const events = new AbortController();
    const disconnect = initialize(root, events.signal);
    return () => {
      events.abort();
      disconnect();
    };
  }, [initialize]);

  return (
    <div ref={container} className="plan-b-preview">
      {children}
    </div>
  );
}
