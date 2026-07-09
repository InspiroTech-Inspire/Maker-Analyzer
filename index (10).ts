import type { Candle, Timeframe, TimeframeAnalysis, MultiTimeframeReport, SignalStrength } from "@market-analyzer/shared";
import { round } from "@market-analyzer/shared";
import { buildIndicatorSnapshot, generateSignals, computeConfluence } from "./technicalAnalysis";

/**
 * Determines simple trend direction using SMA20 vs SMA50 vs price position.
 */
function determineTrend(candles: Candle[], snapshot: ReturnType<typeof buildIndicatorSnapshot>): "uptrend" | "downtrend" | "sideways" {
  const price = candles.at(-1)?.close ?? 0;
  if (snapshot.sma20 === null || snapshot.sma50 === null) return "sideways";

  if (price > snapshot.sma20 && snapshot.sma20 > snapshot.sma50) return "uptrend";
  if (price < snapshot.sma20 && snapshot.sma20 < snapshot.sma50) return "downtrend";
  return "sideways";
}

/**
 * Analyzes a single timeframe's candle series.
 */
export function analyzeTimeframe(timeframe: Timeframe, candles: Candle[]): TimeframeAnalysis {
  const snapshot = buildIndicatorSnapshot(candles);
  const currentPrice = candles.at(-1)?.close ?? 0;
  const signals = generateSignals(snapshot, currentPrice);
  const { bias } = computeConfluence(signals);
  const trend = determineTrend(candles, snapshot);

  return {
    timeframe,
    trend,
    indicators: snapshot,
    signals,
    overallBias: bias,
  };
}

/**
 * Weights given to each timeframe when computing overall confluence.
 * Higher timeframes carry more weight, reflecting their greater reliability.
 */
const TIMEFRAME_WEIGHTS: Partial<Record<Timeframe, number>> = {
  "1m": 0.5,
  "5m": 0.75,
  "15m": 1,
  "30m": 1.25,
  "1h": 1.5,
  "4h": 2,
  "1d": 2.5,
  "1w": 3,
};

const SIGNAL_TO_SCORE: Record<SignalStrength, number> = {
  strong_buy: 100,
  buy: 50,
  neutral: 0,
  sell: -50,
  strong_sell: -100,
};

/**
 * Builds a full multi-timeframe report: analyzes each timeframe independently,
 * then computes a weighted confluence score across all of them.
 */
export function buildMultiTimeframeReport(symbol: string, candlesByTimeframe: Partial<Record<Timeframe, Candle[]>>): MultiTimeframeReport {
  const timeframes: TimeframeAnalysis[] = [];
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [tf, candles] of Object.entries(candlesByTimeframe) as [Timeframe, Candle[] | undefined][]) {
    if (!candles || candles.length < 30) continue;
    const analysis = analyzeTimeframe(tf, candles);
    timeframes.push(analysis);

    const weight = TIMEFRAME_WEIGHTS[tf] ?? 1;
    weightedSum += SIGNAL_TO_SCORE[analysis.overallBias] * weight;
    totalWeight += weight;
  }

  const confluenceScore = totalWeight > 0 ? round(weightedSum / totalWeight, 1) : 0;

  const agreeing = timeframes.filter((t) => SIGNAL_TO_SCORE[t.overallBias] * confluenceScore > 0).length;
  const alignment = timeframes.length > 0 ? round((agreeing / timeframes.length) * 100, 0) : 0;

  let confluenceSummary: string;
  if (Math.abs(confluenceScore) < 15) {
    confluenceSummary = `Mixed signals across timeframes (${alignment}% alignment) — no strong directional confluence.`;
  } else if (confluenceScore > 0) {
    confluenceSummary = `Bullish confluence across ${agreeing}/${timeframes.length} timeframes (${alignment}% alignment).`;
  } else {
    confluenceSummary = `Bearish confluence across ${agreeing}/${timeframes.length} timeframes (${alignment}% alignment).`;
  }

  return {
    symbol,
    generatedAt: Date.now(),
    timeframes: timeframes.sort((a, b) => (TIMEFRAME_WEIGHTS[a.timeframe] ?? 1) - (TIMEFRAME_WEIGHTS[b.timeframe] ?? 1)),
    confluenceScore,
    confluenceSummary,
  };
}
