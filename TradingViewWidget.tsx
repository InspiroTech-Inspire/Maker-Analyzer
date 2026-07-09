import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { IndicatorSnapshot, IndicatorSignal } from "@market-analyzer/shared";

export function IndicatorsPanel({ indicators, signals }: { indicators: IndicatorSnapshot; signals: IndicatorSignal[] }) {
  const rows: { label: string; value: string }[] = [
    { label: "RSI (14)", value: indicators.rsi14?.toFixed(2) ?? "—" },
    { label: "SMA 20", value: indicators.sma20?.toFixed(5) ?? "—" },
    { label: "SMA 50", value: indicators.sma50?.toFixed(5) ?? "—" },
    { label: "SMA 200", value: indicators.sma200?.toFixed(5) ?? "—" },
    { label: "EMA 12", value: indicators.ema12?.toFixed(5) ?? "—" },
    { label: "EMA 26", value: indicators.ema26?.toFixed(5) ?? "—" },
    { label: "MACD", value: indicators.macd ? indicators.macd.macd.toFixed(5) : "—" },
    { label: "MACD Signal", value: indicators.macd ? indicators.macd.signal.toFixed(5) : "—" },
    { label: "MACD Histogram", value: indicators.macd ? indicators.macd.histogram.toFixed(5) : "—" },
    {
      label: "Bollinger Bands",
      value: indicators.bollingerBands
        ? `${indicators.bollingerBands.lower.toFixed(4)} / ${indicators.bollingerBands.middle.toFixed(4)} / ${indicators.bollingerBands.upper.toFixed(4)}`
        : "—",
    },
    { label: "ATR (14)", value: indicators.atr14?.toFixed(5) ?? "—" },
    { label: "Stochastic %K/%D", value: indicators.stochastic ? `${indicators.stochastic.k.toFixed(1)} / ${indicators.stochastic.d.toFixed(1)}` : "—" },
    { label: "ADX (14)", value: indicators.adx14?.toFixed(2) ?? "—" },
    { label: "VWAP", value: indicators.vwap?.toFixed(5) ?? "—" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Indicator Values</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-border text-sm">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="font-mono">{row.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generated Signals</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {signals.map((s) => (
              <li key={s.indicator} className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium">{s.indicator}</p>
                  <p className="text-xs text-muted-foreground">{s.description}</p>
                </div>
                <Badge variant={s.signal as any} className="shrink-0">
                  {s.signal.replace("_", " ")}
                </Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
