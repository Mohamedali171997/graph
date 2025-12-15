import { useState } from 'react';
import TaskInputTable from '../TaskInputTable';
import type { Task, ValidationError } from '@/lib/types';

// todo: remove mock functionality
const initialTasks: Task[] = [
  { id: 'T1', name: 'Étude préliminaire', duration: 3, predecessors: [] },
  { id: 'T2', name: 'Conception', duration: 5, predecessors: ['T1'] },
  { id: 'T3', name: 'Développement', duration: 8, predecessors: ['T2'] },
  { id: 'T4', name: 'Tests', duration: 4, predecessors: ['T3'] },
];

export default function TaskInputTableExample() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [errors] = useState<ValidationError[]>([]);

  return (
    <div className="h-[500px] p-4 bg-background">
      <TaskInputTable
        tasks={tasks}
        onTasksChange={setTasks}
        errors={errors}
        onCalculateMPM={() => console.log('Calculate MPM clicked')}
        onCalculatePERT={() => console.log('Calculate PERT clicked')}
      />
    </div>
  );
}
