import PERTGraph from '../PERTGraph';
import type { PertEvent, PertArc } from '@/lib/types';

// todo: remove mock functionality
const mockEvents: PertEvent[] = [
  { id: 1, earliestTime: 0, latestTime: 0, isCritical: true },
  { id: 2, earliestTime: 3, latestTime: 3, isCritical: true },
  { id: 3, earliestTime: 8, latestTime: 8, isCritical: true },
  { id: 4, earliestTime: 16, latestTime: 16, isCritical: true },
  { id: 5, earliestTime: 20, latestTime: 20, isCritical: true },
];

const mockArcs: PertArc[] = [
  { from: 1, to: 2, taskId: 'T1', taskName: 'Étude', duration: 3, isFictive: false, isCritical: true },
  { from: 2, to: 3, taskId: 'T2', taskName: 'Conception', duration: 5, isFictive: false, isCritical: true },
  { from: 3, to: 4, taskId: 'T3', taskName: 'Dev', duration: 8, isFictive: false, isCritical: true },
  { from: 4, to: 5, taskId: 'T4', taskName: 'Tests', duration: 4, isFictive: false, isCritical: true },
];

export default function PERTGraphExample() {
  return (
    <div className="h-[500px] bg-background border rounded-md">
      <PERTGraph events={mockEvents} arcs={mockArcs} />
    </div>
  );
}
