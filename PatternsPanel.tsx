import { LineChart, Wifi, WifiOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export function Header({ isConnected }: { isConnected: boolean }) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-2">
        <LineChart className="h-5 w-5 text-primary" />
        <span className="text-sm font-semibold tracking-tight">Market Analyzer Pro</span>
      </div>

      <div className="hidden max-w-sm flex-1 px-6 md:block">
        <Input placeholder="Search symbol (e.g. EURUSD, XAUUSD, BTCUSD)..." className="h-8" />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {isConnected ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-bullish" />
              <span>Live</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-bearish" />
              <span>Offline</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
