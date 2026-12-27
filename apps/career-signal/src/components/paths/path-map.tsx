"use client";
import { useMemo } from "react";
import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react";
import { SKILLS, type SkillId } from "@/lib/domain/taxonomy";
import type { PathMap as Data } from "@/lib/engine/explore";
import { cn } from "@/lib/cn";
import { strokeOf, type Line } from "../evidence";

export type Selection = { type: "origin" | "skill" | "role"; id: string } | null;
type N = Node<{ label: string; kind: "origin" | "skill" | "role"; note?: string; dim: boolean; on: boolean }>;

function MapNode({ data }: NodeProps<N>) {
  return (
    <div className={cn("flex items-center rounded-[9px] border px-3 text-sm leading-tight transition-opacity", data.kind === "origin" && "h-14 w-[176px] border-ink bg-ink font-semibold text-white", data.kind === "skill" && "h-10 w-[172px] border-line-strong/60 bg-surface", data.kind === "role" && "h-14 w-[206px] border-line-strong/60 bg-surface font-semibold", data.on && "border-accent ring-2 ring-accent", data.dim && "opacity-25")}>
      {data.kind !== "origin" && <Handle type="target" position={Position.Left} className="!size-1 !min-w-0 !border-0 !bg-transparent" isConnectable={false} />}
      <span className="line-clamp-2">{data.label}{data.note && <span className="block text-xs font-normal text-mute">{data.note}</span>}</span>
      {data.kind !== "role" && <Handle type="source" position={Position.Right} className="!size-1 !min-w-0 !border-0 !bg-transparent" isConnectable={false} />}
    </div>
  );
}
const nodeTypes = { map: MapNode };
const X = { origin: 0, skill: 300, role: 600 };

export function PathMap({ data, selection, onSelect }: { data: Data; selection: Selection; onSelect: (s: Selection) => void }) {
  const { nodes, edges, height } = useMemo(() => {
    const links: { id: string; from: string; to: string; line: Line; skill: SkillId }[] = [];
    data.origins.forEach((o) => o.skills.forEach((s) => { if (data.skills.includes(s.id)) links.push({ id: `${o.id}-${s.id}`, from: `origin:${o.id}`, to: `skill:${s.id}`, line: s.level === "demonstrated" ? "solid" : "dashed", skill: s.id }); }));
    data.roles.forEach((r) => r.has.filter((s) => data.skills.includes(s)).forEach((s) => links.push({ id: `${s}-${r.role.id}`, from: `skill:${s}`, to: `role:${r.role.id}`, line: data.evidence[s].level === "demonstrated" ? "solid" : "dashed", skill: s })));

    // Selecting a node keeps the whole route through it lit.
    let lit: Set<string> | null = null;
    if (selection) {
      const key = `${selection.type}:${selection.id}`;
      const skills = selection.type === "skill" ? [selection.id] : links.filter((l) => l.from === key || l.to === key).map((l) => l.skill);
      lit = new Set([key]);
      for (const l of links) if (skills.includes(l.skill) && (selection.type === "skill" || l.from === key || l.to === key || (selection.type === "role" ? l.from.startsWith("origin") : l.to.startsWith("role")))) { lit.add(l.from); lit.add(l.to); lit.add(l.id); }
    }
    const H = Math.max(data.skills.length * 54, data.roles.length * 72, data.origins.length * 72, 260);
    const y = (i: number, n: number, h: number) => ((i + 0.5) * H) / n - h / 2;
    const make = (kind: "origin" | "skill" | "role", id: string, label: string, i: number, n: number, note?: string): N => ({
      id: `${kind}:${id}`, type: "map", width: { origin: 176, skill: 172, role: 206 }[kind], height: kind === "skill" ? 40 : 56, position: { x: X[kind], y: y(i, n, kind === "skill" ? 40 : 56) }, draggable: false, connectable: false, ariaLabel: `${{ origin: "Background", skill: "Skill", role: "Career" }[kind]}, ${label}`,
      data: { label, kind, note, dim: !!lit && !lit.has(`${kind}:${id}`), on: selection?.type === kind && selection.id === id },
    });
    return {
      height: H,
      nodes: [...data.origins.map((o, i) => make("origin", o.id, o.label, i, data.origins.length)), ...data.skills.map((s, i) => make("skill", s, SKILLS[s].label, i, data.skills.length)), ...data.roles.map((r, i) => make("role", r.role.id, r.role.label, i, data.roles.length))],
      edges: links.map((l): Edge => ({ id: l.id, source: l.from, target: l.to, focusable: false, style: { ...strokeOf[l.line], strokeLinecap: "round", opacity: !lit ? 0.45 : lit.has(l.id) ? 1 : 0.07 } })),
    };
  }, [data, selection]);

  const pick = (id: string) => { const [type, ...rest] = id.split(":"); const next = { type: type as "origin", id: rest.join(":") }; onSelect(selection?.type === next.type && selection.id === next.id ? null : next); };
  return (
    <div className="card overflow-hidden" style={{ height: Math.min(700, height + 96) }} onKeyDown={(e) => { const id = (e.target as HTMLElement).closest?.(".react-flow__node")?.getAttribute("data-id"); if (id && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); pick(id); } }}>
      <ReactFlow key={`${data.origins.map((o) => o.id)}`} nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: { top: "20px", left: "20px", right: "20px", bottom: "56px" } }} minZoom={0.4} maxZoom={1.4} nodesConnectable={false} nodesDraggable={false} elementsSelectable={false} nodesFocusable preventScrolling={false} zoomOnScroll={false} onNodeClick={(_, n) => pick(n.id)} onPaneClick={() => onSelect(null)} aria-label="Map from your background to skills to careers">
        <Background color="var(--color-line)" gap={22} /><Controls showInteractive={false} orientation="horizontal" />
      </ReactFlow>
    </div>
  );
}
