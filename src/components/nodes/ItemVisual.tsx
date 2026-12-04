import type { ReactNode } from "react";
import type { ActionItem, AiItem, PageItem, SourceItem } from "./catalog";

/** Item de IA/automação/dados: quadrado arredondado com a cor da marca. */
export function AiTile({ item, size = 26 }: { item: AiItem; size?: number }) {
  const Icon = item.icon;
  // Marca preta (`mono`) usa a cor do texto do tema, senão some no modo escuro.
  const glyphColor = item.mono ? "currentColor" : item.color;
  const tint = item.mono ? "var(--text)" : item.color;
  return (
    <span
      className="ai-tile"
      style={{
        width: size,
        height: size,
        background: `color-mix(in srgb, ${tint} 16%, transparent)`,
        borderColor: `color-mix(in srgb, ${tint} 38%, transparent)`,
      }}
    >
      <Icon size={Math.round(size * 0.56)} color={glyphColor} strokeWidth={2.25} />
    </span>
  );
}

export function SourceBadge({ item, size = 26 }: { item: SourceItem; size?: number }) {
  const glyphSize = Math.round(size * 0.55);

  let glyph: ReactNode;
  if (item.image) {
    glyph = <img src={item.image} alt="" width={size} height={size} />;
  } else if (item.icon) {
    const Icon = item.icon;
    glyph = <Icon size={glyphSize} color={item.color} strokeWidth={2.25} />;
  }

  // Logo própria já vem com o círculo/cor embutidos — sem anel translúcido por cima.
  if (item.image) {
    return (
      <span className="source-badge" style={{ width: size, height: size }}>
        {glyph}
      </span>
    );
  }

  return (
    <span className="source-badge" style={{ width: size, height: size }}>
      <span
        className="source-badge__ring"
        style={{ background: `color-mix(in srgb, ${item.color} 22%, transparent)` }}
      >
        {glyph}
      </span>
      {item.paid && <span className="step-node__paid-badge step-node__paid-badge--sm">$</span>}
    </span>
  );
}

const THUMB_W = 168;
const THUMB_H = 112;

export function PageThumb({ item, scale = 1 }: { item: PageItem; scale?: number }) {
  const Icon = item.bodyIcon;
  const body = (
    <div className="page-thumb" style={{ width: THUMB_W, height: THUMB_H }}>
      <div className="page-thumb__bar">
        <span className="page-thumb__dot" style={{ background: "#f04f4f" }} />
        <span className="page-thumb__dot" style={{ background: "#f0ad4f" }} />
        <span className="page-thumb__dot" style={{ background: "#4fbf5f" }} />
      </div>
      <div className="page-thumb__body">
        <Icon size={item.lines > 0 ? 20 : 26} color="#94a3b8" strokeWidth={1.75} />
        {item.lines > 0 && (
          <div className="page-thumb__lines">
            {Array.from({ length: item.lines }).map((_, i) => (
              <span key={i} style={{ width: i === item.lines - 1 ? "60%" : "90%" }} />
            ))}
          </div>
        )}
      </div>
      {item.cta && <div className="page-thumb__cta">{item.cta}</div>}
    </div>
  );

  if (scale === 1) return body;

  return (
    <div style={{ width: THUMB_W * scale, height: THUMB_H * scale, overflow: "hidden" }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>{body}</div>
    </div>
  );
}

export function ActionDiamond({ item, size = 34 }: { item: ActionItem; size?: number }) {
  const Icon = item.icon;
  return (
    <span
      className="action-diamond"
      style={{ width: size, height: size, background: item.color }}
    >
      <span className="action-diamond__icon">
        <Icon size={Math.round(size * 0.46)} color="#fff" strokeWidth={2.25} />
      </span>
    </span>
  );
}
