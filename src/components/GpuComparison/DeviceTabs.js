import React from "react";

const schemes = [
  ["hami", "HAMi", "HAMi"],
  [
    "dra",
    "HAMi-DRA",
    <>
      <span>HAMi-</span>
      <wbr />
      <span>DRA</span>
    </>,
  ],
  [
    "volcano",
    "Volcano vGPU",
    <>
      <span>Volcano</span> <span>vGPU</span>
    </>,
  ],
  ["kai", "KAI", "KAI"],
];
const labels = {
  zh: { supported: "支持", partial: "有限支持", unsupported: "不支持" },
  en: { supported: "Supported", partial: "Limited support", unsupported: "Not supported" },
};

function SupportIcon({ status }) {
  const supported = status === "supported";
  const partial = status === "partial";
  return (
    <span
      className={supported ? "tab-support-icon" : `tab-support-icon tab-support-icon--${status}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 12 12">
        {supported ? (
          <>
            <circle cx="6" cy="6" r="6" fill="currentColor" />
            <path
              d="m3.4 6.2 1.7 1.7 3.5-3.6"
              fill="none"
              stroke="var(--surface)"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            {partial && <path d="M6 1a5 5 0 0 1 0 10z" fill="var(--warning)" />}
            <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path
              d={partial ? "M6 1v10" : "M3 6h6"}
              fill="none"
              stroke="currentColor"
              strokeWidth={partial ? 1 : 1.5}
            />
          </>
        )}
      </svg>
    </span>
  );
}

export default function DeviceTabs({ mode, label, lang, kaiStatus }) {
  return (
    <div role="tablist" aria-label={label}>
      {schemes.map(([key, name, caption]) => {
        const status = key === "kai" ? kaiStatus : "supported";
        const id = `${mode}-${key}`;
        const selected = key === "hami";
        return (
          <button
            key={key}
            type="button"
            id={id + "-tab"}
            role="tab"
            aria-controls={id + "-panel"}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            aria-label={name + ", " + labels[lang][status]}
          >
            <span className="tab-caption">
              <SupportIcon status={status} />
              <span className="tab-caption-text">{caption}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
