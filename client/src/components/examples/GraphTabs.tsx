import { useState } from 'react';
import GraphTabs from '../GraphTabs';
import type { TaskResult, PertEvent, PertArc, GraphView } from '@/lib/types';

// todo: remove mock functionality
const mockResults: TaskResult[] = [
  { id: 'T1', name: 'Étude', duration: 3, predecessors: [], es: 0, ef: 3, ls: 0, lf: 3, mt: 0, isCritical: true },
  { id: 'T2', name: 'Conception', duration: 5, predecessors: ['T1'], es: 3, ef: 8, ls: 3, lf: 8, mt: 0, isCritical: true },
  { id: 'T3', name: 'Dev', duration: 8, predecessors: ['T2'], es: 8, ef: 16, ls: 8, lf: 16, mt: 0, isCritical: true },
];

const mockEvents: PertEvent[] = [
  { id: 1, earliestTime: 0, latestTime: 0, isCritical: true },
  { id: 2, earliestTime: 3, latestTime: 3, isCritical: true },
  { id: 3, earliestTime: 8, latestTime: 8, isCritical: true },
  { id: 4, earliestTime: 16, latestTime: 16, isCritical: true },
];

const mockArcs: PertArc[] = [
  { from: 1, to: 2, taskId: 'T1', taskName: 'Étude', duration: 3, isFictive: false, isCritical: true },
  { from: 2, to: 3, taskId: 'T2', taskName: 'Conception', duration: 5, isFictive: false, isCritical: true },
  { from: 3, to: 4, taskId: 'T3', taskName: 'Dev', duration: 8, isFictive: false, isCritical: true },
];

export default function GraphTabsExample() {
  const [activeView, setActiveView] = useState<GraphView>('mpm');

  return (
    <div className="h-[700px] bg-background border rounded-md">
      <GraphTabs
        results={mockResults}
        events={mockEvents}
        arcs={mockArcs}
        activeView={activeView}
        onViewChange={setActiveView}
      />
    </div>
  );
}
