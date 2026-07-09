import { useMemo } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { DEFAULT_ASSETS, ASSET_CLASS_LABELS, formatPrice, formatPercent } from "@market-analyzer/shared";
import { cn } from "@/lib/utils";

export function MarketOverview() {
  const symbols = useMemo(() => DEFAULT_ASSETS.slice(0, 12).map((a) => a.symbol), []);
  const { data: quotes, isLoading } = trpc.marketData.getQuotes.useQuery(
    { symbols },
    { refetchInterval: 15_000 }
  );

  const assetsBySymbol = useMemo(() => new Map(DEFAULT_ASSETS.map((a) => [a.symbol, a])), []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="py-8 text-center text-sm text-muted-foreground">Loading quotes…</div>}

        {!isLoading && (!quotes || quotes.length === 0) && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No live quotes available. Configure a market data provider API key in your backend .env file.
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {quotes?.map((q) => {
            const asset = assetsBySymbol.get(q.symbol);
            const isUp = q.changePercent >= 0;
            return (
              <div key={q.symbol} className="rounded-md border border-border bg-secondary/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{asset?.displayName ?? q.symbol}</span>
                  <span className="text-[10px] uppercase text-muted-foreground">
                    {asset ? ASSET_CLASS_LABELS[asset.assetClass] : ""}
                  </span>
                </div>
                <div className="mt-1 font-mono text-lg font-semibold">
                  {formatPrice(q.price, q.symbol, asset?.assetClass)}
                </div>
                <div className={cn("mt-1 flex items-center gap-1 text-xs font-medium", isUp ? "text-bullish" : "text-bearish")}>
                  {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {formatPercent(q.changePercent)}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
