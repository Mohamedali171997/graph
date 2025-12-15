import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import type { Task, ValidationError } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface TaskInputTableProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  errors: ValidationError[];
  onCalculateMPM: () => void;
  onCalculatePERT: () => void;
}

export default function TaskInputTable({
  tasks,
  onTasksChange,
  errors,
  onCalculateMPM,
  onCalculatePERT,
}: TaskInputTableProps) {
  const [nextId, setNextId] = useState(tasks.length + 1);

  const addTask = () => {
    const newTask: Task = {
      id: `T${nextId}`,
      name: "",
      duration: 0,
      predecessors: [],
    };
    onTasksChange([...tasks, newTask]);
    setNextId(nextId + 1);
  };

  const removeTask = (id: string) => {
    const updatedTasks = tasks
      .filter((t) => t.id !== id)
      .map((t) => ({
        ...t,
        predecessors: t.predecessors.filter((p) => p !== id),
      }));
    onTasksChange(updatedTasks);
  };

  const updateTask = (id: string, field: keyof Task, value: string | number | string[]) => {
    const updatedTasks = tasks.map((t) =>
      t.id === id ? { ...t, [field]: value } : t
    );
    onTasksChange(updatedTasks);
  };

  const togglePredecessor = (taskId: string, predId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newPredecessors = task.predecessors.includes(predId)
      ? task.predecessors.filter((p) => p !== predId)
      : [...task.predecessors, predId];

    updateTask(taskId, "predecessors", newPredecessors);
  };

  const getTaskError = (taskId: string): ValidationError | undefined => {
    return errors.find((e) => e.taskId === taskId);
  };

  const hasErrors = errors.length > 0;
  const canCalculate = tasks.length > 0 && tasks.every(t => t.name.trim() && t.duration >= 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
        <h2 className="text-lg font-semibold" data-testid="text-input-title">
          Saisie des tâches
        </h2>
        <Badge variant={hasErrors ? "destructive" : "secondary"}>
          {tasks.length} tâche{tasks.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {errors.filter(e => e.type === 'cycle').length > 0 && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
          <p className="text-sm text-destructive">
            {errors.find(e => e.type === 'cycle')?.message}
          </p>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted z-10">
            <tr>
              <th className="text-left p-2 font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 font-medium text-muted-foreground">Nom</th>
              <th className="text-left p-2 font-medium text-muted-foreground">Durée</th>
              <th className="text-left p-2 font-medium text-muted-foreground">Prédécesseurs</th>
              <th className="text-center p-2 font-medium text-muted-foreground w-12"></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const error = getTaskError(task.id);
              const availablePredecessors = tasks.filter((t) => t.id !== task.id);

              return (
                <tr
                  key={task.id}
                  className={`border-b ${error ? "bg-destructive/5" : ""}`}
                  data-testid={`row-task-${task.id}`}
                >
                  <td className="p-2">
                    <span className="font-mono text-xs text-muted-foreground" data-testid={`text-task-id-${task.id}`}>
                      {task.id}
                    </span>
                  </td>
                  <td className="p-2">
                    <Input
                      value={task.name}
                      onChange={(e) => updateTask(task.id, "name", e.target.value)}
                      placeholder="Nom de la tâche"
                      className={`h-8 ${error ? "border-destructive" : ""}`}
                      data-testid={`input-task-name-${task.id}`}
                    />
                  </td>
                  <td className="p-2">
                    <Input
                      type="number"
                      min="0"
                      value={task.duration}
                      onChange={(e) =>
                        updateTask(task.id, "duration", parseInt(e.target.value) || 0)
                      }
                      className={`h-8 w-20 font-mono ${error?.type === 'invalid_duration' ? "border-destructive" : ""}`}
                      data-testid={`input-task-duration-${task.id}`}
                    />
                  </td>
                  <td className="p-2">
                    {availablePredecessors.length > 0 ? (
                      <Select
                        value=""
                        onValueChange={(value) => togglePredecessor(task.id, value)}
                      >
                        <SelectTrigger className="h-8" data-testid={`select-predecessors-${task.id}`}>
                          <SelectValue>
                            {task.predecessors.length > 0 ? (
                              <div className="flex gap-1 flex-wrap">
                                {task.predecessors.map((p) => (
                                  <Badge key={p} variant="secondary" className="text-xs">
                                    {p}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Aucun</span>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {availablePredecessors.map((pred) => (
                            <SelectItem key={pred.id} value={pred.id}>
                              <div className="flex items-center gap-2">
                                {task.predecessors.includes(pred.id) ? (
                                  <CheckCircle2 className="h-3 w-3 text-primary" />
                                ) : (
                                  <div className="h-3 w-3" />
                                )}
                                <span className="font-mono text-xs">{pred.id}</span>
                                <span>{pred.name || "(sans nom)"}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-muted-foreground text-xs">-</span>
                    )}
                  </td>
                  <td className="p-2 text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTask(task.id)}
                      disabled={tasks.length <= 1}
                      data-testid={`button-delete-task-${task.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 pt-4 border-t space-y-4">
        <Button
          variant="outline"
          onClick={addTask}
          className="w-full"
          data-testid="button-add-task"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une tâche
        </Button>

        <div className="flex gap-4 flex-wrap">
          <Button
            onClick={onCalculateMPM}
            disabled={!canCalculate || hasErrors}
            className="flex-1"
            data-testid="button-calculate-mpm"
          >
            Calculer MPM
          </Button>
          <Button
            onClick={onCalculatePERT}
            disabled={!canCalculate || hasErrors}
            className="flex-1"
            data-testid="button-calculate-pert"
          >
            Calculer PERT
          </Button>
        </div>
      </div>
    </div>
  );
}
