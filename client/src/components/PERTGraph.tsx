import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import dagre from "dagre";
import type { PertEvent, PertArc } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface PERTGraphProps {
  events: PertEvent[];
  arcs: PertArc[];
}

const EVENT_RADIUS = 30;

export default function PERTGraph({ events, arcs }: PERTGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || events.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = new dagre.graphlib.Graph();
    g.setGraph({ rankdir: "LR", nodesep: 80, ranksep: 120 });
    g.setDefaultEdgeLabel(() => ({}));

    events.forEach((event) => {
      g.setNode(String(event.id), { width: EVENT_RADIUS * 2, height: EVENT_RADIUS * 2, event });
    });

    arcs.forEach((arc) => {
      g.setEdge(String(arc.from), String(arc.to), { arc });
    });

    dagre.layout(g);

    const container = svg.append("g").attr("class", "graph-container");

    const defs = svg.append("defs");
    
    defs.append("marker")
      .attr("id", "pert-arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 8)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "hsl(var(--muted-foreground))");

    defs.append("marker")
      .attr("id", "pert-arrow-critical")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 8)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "hsl(var(--destructive))");

    g.edges().forEach((e) => {
      const edgeData = g.edge(e);
      const arc = edgeData.arc as PertArc;
      const sourceNode = g.node(e.v);
      const targetNode = g.node(e.w);

      const startX = sourceNode.x + EVENT_RADIUS;
      const startY = sourceNode.y;
      const endX = targetNode.x - EVENT_RADIUS - 8;
      const endY = targetNode.y;

      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2 - 20;

      const path = container.append("path")
        .attr("d", `M${startX},${startY} Q${midX},${midY} ${endX},${endY}`)
        .attr("fill", "none")
        .attr("stroke", arc.isCritical ? "hsl(var(--destructive))" : "hsl(var(--muted-foreground))")
        .attr("stroke-width", arc.isCritical ? 3 : 1.5)
        .attr("marker-end", arc.isCritical ? "url(#pert-arrow-critical)" : "url(#pert-arrow)");

      if (arc.isFictive) {
        path.attr("stroke-dasharray", "5,5");
      }

      const labelX = midX;
      const labelY = midY - 8;

      container.append("rect")
        .attr("x", labelX - 20)
        .attr("y", labelY - 10)
        .attr("width", 40)
        .attr("height", 20)
        .attr("rx", 4)
        .attr("fill", "hsl(var(--background))")
        .attr("stroke", arc.isCritical ? "hsl(var(--destructive))" : "hsl(var(--border))")
        .attr("stroke-width", 1);

      container.append("text")
        .attr("x", labelX)
        .attr("y", labelY + 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "11px")
        .attr("font-family", "var(--font-mono)")
        .attr("font-weight", arc.isCritical ? "600" : "400")
        .attr("fill", arc.isCritical ? "hsl(var(--destructive))" : "hsl(var(--foreground))")
        .text(arc.isFictive ? "0" : String(arc.duration));
    });

    g.nodes().forEach((nodeId) => {
      const node = g.node(nodeId) as unknown as { x: number; y: number; event: PertEvent };
      const event = node.event;

      const nodeGroup = container.append("g")
        .attr("transform", `translate(${node.x}, ${node.y})`)
        .attr("class", "event-node")
        .style("cursor", "pointer");

      nodeGroup.append("circle")
        .attr("r", EVENT_RADIUS)
        .attr("fill", event.isCritical ? "hsl(var(--destructive))" : "hsl(var(--card))")
        .attr("stroke", event.isCritical ? "hsl(var(--destructive))" : "hsl(var(--border))")
        .attr("stroke-width", 2);

      nodeGroup.append("text")
        .attr("y", -6)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "600")
        .attr("fill", event.isCritical ? "hsl(var(--destructive-foreground))" : "hsl(var(--foreground))")
        .text(event.id);

      nodeGroup.append("text")
        .attr("y", 12)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-family", "var(--font-mono)")
        .attr("fill", event.isCritical ? "hsl(var(--destructive-foreground))" : "hsl(var(--muted-foreground))")
        .text(`${event.earliestTime}/${event.latestTime}`);
    });

    const graphBounds = g.graph();
    const padding = 80;
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    const graphWidth = (graphBounds.width || 400) + padding * 2;
    const graphHeight = (graphBounds.height || 300) + padding * 2;
    
    const scaleX = containerWidth / graphWidth;
    const scaleY = containerHeight / graphHeight;
    const scale = Math.min(scaleX, scaleY, 1);
    
    const offsetX = (containerWidth - graphWidth * scale) / 2 + padding * scale;
    const offsetY = (containerHeight - graphHeight * scale) / 2 + padding * scale;
    
    setTransform({ x: offsetX, y: offsetY, k: scale });
    container.attr("transform", `translate(${offsetX}, ${offsetY}) scale(${scale})`);

  }, [events, arcs]);

  useEffect(() => {
    if (!svgRef.current) return;
    
    const svg = d3.select(svgRef.current);
    const container = svg.select(".graph-container");
    
    if (!container.empty()) {
      container.attr("transform", `translate(${transform.x}, ${transform.y}) scale(${transform.k})`);
    }
  }, [transform]);

  const handleZoom = (delta: number) => {
    setTransform(prev => ({
      ...prev,
      k: Math.max(0.25, Math.min(2, prev.k + delta))
    }));
  };

  const handleReset = () => {
    setTransform({ x: 50, y: 50, k: 1 });
  };

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Lancez un calcul PERT pour afficher le graphe
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[400px]">
      <div className="absolute top-4 right-4 flex gap-1 z-10">
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleZoom(0.2)}
          data-testid="button-pert-zoom-in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleZoom(-0.2)}
          data-testid="button-pert-zoom-out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleReset}
          data-testid="button-pert-reset-zoom"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ minHeight: "400px" }}
        data-testid="svg-pert-graph"
      />
    </div>
  );
}
