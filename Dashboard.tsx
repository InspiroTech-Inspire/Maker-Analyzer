import { Link } from "react-router-dom";
import { Star, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@market-analyzer/shared";

export function WatchlistPanel() {
  const { data: items, isLoading, error } = trpc.watchlist.list.useQuery();

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Star className="h-4 w-4 text-primary" />
          Watchlist
        </CardTitle>
        <Link to="/watchlist">
          <Button size="sm" variant="ghost">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="py-6 text-center text-sm text-muted-foreground">Sign in to save and track your watchlist.</div>
        )}
        {!error && isLoading && <div className="py-6 text-center text-sm text-muted-foreground">Loading…</div>}
        {!error && !isLoading && items?.length === 0 && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No symbols yet. Add assets from the Watchlist page to track them here.
          </div>
        )}
        <ul className="divide-y divide-border">
          {items?.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <p className="font-medium">{item.displayName}</p>
                <p className="text-xs text-muted-foreground">{item.symbol}</p>
              </div>
              {item.alertPriceAbove && (
                <span className="text-xs text-muted-foreground">Alert &gt; {formatPrice(Number(item.alertPriceAbove), item.symbol)}</span>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
