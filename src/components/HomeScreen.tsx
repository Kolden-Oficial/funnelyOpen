import { useRef, type ChangeEvent } from "react";
import {
  Copy,
  FolderCheck,
  FolderCog,
  FolderSync,
  Monitor,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { readJsonFile } from "../lib/export";
import { isStep } from "../types/funnel";
import type { useFolderSync } from "../hooks/useFolderSync";
import type { useCloudSync } from "../hooks/useCloudSync";
import { CloudStatusButton } from "./CloudStatusButton";
import type { ThemeChoice, useTheme } from "../hooks/useTheme";

const THEME_OPTIONS: { choice: ThemeChoice; icon: typeof Sun; title: string }[] = [
  { choice: "light", icon: Sun, title: "Tema claro" },
  { choice: "system", icon: Monitor, title: "Seguir o sistema" },
  { choice: "dark", icon: Moon, title: "Tema escuro" },
];

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "agora mesmo";
  if (min < 60) return `há ${min} min`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `há ${days}d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}

export function HomeScreen({
  onOpen,
  folderSync,
  cloud,
  theme,
}: {
  onOpen: (boardId: string) => void;
  folderSync: ReturnType<typeof useFolderSync>;
  cloud: ReturnType<typeof useCloudSync>;
  theme: ReturnType<typeof useTheme>;
}) {
  const boards = useFunnelStore((s) => s.boards);
  const { createBoard, duplicateBoard, deleteBoard, importBoard } = useFunnelStore.getState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sorted = [...boards].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      importBoard(await readJsonFile(file));
      onOpen(useFunnelStore.getState().currentBoardId);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha ao importar.");
    }
  }

  return (
    <div className="home">
      <header className="home__header">
        <span className="toolbar__brand">Funnely</span>
        <span className="toolbar__spacer" />

        <CloudStatusButton cloud={cloud} />

        {folderSync.status !== "unsupported" && folderSync.isDesktop && (
          <span className="toolbar__btn" title={`Sincronizado com ${folderSync.folderName}`}>
            <FolderCheck size={14} />
            Agente conectado
          </span>
        )}
        {folderSync.status !== "unsupported" && !folderSync.isDesktop && (
          <button
            type="button"
            className="toolbar__btn"
            title={
              folderSync.status === "connected"
                ? `Sincronizado com "${folderSync.folderName}". Clique pra desconectar.`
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

        <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImport} />
        <button type="button" className="toolbar__btn" onClick={() => fileInputRef.current?.click()}>
          <Upload size={14} /> Importar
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

      <div className="home__body">
        <div className="home__grid">
          <button
            type="button"
            className="home__card home__card--new"
            onClick={() => {
              createBoard("Funil sem título");
              onOpen(useFunnelStore.getState().currentBoardId);
            }}
          >
            <Plus size={22} />
            Novo funil
          </button>

          {sorted.map((b) => (
            <div
              key={b.id}
              className="home__card"
              role="button"
              tabIndex={0}
              onClick={() => onOpen(b.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpen(b.id);
                }
              }}
            >
              <div className="home__card-actions">
                <button
                  type="button"
                  title="Duplicar"
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateBoard(b.id);
                  }}
                >
                  <Copy size={13} />
                </button>
                <button
                  type="button"
                  title="Excluir"
                  disabled={boards.length <= 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Excluir "${b.name}"? Não dá pra desfazer.`)) deleteBoard(b.id);
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="home__card-name">{b.name}</div>
              <div className="home__card-meta">
                {b.nodes.filter(isStep).length}{" "}
                {b.nodes.filter(isStep).length === 1 ? "etapa" : "etapas"} · atualizado{" "}
                {relativeTime(b.updatedAt)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
