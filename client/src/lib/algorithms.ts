import type { Task, TaskResult, ValidationError, PertEvent, PertArc } from './types';

export function validateTasks(tasks: Task[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const taskIds = new Set(tasks.map(t => t.id));
  const taskNames = new Map<string, string>();

  for (const task of tasks) {
    if (!task.name.trim()) {
      errors.push({
        type: 'orphan',
        message: `La tâche ${task.id} n'a pas de nom`,
        taskId: task.id
      });
    }

    if (taskNames.has(task.name.toLowerCase()) && task.name.trim()) {
      errors.push({
        type: 'duplicate_name',
        message: `Le nom "${task.name}" est utilisé plusieurs fois`,
        taskId: task.id
      });
    } else {
      taskNames.set(task.name.toLowerCase(), task.id);
    }

    if (isNaN(task.duration) || task.duration < 0) {
      errors.push({
        type: 'invalid_duration',
        message: `La durée de "${task.name || task.id}" doit être un nombre positif`,
        taskId: task.id
      });
    }

    for (const pred of task.predecessors) {
      if (!taskIds.has(pred)) {
        errors.push({
          type: 'missing_predecessor',
          message: `Le prédécesseur "${pred}" de "${task.name}" n'existe pas`,
          taskId: task.id
        });
      }
    }
  }

  const cycleError = detectCycle(tasks);
  if (cycleError) {
    errors.push(cycleError);
  }

  return errors;
}

function detectCycle(tasks: Task[]): ValidationError | null {
  const taskMap = new Map(tasks.map(t => [t.id, t]));
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  function dfs(taskId: string): boolean {
    visited.add(taskId);
    recursionStack.add(taskId);

    const task = taskMap.get(taskId);
    if (task) {
      for (const predId of task.predecessors) {
        if (!visited.has(predId)) {
          if (dfs(predId)) return true;
        } else if (recursionStack.has(predId)) {
          return true;
        }
      }
    }

    recursionStack.delete(taskId);
    return false;
  }

  for (const task of tasks) {
    if (!visited.has(task.id)) {
      if (dfs(task.id)) {
        return {
          type: 'cycle',
          message: 'Un cycle a été détecté dans les dépendances des tâches'
        };
      }
    }
  }

  return null;
}

export function calculateMPM(tasks: Task[]): TaskResult[] {
  if (tasks.length === 0) return [];

  const taskMap = new Map(tasks.map(t => [t.id, t]));
  const results = new Map<string, TaskResult>();

  for (const task of tasks) {
    results.set(task.id, {
      ...task,
      es: 0,
      ef: 0,
      ls: 0,
      lf: 0,
      mt: 0,
      isCritical: false
    });
  }

  const sortedTasks = topologicalSort(tasks);

  for (const taskId of sortedTasks) {
    const task = taskMap.get(taskId)!;
    const result = results.get(taskId)!;

    let maxPredEF = 0;
    for (const predId of task.predecessors) {
      const predResult = results.get(predId);
      if (predResult) {
        maxPredEF = Math.max(maxPredEF, predResult.ef);
      }
    }

    result.es = maxPredEF;
    result.ef = result.es + task.duration;
  }

  let projectDuration = 0;
  for (const result of Array.from(results.values())) {
    projectDuration = Math.max(projectDuration, result.ef);
  }

  for (const taskId of [...sortedTasks].reverse()) {
    const task = taskMap.get(taskId)!;
    const result = results.get(taskId)!;

    const successors = tasks.filter(t => t.predecessors.includes(taskId));

    if (successors.length === 0) {
      result.lf = projectDuration;
    } else {
      result.lf = Math.min(...successors.map(s => results.get(s.id)!.ls));
    }

    result.ls = result.lf - task.duration;
    result.mt = result.ls - result.es;
    result.isCritical = result.mt === 0;
  }

  return sortedTasks.map(id => results.get(id)!);
}

function topologicalSort(tasks: Task[]): string[] {
  const taskMap = new Map(tasks.map(t => [t.id, t]));
  const visited = new Set<string>();
  const result: string[] = [];

  function visit(taskId: string) {
    if (visited.has(taskId)) return;
    visited.add(taskId);

    const task = taskMap.get(taskId);
    if (task) {
      for (const predId of task.predecessors) {
        visit(predId);
      }
    }

    result.push(taskId);
  }

  for (const task of tasks) {
    visit(task.id);
  }

  return result;
}

export function calculatePERT(tasks: Task[]): { events: PertEvent[]; arcs: PertArc[] } {
  if (tasks.length === 0) return { events: [], arcs: [] };

  const mpmResults = calculateMPM(tasks);
  const resultMap = new Map(mpmResults.map(r => [r.id, r]));

  const uniqueTimes = new Set<number>();
  uniqueTimes.add(0);
  
  for (const result of mpmResults) {
    uniqueTimes.add(result.es);
    uniqueTimes.add(result.ef);
  }

  const sortedTimes = Array.from(uniqueTimes).sort((a, b) => a - b);
  const timeToEvent = new Map<number, number>();
  sortedTimes.forEach((time, index) => {
    timeToEvent.set(time, index + 1);
  });

  let projectDuration = 0;
  for (const result of mpmResults) {
    projectDuration = Math.max(projectDuration, result.ef);
  }

  const events: PertEvent[] = sortedTimes.map((time, index) => ({
    id: index + 1,
    earliestTime: time,
    latestTime: time,
    isCritical: false
  }));

  for (let i = events.length - 1; i >= 0; i--) {
    if (i === events.length - 1) {
      events[i].latestTime = projectDuration;
    } else {
      events[i].latestTime = events[i].earliestTime;
    }
    events[i].isCritical = events[i].earliestTime === events[i].latestTime;
  }

  const arcs: PertArc[] = [];
  const usedArcs = new Set<string>();

  for (const result of mpmResults) {
    const fromEvent = timeToEvent.get(result.es)!;
    const toEvent = timeToEvent.get(result.ef)!;
    
    const arcKey = `${fromEvent}-${toEvent}-${result.id}`;
    if (!usedArcs.has(arcKey)) {
      usedArcs.add(arcKey);
      arcs.push({
        from: fromEvent,
        to: toEvent,
        taskId: result.id,
        taskName: result.name,
        duration: result.duration,
        isFictive: false,
        isCritical: result.isCritical
      });
    }
  }

  return { events, arcs };
}
