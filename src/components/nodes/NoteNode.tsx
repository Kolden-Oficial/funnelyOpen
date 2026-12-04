import type { NodeProps } from "@xyflow/react";
import type { NoteNode as NoteNodeType } from "../../types/funnel";

/** Nota: texto solto no canvas. Edita pelo painel da direita. */
export function NoteNode({ data, selected }: NodeProps<NoteNodeType>) {
  const empty = !data.text.trim();
  return (
    <div className={`note-node${selected ? " selected" : ""}${empty ? " note-node--empty" : ""}`}>
      {empty ? "Nota vazia" : data.text}
    </div>
  );
}
