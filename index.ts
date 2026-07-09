import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TradingViewWidget } from "@/components/dashboard/TradingViewWidget";
import { IndicatorsPanel } from "@/components/analysis/IndicatorsPanel";
import { PatternsPanel } from "@/components/analysis/PatternsPanel";
import { MultiTimeframePanel } from "@/components/analysis/MultiTimeframePanel";
import { trpc } from "@/lib/trpc";
import { DEFAULT_ASSETS, TIMEFRAMES, TIMEFRAME_LABELS } from "@market-analyzer/shared";
import type { Timeframe } from "@market-analyzer/shared";

export default function Analysis() {
  const [symbol, setSymbol] = useState("EURUSD");
  const [timeframe, setTimeframe] = useState<Timeframe>("1h");

  const analyzeMutation = trpc.analysis.analyzeSymbol.useMutation();
  const multiTfMutation = trpc.analysis.multiTimeframe.useMutation();

  const asset = DEFAULT_ASSETS.find((a) => a.symbol === symbol);
  const tvSymbol = asset?.assetClass === "crypto" ? `BINANCE:${symbol}T` : asset?.assetClass === "metals" ? `OANDA:${symbol}` : `FX:${symbol}`;

  function runAnalysis() {
    analyzeMutation.mutate({ symbol, timeframe, persist: true });
  }

  function runMultiTimeframe() {
    multiTfMutation.mutate({ symbol, timeframes: ["15m", "1h", "4h", "1d"] });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Technical Analysis</h1>
        <p className="text-sm text-muted-foreground">Run indicator, pattern, and confluence analysis on any asset.</p>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 pt-4">
          <div className="w-48">
            <Label>Symbol</Label>
            <Select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="mt-1">
              {DEFAULT_ASSETS.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.displayName}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-40">
            <Label>Timeframe</Label>
            <Select value={timeframe} onChange={(e) => setTimeframe(e.target.value as Timeframe)} className="mt-1">
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {TIMEFRAME_LABELS[tf]}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={runAnalysis} disabled={analyzeMutation.isPending}>
            {analyzeMutation.isPending ? "Analyzing…" : "Run Analysis"}
          </Button>
          <Button variant="outline" onClick={runMultiTimeframe} disabled={multiTfMutation.isPending}>
            {multiTfMutation.isPending ? "Checking…" : "Multi-Timeframe Check"}
          </Button>
        </CardContent>
      </Card>

      <TradingViewWidget symbol={tvSymbol} height={450} />

      {analyzeMutation.error && (
        <Card>
          <CardContent className="pt-4 text-sm text-bearish">
            Failed to run analysis: {analyzeMutation.error.message}
          </CardContent>
        </Card>
      )}

      {analyzeMutation.data && (
        <Tabs defaultValue="indicators">
          <div className="mb-4 flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="indicators">Indicators</TabsTrigger>
              <TabsTrigger value="patterns">Patterns</TabsTrigger>
            </TabsList>
            <Badge variant={analyzeMutation.data.overallBias as any} className="text-sm">
              {analyzeMutation.data.overallBias.replace("_", " ")}
            </Badge>
          </div>

          <p className="mb-4 text-sm text-muted-foreground">{analyzeMutation.data.summary}</p>

          <TabsContent value="indicators">
            <IndicatorsPanel indicators={analyzeMutation.data.indicators} signals={analyzeMutation.data.signals} />
          </TabsContent>
          <TabsContent value="patterns">
            <PatternsPanel
              patterns={analyzeMutation.data.patterns}
              supportLevels={analyzeMutation.data.supportLevels}
              resistanceLevels={analyzeMutation.data.resistanceLevels}
            />
          </TabsContent>
        </Tabs>
      )}

      {multiTfMutation.data && <MultiTimeframePanel report={multiTfMutation.data} />}
    </div>
  );
}
