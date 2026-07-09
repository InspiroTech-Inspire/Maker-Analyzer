import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

export default function Settings() {
  const { data: assets } = trpc.marketData.listAssets.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Connectivity, data providers, and app preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Providers</CardTitle>
          <CardDescription>Configured via environment variables in apps/backend/.env</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between border-b border-border py-2">
            <span className="text-muted-foreground">Forex / Metals / Indices / Commodities</span>
            <span className="font-mono text-xs">Twelve Data API</span>
          </div>
          <div className="flex items-center justify-between border-b border-border py-2">
            <span className="text-muted-foreground">Crypto</span>
            <span className="font-mono text-xs">Binance Public API</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground">Tracked Assets</span>
            <span className="font-mono text-xs">{assets?.length ?? "—"} symbols configured</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Market Analyzer Pro computes technical indicators, detects chart/candlestick patterns, and builds multi-timeframe
          confluence reports entirely server-side, so results are consistent across every client. See the project README for
          full setup instructions.
        </CardContent>
      </Card>
    </div>
  );
}
