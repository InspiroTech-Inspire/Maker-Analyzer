import { useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { TIMEFRAMES, TIMEFRAME_LABELS, ASSET_CLASS_LABELS, formatPrice, formatPercent } from "@market-analyzer/shared";
import type { AssetClass, Timeframe } from "@market-analyzer/shared";

export function ScannerPanel() {
  const [assetClass, setAssetClass] = useState<AssetClass | "">("");
  const [timeframe, setTimeframe] = useState<Timeframe>("1h");
  const [minRsi, setMinRsi] = useState("");
  const [maxRsi, setMaxRsi] = useState("");

  const scanMutation = trpc.analysis.scan.useMutation();

  function runScan() {
    scanMutation.mutate({
      assetClass: assetClass || undefined,
      timeframe,
      minRsi: minRsi ? Number(minRsi) : undefined,
      maxRsi: maxRsi ? Number(maxRsi) : undefined,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-4 w-4 text-primary" />
          Asset Scanner
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <Label>Asset Class</Label>
            <Select value={assetClass} onChange={(e) => setAssetClass(e.target.value as AssetClass | "")} className="mt-1">
              <option value="">All Classes</option>
              {Object.entries(ASSET_CLASS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Timeframe</Label>
            <Select value={timeframe} onChange={(e) => setTimeframe(e.target.value as Timeframe)} className="mt-1">
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {TIMEFRAME_LABELS[tf]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Min RSI</Label>
            <Input type="number" value={minRsi} onChange={(e) => setMinRsi(e.target.value)} placeholder="e.g. 70" className="mt-1" />
          </div>
          <div>
            <Label>Max RSI</Label>
            <Input type="number" value={maxRsi} onChange={(e) => setMaxRsi(e.target.value)} placeholder="e.g. 30" className="mt-1" />
          </div>
        </div>

        <Button onClick={runScan} disabled={scanMutation.isPending}>
          {scanMutation.isPending ? "Scanning…" : "Run Scan"}
        </Button>

        {scanMutation.data && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Bias</TableHead>
                <TableHead>Matched</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scanMutation.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No assets matched your criteria.
                  </TableCell>
                </TableRow>
              )}
              {scanMutation.data.map((r) => (
                <TableRow key={r.symbol}>
                  <TableCell className="font-medium">{r.displayName}</TableCell>
                  <TableCell className="text-muted-foreground">{ASSET_CLASS_LABELS[r.assetClass]}</TableCell>
                  <TableCell className="font-mono">{formatPrice(r.price, r.symbol, r.assetClass)}</TableCell>
                  <TableCell className={r.changePercent >= 0 ? "text-bullish" : "text-bearish"}>
                    {formatPercent(r.changePercent)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={r.overallBias as any}>{r.overallBias.replace("_", " ")}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{r.matchedCriteria.join(", ") || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
