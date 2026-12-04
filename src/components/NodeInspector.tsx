import { Trash2 } from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { findCatalogItem } from "./nodes/catalog";
import { ActionDiamond, AiTile, PageThumb, SocialBadge, SourceBadge } from "./nodes/ItemVisual";

export function NodeInspector() {
  const selectedNodeId = useFunnelStore((s) => s.selectedNodeId);
  const selectedEdgeId = useFunnelStore((s) => s.selectedEdgeId);
  const board = useFunnelStore((s) => s.currentBoard());
  const updateNodeData = useFunnelStore((s) => s.updateNodeData);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);

  const node = board.nodes.find((n) => n.id === selectedNodeId);
  const edge = board.edges.find((e) => e.id === selectedEdgeId);

  if (edge) {
    return (
      <aside className="inspector">
        <p className="inspector__empty">Conexão selecionada — Delete/Backspace também remove.</p>
        <button
          type="button"
          className="inspector__delete"
          onClick={() => onEdgesChange([{ type: "remove", id: edge.id }])}
        >
          <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
          Remover conexão
        </button>
      </aside>
    );
  }

  if (!node) {
    return (
      <aside className="inspector">
        <p className="inspector__empty">
          Selecione uma etapa no canvas pra editar nome, link e observações — o que vai
          aparecer aqui é o que você mostra pro cliente.
        </p>
      </aside>
    );
  }

  const item = findCatalogItem(node.data.category, node.data.itemId);

  return (
    <aside className="inspector">
      <div className="inspector__field">
        <label>Etapa</label>
        <div className="inspector__kind">
          {item?.category === "source" && <SourceBadge item={item} size={22} />}
          {item?.category === "page" && <PageThumb item={item} scale={0.22} />}
          {item?.category === "action" && <ActionDiamond item={item} size={22} />}
          {item?.category === "ai" && <AiTile item={item} size={22} />}
          {item?.category === "social" && <SocialBadge item={item} size={22} />}
          <div>
            <div style={{ color: "var(--text)", fontSize: 13 }}>
              {item?.label ?? "Desconhecido"}
            </div>
            {item && (
              <div style={{ color: "var(--text-faint)", fontSize: 11 }}>{item.group}</div>
            )}
          </div>
        </div>
      </div>

      <div className="inspector__field">
        <label htmlFor="node-label">Nome</label>
        <input
          id="node-label"
          value={node.data.label}
          onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
        />
      </div>

      <div className="inspector__field">
        <label htmlFor="node-url">Link (opcional)</label>
        <input
          id="node-url"
          placeholder="https://..."
          value={node.data.url}
          onChange={(e) => updateNodeData(node.id, { url: e.target.value })}
        />
      </div>

      <div className="inspector__field">
        <label htmlFor="node-notes">Observações</label>
        <textarea
          id="node-notes"
          rows={5}
          placeholder="O que acontece nessa etapa, oferta, gatilho..."
          value={node.data.notes}
          onChange={(e) => updateNodeData(node.id, { notes: e.target.value })}
        />
      </div>

      <button
        type="button"
        className="inspector__delete"
        onClick={() => onNodesChange([{ type: "remove", id: node.id }])}
      >
        <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
        Remover etapa
      </button>
    </aside>
  );
}
