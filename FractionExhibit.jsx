import React, { useState } from "react";

export function FractionExhibit() {
  const [apart, setApart] = useState(false);
  return <button type="button" className="fraction-exhibit" aria-pressed={apart}
    aria-label="Explore one quarter" onClick={() => setApart(!apart)}>
    <svg viewBox="-61 -61 122 122" aria-hidden="true">
      <circle r="50" fill="none" stroke="currentColor" strokeDasharray="1 5"/>
      {[0,90,180,270].map((angle,i) => <g key={angle} transform={'rotate('+angle+')'}>
        <path className={i === 0 ? "moving-quarter" : undefined}
          d="M2 -2 L2 -43 A43 43 0 0 1 43 -2 Z"
          fill={['#d85724','#91c6df','#387693','#24516b'][i]}/>
      </g>)}
    </svg>
    <span aria-live="polite">{apart ? "¼ — one of four equal parts." : "Tap a quarter to explore."}</span>
  </button>;
}
