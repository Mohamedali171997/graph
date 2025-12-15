export interface Task {
  id: string;
  name: string;
  duration: number;
  predecessors: string[];
}

export interface TaskResult {
  id: string;
  name: string;
  duration: number;
  predecessors: string[];
  es: number; // Early Start
  ef: number; // Early Finish
  ls: number; // Late Start
  lf: number; // Late Finish
  mt: number; // Marge Totale (Total Float)
  isCritical: boolean;
}

export interface PertEvent {
  id: number;
  earliestTime: number;
  latestTime: number;
  isCritical: boolean;
}

export interface PertArc {
  from: number;
  to: number;
  taskId: string;
  taskName: string;
  duration: number;
  isFictive: boolean;
  isCritical: boolean;
}

export interface ValidationError {
  type: 'cycle' | 'orphan' | 'invalid_duration' | 'missing_predecessor' | 'duplicate_name';
  message: string;
  taskId?: string;
}

export type GraphView = 'mpm' | 'pert';
