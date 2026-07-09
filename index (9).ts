import type { Candle, DetectedPattern, PatternType } from "@market-analyzer/shared";

// ============================================================================
// Candlestick (single/multi-bar) patterns
// ============================================================================

function bodySize(c: Candle): number {
  return Math.abs(c.close - c.open);
}
function upperWick(c: Candle): number {
  return c.high - Math.max(c.open, c.close);
}
function lowerWick(c: Candle): number {
  return Math.min(c.open, c.close) - c.low;
}
function range(c: Candle): number {
  return c.high - c.low || 1e-9;
}
function isBullish(c: Candle): boolean {
  return c.close > c.open;
}
function isBearish(c: Candle): boolean {
  return c.close < c.open;
}

function detectCandlestickPatterns(candles: Candle[]): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];

  for (let i = 2; i < candles.length; i++) {
    const c0 = candles[i - 2];
    const c1 = candles[i - 1];
    const c2 = candles[i];

    // Doji: very small body relative to range
    if (bodySize(c2) / range(c2) < 0.1) {
      patterns.push(makePattern("doji", 0.6, i, i, c2.timestamp, c2.timestamp, "neutral", "Doji — indecision between buyers and sellers"));
    }

    // Hammer: small body near top, long lower wick, in a downtrend context
    if (
      bodySize(c2) / range(c2) < 0.35 &&
      lowerWick(c2) > bodySize(c2) * 2 &&
      upperWick(c2) < bodySize(c2) &&
      c1.close < c0.close
    ) {
      patterns.push(makePattern("hammer", 0.65, i, i, c2.timestamp, c2.timestamp, "bullish", "Hammer — potential bullish reversal after a decline"));
    }

    // Shooting star: small body near bottom, long upper wick, in an uptrend context
    if (
      bodySize(c2) / range(c2) < 0.35 &&
      upperWick(c2) > bodySize(c2) * 2 &&
      lowerWick(c2) < bodySize(c2) &&
      c1.close > c0.close
    ) {
      patterns.push(
        makePattern("shooting_star", 0.65, i, i, c2.timestamp, c2.timestamp, "bearish", "Shooting star — potential bearish reversal after an advance")
      );
    }

    // Bullish engulfing: prior bearish candle fully engulfed by a bullish candle
    if (isBearish(c1) && isBullish(c2) && c2.open <= c1.close && c2.close >= c1.open) {
      patterns.push(
        makePattern("bullish_engulfing", 0.7, i - 1, i, c1.timestamp, c2.timestamp, "bullish", "Bullish engulfing — buyers overwhelmed the prior selling candle")
      );
    }

    // Bearish engulfing
    if (isBullish(c1) && isBearish(c2) && c2.open >= c1.close && c2.close <= c1.open) {
      patterns.push(
        makePattern("bearish_engulfing", 0.7, i - 1, i, c1.timestamp, c2.timestamp, "bearish", "Bearish engulfing — sellers overwhelmed the prior buying candle")
      );
    }

    // Morning star: bearish candle, small-body candle gapping down, then bullish candle closing into first body
    if (
      isBearish(c0) &&
      bodySize(c1) / range(c1) < 0.3 &&
      isBullish(c2) &&
      c2.close > (c0.open + c0.close) / 2
    ) {
      patterns.push(
        makePattern("morning_star", 0.6, i - 2, i, c0.timestamp, c2.timestamp, "bullish", "Morning star — three-bar bullish reversal formation")
      );
    }

    // Evening star: bullish candle, small-body candle gapping up, then bearish candle closing into first body
    if (
      isBullish(c0) &&
      bodySize(c1) / range(c1) < 0.3 &&
      isBearish(c2) &&
      c2.close < (c0.open + c0.close) / 2
    ) {
      patterns.push(
        makePattern("evening_star", 0.6, i - 2, i, c0.timestamp, c2.timestamp, "bearish", "Evening star — three-bar bearish reversal formation")
      );
    }
  }

  return patterns;
}

// ============================================================================
// Swing-point based chart patterns (double top/bottom, H&S, triangles)
// ============================================================================

interface SwingPoint {
  index: number;
  price: number;
  type: "high" | "low";
  timestamp: number;
}

function findSwingPoints(candles: Candle[], lookback: number = 3): SwingPoint[] {
  const swings: SwingPoint[] = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const window = candles.slice(i - lookback, i + lookback + 1);
    const current = candles[i];
    const isHigh = window.every((c) => c.high <= current.high);
    const isLow = window.every((c) => c.low >= current.low);
    if (isHigh) swings.push({ index: i, price: current.high, type: "high", timestamp: current.timestamp });
    else if (isLow) swings.push({ index: i, price: current.low, type: "low", timestamp: current.timestamp });
  }
  return swings;
}

function detectDoubleTopBottom(candles: Candle[], swings: SwingPoint[]): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];
  const highs = swings.filter((s) => s.type === "high");
  const lows = swings.filter((s) => s.type === "low");

  for (let i = 0; i < highs.length - 1; i++) {
    const a = highs[i];
    const b = highs[i + 1];
    const priceDiff = Math.abs(a.price - b.price) / a.price;
    if (priceDiff < 0.015 && b.index - a.index > 4) {
      patterns.push(
        makePattern("double_top", 0.55, a.index, b.index, a.timestamp, b.timestamp, "bearish", "Double top — two comparable peaks suggesting resistance")
      );
    }
  }

  for (let i = 0; i < lows.length - 1; i++) {
    const a = lows[i];
    const b = lows[i + 1];
    const priceDiff = Math.abs(a.price - b.price) / a.price;
    if (priceDiff < 0.015 && b.index - a.index > 4) {
      patterns.push(
        makePattern("double_bottom", 0.55, a.index, b.index, a.timestamp, b.timestamp, "bullish", "Double bottom — two comparable troughs suggesting support")
      );
    }
  }

  return patterns;
}

function detectHeadAndShoulders(swings: SwingPoint[]): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];
  const highs = swings.filter((s) => s.type === "high");

  for (let i = 0; i < highs.length - 2; i++) {
    const left = highs[i];
    const head = highs[i + 1];
    const right = highs[i + 2];
    const shoulderDiff = Math.abs(left.price - right.price) / left.price;
    if (head.price > left.price && head.price > right.price && shoulderDiff < 0.03) {
      patterns.push(
        makePattern(
          "head_and_shoulders",
          0.5,
          left.index,
          right.index,
          left.timestamp,
          right.timestamp,
          "bearish",
          "Head and shoulders — three-peak reversal formation with a higher middle peak"
        )
      );
    }
  }

  const lows = swings.filter((s) => s.type === "low");
  for (let i = 0; i < lows.length - 2; i++) {
    const left = lows[i];
    const head = lows[i + 1];
    const right = lows[i + 2];
    const shoulderDiff = Math.abs(left.price - right.price) / left.price;
    if (head.price < left.price && head.price < right.price && shoulderDiff < 0.03) {
      patterns.push(
        makePattern(
          "inverse_head_and_shoulders",
          0.5,
          left.index,
          right.index,
          left.timestamp,
          right.timestamp,
          "bullish",
          "Inverse head and shoulders — three-trough reversal formation with a lower middle trough"
        )
      );
    }
  }

  return patterns;
}

function detectTriangles(swings: SwingPoint[]): DetectedPattern[] {
  const patterns: DetectedPattern[] = [];
  const highs = swings.filter((s) => s.type === "high").slice(-4);
  const lows = swings.filter((s) => s.type === "low").slice(-4);
  if (highs.length < 2 || lows.length < 2) return patterns;

  const highSlope = (highs.at(-1)!.price - highs[0].price) / (highs.at(-1)!.index - highs[0].index || 1);
  const lowSlope = (lows.at(-1)!.price - lows[0].price) / (lows.at(-1)!.index - lows[0].index || 1);

  const flatHigh = Math.abs(highSlope) < 0.0002;
  const flatLow = Math.abs(lowSlope) < 0.0002;
  const startIdx = Math.min(highs[0].index, lows[0].index);
  const endIdx = Math.max(highs.at(-1)!.index, lows.at(-1)!.index);
  const startTs = Math.min(highs[0].timestamp, lows[0].timestamp);
  const endTs = Math.max(highs.at(-1)!.timestamp, lows.at(-1)!.timestamp);

  if (flatHigh && lowSlope > 0) {
    patterns.push(
      makePattern("ascending_triangle", 0.45, startIdx, endIdx, startTs, endTs, "bullish", "Ascending triangle — flat resistance with rising support")
    );
  } else if (flatLow && highSlope < 0) {
    patterns.push(
      makePattern("descending_triangle", 0.45, startIdx, endIdx, startTs, endTs, "bearish", "Descending triangle — flat support with falling resistance")
    );
  } else if (highSlope < 0 && lowSlope > 0) {
    patterns.push(
      makePattern("symmetrical_triangle", 0.4, startIdx, endIdx, startTs, endTs, "neutral", "Symmetrical triangle — converging trendlines signal a coming breakout")
    );
  }

  return patterns;
}

function makePattern(
  type: PatternType,
  confidence: number,
  startIndex: number,
  endIndex: number,
  startTimestamp: number,
  endTimestamp: number,
  direction: "bullish" | "bearish" | "neutral",
  description: string
): DetectedPattern {
  return { type, confidence, startIndex, endIndex, startTimestamp, endTimestamp, direction, description };
}

/** Runs the full pattern-detection suite over a candle series. */
export function detectPatterns(candles: Candle[]): DetectedPattern[] {
  if (candles.length < 10) return [];

  const swings = findSwingPoints(candles);

  const patterns = [
    ...detectCandlestickPatterns(candles),
    ...detectDoubleTopBottom(candles, swings),
    ...detectHeadAndShoulders(swings),
    ...detectTriangles(swings),
  ];

  // Keep only the most recent occurrence of each pattern type to avoid noise,
  // sorted by recency (endIndex desc).
  const latestByType = new Map<PatternType, DetectedPattern>();
  for (const p of patterns.sort((a, b) => a.endIndex - b.endIndex)) {
    latestByType.set(p.type, p);
  }

  return Array.from(latestByType.values()).sort((a, b) => b.endIndex - a.endIndex);
}

/** Simple support/resistance detection based on clustering of recent swing points. */
export function findSupportResistance(candles: Candle[], tolerance: number = 0.004): { support: number[]; resistance: number[] } {
  const swings = findSwingPoints(candles, 2);
  const lastPrice = candles.at(-1)?.close ?? 0;

  const cluster = (points: number[]): number[] => {
    const sorted = [...points].sort((a, b) => a - b);
    const clusters: number[][] = [];
    for (const p of sorted) {
      const last = clusters.at(-1);
      if (last && Math.abs(p - last[last.length - 1]) / p < tolerance) {
        last.push(p);
      } else {
        clusters.push([p]);
      }
    }
    return clusters.map((c) => c.reduce((a, b) => a + b, 0) / c.length);
  };

  const highs = cluster(swings.filter((s) => s.type === "high").map((s) => s.price)).filter((p) => p > lastPrice);
  const lows = cluster(swings.filter((s) => s.type === "low").map((s) => s.price)).filter((p) => p < lastPrice);

  return {
    resistance: highs.sort((a, b) => a - b).slice(0, 3),
    support: lows.sort((a, b) => b - a).slice(0, 3),
  };
}
