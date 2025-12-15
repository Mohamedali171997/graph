import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MPMGraph from "./MPMGraph";
import PERTGraph from "./PERTGraph";
import ResultsTable from "./ResultsTable";
import type { TaskResult, PertEvent, PertArc, GraphView } from "@/lib/types";

interface GraphTabsProps {
  results: TaskResult[];
  events: PertEvent[];
  arcs: PertArc[];
  activeView: GraphView;
  onViewChange: (view: GraphView) => void;
}

export default function GraphTabs({
  results,
  events,
  arcs,
  activeView,
  onViewChange,
}: GraphTabsProps) {
  return (
    <Tabs
      value={activeView}
      onValueChange={(v) => onViewChange(v as GraphView)}
      className="flex flex-col h-full"
    >
      <div className="border-b px-4">
        <TabsList className="h-12">
          <TabsTrigger
            value="mpm"
            className="data-[state=active]:bg-background"
            data-testid="tab-mpm"
          >
            Graphe MPM
          </TabsTrigger>
          <TabsTrigger
            value="pert"
            className="data-[state=active]:bg-background"
            data-testid="tab-pert"
          >
            Graphe PERT
          </TabsTrigger>
        </TabsList>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <TabsContent value="mpm" className="flex-1 m-0 data-[state=active]:flex flex-col">
          <div className="flex-1 min-h-[400px]">
            <MPMGraph results={results} />
          </div>
          <div className="border-t p-4 max-h-[300px] overflow-auto">
            <ResultsTable results={results} />
          </div>
        </TabsContent>

        <TabsContent value="pert" className="flex-1 m-0 data-[state=active]:flex flex-col">
          <div className="flex-1 min-h-[400px]">
            <PERTGraph events={events} arcs={arcs} />
          </div>
          <div className="border-t p-4 max-h-[300px] overflow-auto">
            <ResultsTable results={results} />
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}
