import { MarketOverview } from "@/components/dashboard/MarketOverview";
import { WatchlistPanel } from "@/components/dashboard/WatchlistPanel";
import { RecentAnalyses } from "@/components/dashboard/RecentAnalyses";
import { TradingViewWidget } from "@/components/dashboard/TradingViewWidget";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time overview across your tracked markets.</p>
      </div>

      <TradingViewWidget symbol="FX:EURUSD" height={450} />

      <MarketOverview />

      <div className="grid gap-6 md:grid-cols-2">
        <WatchlistPanel />
        <RecentAnalyses />
      </div>
    </div>
  );
}
