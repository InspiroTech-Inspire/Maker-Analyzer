import { useEffect, useRef } from "react";

interface TradingViewWidgetProps {
  symbol: string; // e.g. "FX:EURUSD", "BINANCE:BTCUSDT", "OANDA:XAUUSD"
  interval?: string; // e.g. "60", "D"
  height?: number;
}

/**
 * Embeds the free TradingView "Advanced Chart" widget via their public embed script.
 * This gives full charting (drawing tools, indicators, multiple chart types) without
 * needing to build a custom canvas-based chart engine.
 */
export function TradingViewWidget({ symbol, interval = "60", height = 500 }: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      allow_symbol_change: true,
      hide_side_toolbar: false,
      withdateranges: true,
      details: true,
      support_host: "https://www.tradingview.com",
    });

    containerRef.current.appendChild(script);
  }, [symbol, interval]);

  return (
    <div className="rounded-lg border border-border bg-card p-1" style={{ height }}>
      <div ref={containerRef} className="tradingview-widget-container h-full w-full" />
    </div>
  );
}
