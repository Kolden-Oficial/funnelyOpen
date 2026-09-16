import { type RefObject } from "react";
import {
  ArrowLeft,
  FileJson,
  ImageDown,
  Monitor,
  Moon,
  Redo2,
  Sun,
  Undo2,
} from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { downloadJson, downloadPng } from "../lib/export";
import type { ThemeChoice, useTheme } from "../hooks/useTheme";
import type { useUndoRedo } from "../hooks/useUndoRedo";

const THEME_OPTIONS: { choice: ThemeChoice; icon: typeof Sun; title: string }[] = [
  { choice: "light", icon: Sun, title: "Tema claro" },
  { choice: "system", icon: Monitor, title: "Seguir o sistema" },
  { choice: "dark", icon: Moon, title: "Tema escuro" },
];

export function Toolbar({
  wrapperRef,
  theme,
  undoRedo,
  onGoHome,
}: {
  wrapperRef: RefObject<HTMLDivElement | null>;
  theme: ReturnType<typeof useTheme>;
  undoRedo: ReturnType<typeof useUndoRedo>;
  onGoHome: () => void;
}) {
  const board = useFunnelStore((s) => s.currentBoard());
  const { renameBoard, exportBoard } = useFunnelStore.getState();

  return (
    <header className="toolbar">
      <button type="button" className="toolbar__brand toolbar__brand--link" onClick={onGoHome}>
        <ArrowLeft size={15} />
        Funnely
      </button>

      <input
        aria-label="Nome do funil"
        value={board.name}
        onChange={(e) => renameBoard(board.id, e.target.value)}
        style={{ width: 220, fontWeight: 500 }}
      />

      <button
        type="button"
        className="toolbar__btn"
        title="Desfazer (Cmd/Ctrl+Z)"
        disabled={!undoRedo.canUndo}
        onClick={undoRedo.undo}
      >
        <Undo2 size={14} />
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Refazer (Cmd/Ctrl+Shift+Z)"
        disabled={!undoRedo.canRedo}
        onClick={undoRedo.redo}
      >
        <Redo2 size={14} />
      </button>

      <span className="toolbar__spacer" />

      <button
        type="button"
        className="toolbar__btn"
        title="Exportar como JSON"
        onClick={() => downloadJson(exportBoard(board.id))}
      >
        <FileJson size={14} /> JSON
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Exportar como imagem PNG"
        onClick={() => {
          const el = wrapperRef.current;
          if (el) void downloadPng(el, board.name);
        }}
      >
        <ImageDown size={14} /> PNG
      </button>

      <div className="toolbar__theme" role="radiogroup" aria-label="Tema">
        {THEME_OPTIONS.map(({ choice, icon: Icon, title }) => (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={theme.choice === choice}
            className={`toolbar__theme-btn${theme.choice === choice ? " active" : ""}`}
            title={title}
            onClick={() => theme.setChoice(choice)}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </header>
  );
}
