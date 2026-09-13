import { useRef, type ChangeEvent, type RefObject } from "react";
import {
  Copy,
  FileJson,
  FolderCheck,
  FolderCog,
  FolderSync,
  ImageDown,
  Monitor,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { downloadJson, downloadPng, readJsonFile } from "../lib/export";
import type { useFolderSync } from "../hooks/useFolderSync";
import type { ThemeChoice, useTheme } from "../hooks/useTheme";

const THEME_OPTIONS: { choice: ThemeChoice; icon: typeof Sun; title: string }[] = [
  { choice: "light", icon: Sun, title: "Tema claro" },
  { choice: "system", icon: Monitor, title: "Seguir o sistema" },
  { choice: "dark", icon: Moon, title: "Tema escuro" },
];

export function Toolbar({
  wrapperRef,
  folderSync,
  theme,
}: {
  wrapperRef: RefObject<HTMLDivElement | null>;
  folderSync: ReturnType<typeof useFolderSync>;
  theme: ReturnType<typeof useTheme>;
}) {
  const boards = useFunnelStore((s) => s.boards);
  const currentBoardId = useFunnelStore((s) => s.currentBoardId);
  const board = useFunnelStore((s) => s.currentBoard());
  const { createBoard, renameBoard, deleteBoard, duplicateBoard, selectBoard } =
    useFunnelStore.getState();
  const { exportBoard, importBoard } = useFunnelStore.getState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      importBoard(await readJsonFile(file));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha ao importar.");
    }
  }

  return (
    <header className="toolbar">
      <span className="toolbar__brand">Funnely</span>

      <input
        aria-label="Nome do funil"
        value={board.name}
        onChange={(e) => renameBoard(board.id, e.target.value)}
        style={{ width: 190, fontWeight: 500 }}
      />

      {boards.length > 1 && (
        <select
          aria-label="Trocar de funil"
          className="toolbar__boards"
          value={currentBoardId}
          onChange={(e) => selectBoard(e.target.value)}
        >
          {boards.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      )}

      <button
        type="button"
        className="toolbar__btn"
        title="Novo funil"
        onClick={() => createBoard("Funil sem título")}
      >
        <Plus size={14} /> Novo
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Duplicar funil atual"
        onClick={() => duplicateBoard(board.id)}
      >
        <Copy size={14} /> Duplicar
      </button>
      <button
        type="button"
        className="toolbar__btn toolbar__btn--danger"
        title="Excluir funil atual"
        disabled={boards.length <= 1}
        onClick={() => {
          if (confirm(`Excluir "${board.name}"? Não dá pra desfazer.`)) {
            deleteBoard(board.id);
          }
        }}
      >
        <Trash2 size={14} />
      </button>

      {folderSync.status !== "unsupported" && (
        <button
          type="button"
          className="toolbar__btn"
          title={
            folderSync.status === "connected"
              ? `Sincronizado com "${folderSync.folderName}" — agentes MCP podem criar/editar funil aqui. Clique pra desconectar.`
              : folderSync.status === "needs-permission"
                ? "Perdeu a permissão da pasta — clique pra reconectar."
                : "Conectar uma pasta em disco pra um agente (via MCP) criar/editar funil aqui."
          }
          onClick={() => {
            if (folderSync.status === "connected") {
              if (confirm(`Desconectar de "${folderSync.folderName}"?`)) void folderSync.disconnect();
            } else if (folderSync.status === "needs-permission") {
              void folderSync.reconnect();
            } else {
              void folderSync.connect();
            }
          }}
        >
          {folderSync.status === "connected" ? (
            <FolderCheck size={14} />
          ) : folderSync.status === "needs-permission" ? (
            <FolderCog size={14} />
          ) : (
            <FolderSync size={14} />
          )}
          {folderSync.status === "connected" ? folderSync.folderName : "Conectar agente"}
        </button>
      )}

      <span className="toolbar__spacer" />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        hidden
        onChange={handleImport}
      />
      <button
        type="button"
        className="toolbar__btn"
        title="Importar funil (.json)"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload size={14} /> Importar
      </button>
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
