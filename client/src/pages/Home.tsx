import { useState, useEffect } from "react";
import Header from "@/components/Header";
import TaskInputTable from "@/components/TaskInputTable";
import GraphTabs from "@/components/GraphTabs";
import type { Task, TaskResult, PertEvent, PertArc, ValidationError, GraphView } from "@/lib/types";
import { validateTasks, calculateMPM, calculatePERT } from "@/lib/algorithms";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality - initial sample data for demonstration
const initialTasks: Task[] = [
  { id: "T1", name: "Étude préliminaire", duration: 3, predecessors: [] },
  { id: "T2", name: "Conception", duration: 5, predecessors: ["T1"] },
  { id: "T3", name: "Développement", duration: 8, predecessors: ["T2"] },
  { id: "T4", name: "Tests unitaires", duration: 4, predecessors: ["T3"] },
  { id: "T5", name: "Documentation", duration: 3, predecessors: ["T2"] },
  { id: "T6", name: "Intégration", duration: 2, predecessors: ["T4", "T5"] },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [results, setResults] = useState<TaskResult[]>([]);
  const [events, setEvents] = useState<PertEvent[]>([]);
  const [arcs, setArcs] = useState<PertArc[]>([]);
  const [activeView, setActiveView] = useState<GraphView>("mpm");
  const { toast } = useToast();

  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const handleTasksChange = (newTasks: Task[]) => {
    setTasks(newTasks);
    const validationErrors = validateTasks(newTasks);
    setErrors(validationErrors);
  };

  const handleCalculateMPM = () => {
    const validationErrors = validateTasks(tasks);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      toast({
        title: "Erreur de validation",
        description: "Veuillez corriger les erreurs avant de calculer.",
        variant: "destructive",
      });
      return;
    }

    const mpmResults = calculateMPM(tasks);
    setResults(mpmResults);

    const pertData = calculatePERT(tasks);
    setEvents(pertData.events);
    setArcs(pertData.arcs);

    setActiveView("mpm");
    toast({
      title: "Calcul MPM terminé",
      description: `Durée du projet: ${Math.max(...mpmResults.map((r) => r.ef))} jours`,
    });
  };

  const handleCalculatePERT = () => {
    const validationErrors = validateTasks(tasks);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      toast({
        title: "Erreur de validation",
        description: "Veuillez corriger les erreurs avant de calculer.",
        variant: "destructive",
      });
      return;
    }

    const mpmResults = calculateMPM(tasks);
    setResults(mpmResults);

    const pertData = calculatePERT(tasks);
    setEvents(pertData.events);
    setArcs(pertData.arcs);

    setActiveView("pert");
    toast({
      title: "Calcul PERT terminé",
      description: `${pertData.events.length} événements, ${pertData.arcs.length} arcs`,
    });
  };

  const handleReset = () => {
    setTasks([{ id: "T1", name: "", duration: 0, predecessors: [] }]);
    setErrors([]);
    setResults([]);
    setEvents([]);
    setArcs([]);
    toast({
      title: "Projet réinitialisé",
      description: "Toutes les données ont été effacées.",
    });
  };

  const handleExport = () => {
    toast({
      title: "Export PDF",
      description: "Cette fonctionnalité sera disponible prochainement.",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header onExport={handleExport} onReset={handleReset} />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <aside className="w-full lg:w-[400px] border-b lg:border-b-0 lg:border-r bg-card p-4 overflow-auto">
          <TaskInputTable
            tasks={tasks}
            onTasksChange={handleTasksChange}
            errors={errors}
            onCalculateMPM={handleCalculateMPM}
            onCalculatePERT={handleCalculatePERT}
          />
        </aside>

        <main className="flex-1 overflow-hidden bg-background">
          <GraphTabs
            results={results}
            events={events}
            arcs={arcs}
            activeView={activeView}
            onViewChange={setActiveView}
          />
        </main>
      </div>
    </div>
  );
}
