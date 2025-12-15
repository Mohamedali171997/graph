import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import dagre from "dagre";
import type { TaskResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface MPMGraphProps {
  results: TaskResult[];
}

const NODE_WIDTH = 120;
const NODE_HEIGHT = 80;

export default function MPMGraph({ results }: MPMGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || results.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = new dagre.graphlib.Graph();
    g.setGraph({ rankdir: "LR", nodesep: 50, ranksep: 80 });
    g.setDefaultEdgeLabel(() => ({}));

    results.forEach((task) => {
      g.setNode(task.id, { width: NODE_WIDTH, height: NODE_HEIGHT, task });
    });

    results.forEach((task) => {
      task.predecessors.forEach((pred) => {
        g.setEdge(pred, task.id);
      });
    });

    dagre.layout(g);

    const container = svg.append("g").attr("class", "graph-container");

    const defs = svg.append("defs");
    
    defs.append("marker")
      .attr("id", "arrow")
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
      .attr("id", "arrow-critical")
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
      const edge = g.edge(e);
      const sourceNode = g.node(e.v) as unknown as { x: number; y: number; task: TaskResult };
      const targetNode = g.node(e.w) as unknown as { x: number; y: number; task: TaskResult };
      const sourceTask = sourceNode.task;
      const targetTask = targetNode.task;
      const isCritical = sourceTask.isCritical && targetTask.isCritical;

      const startX = sourceNode.x + NODE_WIDTH / 2;
      const startY = sourceNode.y;
      const endX = targetNode.x - NODE_WIDTH / 2 - 8;
      const endY = targetNode.y;

      container.append("path")
        .attr("d", `M${startX},${startY} C${startX + 40},${startY} ${endX - 40},${endY} ${endX},${endY}`)
        .attr("fill", "none")
        .attr("stroke", isCritical ? "hsl(var(--destructive))" : "hsl(var(--muted-foreground))")
        .attr("stroke-width", isCritical ? 3 : 1.5)
        .attr("marker-end", isCritical ? "url(#arrow-critical)" : "url(#arrow)");
    });

    g.nodes().forEach((nodeId) => {
      const node = g.node(nodeId) as unknown as { x: number; y: number; task: TaskResult };
      const task = node.task;

      const nodeGroup = container.append("g")
        .attr("transform", `translate(${node.x - NODE_WIDTH / 2}, ${node.y - NODE_HEIGHT / 2})`)
        .attr("class", "task-node")
        .style("cursor", "pointer");

      nodeGroup.append("rect")
        .attr("width", NODE_WIDTH)
        .attr("height", NODE_HEIGHT)
        .attr("rx", 8)
        .attr("fill", "hsl(var(--card))")
        .attr("stroke", task.isCritical ? "hsl(var(--destructive))" : "hsl(var(--border))")
        .attr("stroke-width", task.isCritical ? 3 : 1);

      nodeGroup.append("line")
        .attr("x1", 0)
        .attr("y1", NODE_HEIGHT / 2)
        .attr("x2", NODE_WIDTH)
        .attr("y2", NODE_HEIGHT / 2)
        .attr("stroke", "hsl(var(--border))")
        .attr("stroke-width", 1);

      nodeGroup.append("line")
        .attr("x1", NODE_WIDTH / 2)
        .attr("y1", 0)
        .attr("x2", NODE_WIDTH / 2)
        .attr("y2", NODE_HEIGHT / 2)
        .attr("stroke", "hsl(var(--border))")
        .attr("stroke-width", 1);

      nodeGroup.append("text")
        .attr("x", NODE_WIDTH / 4)
        .attr("y", NODE_HEIGHT / 4 + 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "11px")
        .attr("font-family", "var(--font-mono)")
        .attr("fill", "hsl(var(--muted-foreground))")
        .text(`ES:${task.es}`);

      nodeGroup.append("text")
        .attr("x", (NODE_WIDTH * 3) / 4)
        .attr("y", NODE_HEIGHT / 4 + 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "11px")
        .attr("font-family", "var(--font-mono)")
        .attr("fill", "hsl(var(--muted-foreground))")
        .text(`LS:${task.ls}`);

      nodeGroup.append("text")
        .attr("x", NODE_WIDTH / 2)
        .attr("y", (NODE_HEIGHT * 3) / 4 + 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", task.isCritical ? "600" : "500")
        .attr("fill", "hsl(var(--foreground))")
        .text(task.name.length > 12 ? task.name.substring(0, 12) + "..." : task.name);

      nodeGroup.append("text")
        .attr("x", NODE_WIDTH / 2)
        .attr("y", NODE_HEIGHT + 16)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-family", "var(--font-mono)")
        .attr("fill", "hsl(var(--muted-foreground))")
        .text(`d=${task.duration}`);
    });

    const graphBounds = g.graph();
    const padding = 60;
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

  }, [results]);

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
    if (!containerRef.current) return;
    setTransform({ x: 50, y: 50, k: 1 });
  };

  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Lancez un calcul MPM pour afficher le graphe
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
          data-testid="button-zoom-in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleZoom(-0.2)}
          data-testid="button-zoom-out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleReset}
          data-testid="button-reset-zoom"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ minHeight: "400px" }}
        data-testid="svg-mpm-graph"
      />
    </div>
  );
}
