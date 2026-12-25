"use client"

import { useMemo } from "react"
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  Position,
  Handle,
} from "@xyflow/react"
import dagre from "dagre"
import { Users } from "lucide-react"
import type { TeamMember } from "@/src/core/types/team/team"
import type { OrgChartNode } from "@/src/core/types/team/org-chart"

import "@xyflow/react/dist/style.css"

type NodeData = { title: string; subtitle: string; isLeader?: boolean }

function Card({ data }: { data: NodeData }) {
  return (
    <div className="relative">
      {!data.isLeader && <Handle type="target" position={Position.Top} className="!h-2 !w-2 !bg-muted-foreground" />}
      <div className={`flex w-[190px] flex-col items-center rounded-xl border bg-card p-3 text-center shadow-sm ${data.isLeader ? "border-2 border-primary" : "border-border"}`}>
        <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${data.isLeader ? "border-2 border-primary bg-primary/10" : "bg-primary/10"}`}>
          {data.isLeader ? <Users className="h-5 w-5 text-primary" /> : <span className="text-xs font-bold text-primary">{data.title.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}</span>}
        </div>
        <p className="w-full truncate text-sm font-semibold text-foreground">{data.title}</p>
        {data.subtitle && <p className="w-full truncate text-xs text-muted-foreground">{data.subtitle}</p>}
      </div>
      <Handle type="source" position={Position.Bottom} className="!h-2 !w-2 !bg-primary" />
    </div>
  )
}

const W = 190, H = 110

function layout(nodes: Node[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 60 })
  nodes.forEach((n) => g.setNode(n.id, { width: W, height: H }))
  edges.forEach((e) => g.setEdge(e.source, e.target))
  dagre.layout(g)
  return nodes.map((n) => {
    const p = g.node(n.id)
    return { ...n, position: { x: p.x - W / 2, y: p.y - H / 2 } }
  })
}

interface TeamOrgChartProps {
  members: TeamMember[]
  nodes: OrgChartNode[]
  leaderName?: string
}

/** Read-only org chart: render saved nodes (hierarchy) or fall back to a flat leader → members view. */
export function TeamOrgChart({ members, nodes, leaderName = "You (Leader)" }: TeamOrgChartProps) {
  const { rfNodes, rfEdges } = useMemo(() => {
    const leader: Node = { id: "leader", type: "card", data: { title: leaderName, subtitle: "Leader", isLeader: true }, position: { x: 0, y: 0 } }
    let items: Node[] = []
    let edges: Edge[] = []

    if (nodes.length > 0) {
      items = nodes.map((nd) => ({
        id: `n${nd.id}`,
        type: "card",
        data: { title: nd.label || nd.team_member?.name || "Role", subtitle: nd.role_title || nd.team_member?.title || "" },
        position: { x: 0, y: 0 },
      }))
      edges = nodes.map((nd) => ({ id: `e${nd.id}`, source: nd.parent_id ? `n${nd.parent_id}` : "leader", target: `n${nd.id}`, type: "smoothstep", animated: true, style: { stroke: "hsl(var(--primary))" } }))
    } else {
      const visible = members.filter((m) => m.status !== "archived")
      items = visible.map((m) => ({ id: `m${m.id}`, type: "card", data: { title: m.name, subtitle: m.title || "" }, position: { x: 0, y: 0 } }))
      edges = visible.map((m) => ({ id: `e-l-${m.id}`, source: "leader", target: `m${m.id}`, type: "smoothstep", animated: true, style: { stroke: "hsl(var(--primary))" } }))
    }

    const all = [leader, ...items]
    return { rfNodes: layout(all, edges), rfEdges: edges }
  }, [members, nodes, leaderName])

  const nodeTypes = useMemo(() => ({ card: Card }), [])
  const [n, , onNodesChange] = useNodesState(rfNodes)
  const [e, , onEdgesChange] = useEdgesState(rfEdges)

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-border bg-muted/5">
      <ReactFlow nodes={n} edges={e} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} nodeTypes={nodeTypes} fitView nodesDraggable={false} nodesConnectable={false} attributionPosition="bottom-right">
        <Controls showInteractive={false} />
        <Background gap={12} size={1} />
      </ReactFlow>
    </div>
  )
}
