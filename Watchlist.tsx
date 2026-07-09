import { Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

export function RecentAnalyses() {
  const { data: recent, isLoading } = trpc.analysis.recent.useQuery({ limit: 8 });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Recent Analyses
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="py-6 text-center text-sm text-muted-foreground">Loading…</div>}
        {!isLoading && recent?.length === 0 && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No saved analyses yet. Run an analysis and choose "Save" to see it here.
          </div>
        )}
        <ul className="divide-y divide-border">
          {recent?.map((r) => (
            <li key={r.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <p className="font-medium">{r.symbol}</p>
                <p className="text-xs text-muted-foreground">{r.timeframe} · {new Date(r.generatedAt).toLocaleString()}</p>
              </div>
              <Badge variant={r.overallBias as any}>{r.overallBias.replace("_", " ")}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
