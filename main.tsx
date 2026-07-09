import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DetectedPattern } from "@market-analyzer/shared";

const DIRECTION_ICON = {
  bullish: TrendingUp,
  bearish: TrendingDown,
  neutral: Minus,
};

export function PatternsPanel({
  patterns,
  supportLevels,
  resistanceLevels,
}: {
  patterns: DetectedPattern[];
  supportLevels: number[];
  resistanceLevels: number[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Detected Patterns</CardTitle>
        </CardHeader>
        <CardContent>
          {patterns.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No significant patterns detected right now.</p>}
          <ul className="space-y-3">
            {patterns.map((p, idx) => {
              const Icon = DIRECTION_ICON[p.direction];
              return (
                <li key={`${p.type}-${idx}`} className="flex items-start gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      p.direction === "bullish" ? "text-bullish" : p.direction === "bearish" ? "text-bearish" : "text-muted-foreground"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium capitalize">{p.type.replace(/_/g, " ")}</p>
                      <Badge variant="outline">{Math.round(p.confidence * 100)}% confidence</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Support &amp; Resistance</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Resistance</p>
            <ul className="space-y-1.5">
              {resistanceLevels.length === 0 && <li className="text-sm text-muted-foreground">—</li>}
              {resistanceLevels.map((level, i) => (
                <li key={i} className="font-mono text-sm text-bearish">
                  {level.toFixed(5)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Support</p>
            <ul className="space-y-1.5">
              {supportLevels.length === 0 && <li className="text-sm text-muted-foreground">—</li>}
              {supportLevels.map((level, i) => (
                <li key={i} className="font-mono text-sm text-bullish">
                  {level.toFixed(5)}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
