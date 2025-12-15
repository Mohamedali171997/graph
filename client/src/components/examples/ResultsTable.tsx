import ResultsTable from '../ResultsTable';
import type { TaskResult } from '@/lib/types';

// todo: remove mock functionality
const mockResults: TaskResult[] = [
  { id: 'T1', name: 'Étude préliminaire', duration: 3, predecessors: [], es: 0, ef: 3, ls: 0, lf: 3, mt: 0, isCritical: true },
  { id: 'T2', name: 'Conception', duration: 5, predecessors: ['T1'], es: 3, ef: 8, ls: 3, lf: 8, mt: 0, isCritical: true },
  { id: 'T3', name: 'Développement', duration: 8, predecessors: ['T2'], es: 8, ef: 16, ls: 8, lf: 16, mt: 0, isCritical: true },
  { id: 'T4', name: 'Tests', duration: 4, predecessors: ['T3'], es: 16, ef: 20, ls: 16, lf: 20, mt: 0, isCritical: true },
  { id: 'T5', name: 'Documentation', duration: 3, predecessors: ['T2'], es: 8, ef: 11, ls: 17, lf: 20, mt: 9, isCritical: false },
];

export default function ResultsTableExample() {
  return (
    <div className="p-4 bg-background">
      <ResultsTable results={mockResults} />
    </div>
  );
}
