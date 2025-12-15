import type { TaskResult } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ResultsTableProps {
  results: TaskResult[];
}

export default function ResultsTable({ results }: ResultsTableProps) {
  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground">
        Aucun résultat à afficher. Lancez un calcul MPM ou PERT.
      </div>
    );
  }

  const projectDuration = Math.max(...results.map((r) => r.ef));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h3 className="font-semibold" data-testid="text-results-title">
          Tableau récapitulatif
        </h3>
        <Badge variant="secondary" data-testid="text-project-duration">
          Durée du projet: {projectDuration} jours
        </Badge>
      </div>

      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-medium">Tâche</TableHead>
              <TableHead className="font-medium text-right">Durée</TableHead>
              <TableHead className="font-medium text-right">ES</TableHead>
              <TableHead className="font-medium text-right">EF</TableHead>
              <TableHead className="font-medium text-right">LS</TableHead>
              <TableHead className="font-medium text-right">LF</TableHead>
              <TableHead className="font-medium text-right">MT</TableHead>
              <TableHead className="font-medium text-center">Critique</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow
                key={result.id}
                className={result.isCritical ? "bg-destructive/5" : ""}
                data-testid={`row-result-${result.id}`}
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {result.id}
                    </span>
                    <span className={result.isCritical ? "font-semibold" : ""}>
                      {result.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.duration}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.es}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.ef}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.ls}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.lf}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {result.mt}
                </TableCell>
                <TableCell className="text-center">
                  {result.isCritical && (
                    <Badge variant="destructive" className="text-xs">
                      Oui
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="text-xs text-muted-foreground space-y-1">
        <p><strong>ES</strong>: Date au plus tôt (Early Start)</p>
        <p><strong>EF</strong>: Fin au plus tôt (Early Finish)</p>
        <p><strong>LS</strong>: Date au plus tard (Late Start)</p>
        <p><strong>LF</strong>: Fin au plus tard (Late Finish)</p>
        <p><strong>MT</strong>: Marge Totale (Total Float)</p>
      </div>
    </div>
  );
}
