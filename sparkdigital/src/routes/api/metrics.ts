import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Query parameters validation schema
const metricsQuerySchema = z.object({
  timeRange: z.enum(["7d", "30d", "90d", "1y"]).optional().default("30d"),
  category: z
    .enum(["all", "performance", "attribution", "creative", "pipeline"])
    .optional()
    .default("all"),
  format: z.enum(["json", "csv"]).optional().default("json"),
});

// Enhanced metrics data structure
interface MetricData {
  id: string;
  label: string;
  current: number;
  target: number;
  unit: string;
  category: string;
  trend: "up" | "down" | "stable";
  trendValue: number;
  description: string;
  lastUpdated: string;
  confidence: number; // 0-100
  historicalData?: Array<{ date: string; value: number }>;
}

// In-memory cache for metrics (in production, use Redis or similar)
const metricsCache = new Map<string, { data: MetricData[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Generate enhanced mock metrics data
function generateEnhancedMetrics(timeRange: string, category: string): MetricData[] {
  const baseMetrics: MetricData[] = [
    {
      id: "paid-social-cac",
      label: "Paid social CAC",
      current: 118,
      target: 140,
      unit: "USD",
      category: "performance",
      trend: "down",
      trendValue: -15.7,
      description: "Customer acquisition cost for paid social campaigns",
      lastUpdated: new Date().toISOString(),
      confidence: 94,
      historicalData: generateHistoricalData(timeRange, 118, -15.7),
    },
    {
      id: "payback-period",
      label: "Payback period",
      current: 3.2,
      target: 4.0,
      unit: "mo",
      category: "performance",
      trend: "down",
      trendValue: -20.0,
      description: "Time to recover customer acquisition costs",
      lastUpdated: new Date().toISOString(),
      confidence: 89,
      historicalData: generateHistoricalData(timeRange, 3.2, -20.0),
    },
    {
      id: "pipeline-velocity",
      label: "Pipeline velocity",
      current: 37,
      target: 25,
      unit: "% lift",
      category: "pipeline",
      trend: "up",
      trendValue: 48.0,
      description: "Improvement in lead-to-opportunity conversion speed",
      lastUpdated: new Date().toISOString(),
      confidence: 92,
      historicalData: generateHistoricalData(timeRange, 37, 48.0),
    },
    {
      id: "attribution-coverage",
      label: "Attribution coverage",
      current: 92,
      target: 80,
      unit: "%",
      category: "attribution",
      trend: "up",
      trendValue: 15.0,
      description: "Percentage of conversions with proper attribution",
      lastUpdated: new Date().toISOString(),
      confidence: 96,
      historicalData: generateHistoricalData(timeRange, 92, 15.0),
    },
    {
      id: "creative-win-rate",
      label: "Creative win rate",
      current: 3.4,
      target: 1.0,
      unit: "x",
      category: "creative",
      trend: "up",
      trendValue: 240.0,
      description: "Improvement in creative test-to-scale success rate",
      lastUpdated: new Date().toISOString(),
      confidence: 87,
      historicalData: generateHistoricalData(timeRange, 3.4, 240.0),
    },
    {
      id: "ltv-cac-ratio",
      label: "LTV:CAC ratio",
      current: 4.2,
      target: 3.0,
      unit: ":1",
      category: "performance",
      trend: "up",
      trendValue: 40.0,
      description: "Lifetime value to customer acquisition cost ratio",
      lastUpdated: new Date().toISOString(),
      confidence: 91,
      historicalData: generateHistoricalData(timeRange, 4.2, 40.0),
    },
    {
      id: "attribution-accuracy",
      label: "Attribution accuracy",
      current: 88,
      target: 75,
      unit: "%",
      category: "attribution",
      trend: "up",
      trendValue: 17.3,
      description: "Accuracy of multi-touch attribution model",
      lastUpdated: new Date().toISOString(),
      confidence: 85,
      historicalData: generateHistoricalData(timeRange, 88, 17.3),
    },
    {
      id: "creative-refresh-rate",
      label: "Creative refresh rate",
      current: 2.1,
      target: 4.0,
      unit: "weeks",
      category: "creative",
      trend: "down",
      trendValue: -47.5,
      description: "Average time between creative asset updates",
      lastUpdated: new Date().toISOString(),
      confidence: 93,
      historicalData: generateHistoricalData(timeRange, 2.1, -47.5),
    },
  ];

  // Filter by category if specified
  if (category !== "all") {
    return baseMetrics.filter((metric) => metric.category === category);
  }

  return baseMetrics;
}

// Generate historical data points based on time range
function generateHistoricalData(
  timeRange: string,
  currentValue: number,
  trendValue: number,
): Array<{ date: string; value: number }> {
  const days =
    timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : timeRange === "90d" ? 90 : 365;
  const data: Array<{ date: string; value: number }> = [];

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // Calculate value based on trend
    const progress = (days - i) / days;
    const trendMultiplier = trendValue / 100;
    const historicalValue = currentValue / (1 + trendMultiplier * progress);

    // Add some realistic variance
    const variance = (Math.random() - 0.5) * 0.1;
    const value = Math.max(0, historicalValue * (1 + variance));

    data.push({
      date: date.toISOString().split("T")[0],
      value: Math.round(value * 100) / 100,
    });
  }

  return data;
}

// Convert metrics to CSV format
function convertToCSV(metrics: MetricData[]): string {
  const headers = [
    "ID",
    "Label",
    "Current",
    "Target",
    "Unit",
    "Category",
    "Trend",
    "Trend Value",
    "Description",
    "Last Updated",
    "Confidence",
  ];
  const rows = metrics.map((metric) => [
    metric.id,
    metric.label,
    metric.current.toString(),
    metric.target.toString(),
    metric.unit,
    metric.category,
    metric.trend,
    metric.trendValue.toString(),
    `"${metric.description}"`,
    metric.lastUpdated,
    metric.confidence.toString(),
  ]);

  return [headers, ...rows].map((row) => row.join(",")).join("\n");
}

export const Route = createFileRoute("/api/metrics")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          // Parse query parameters
          const url = new URL(request.url);
          const queryParams = {
            timeRange: url.searchParams.get("timeRange") || "30d",
            category: url.searchParams.get("category") || "all",
            format: url.searchParams.get("format") || "json",
          };

          const parsed = metricsQuerySchema.safeParse(queryParams);
          if (!parsed.success) {
            return new Response(
              JSON.stringify({
                error: "Invalid query parameters",
                issues: parsed.error.issues.map((issue) => ({
                  field: issue.path.join("."),
                  message: issue.message,
                })),
              }),
              {
                status: 400,
                headers: { "Content-Type": "application/json" },
              },
            );
          }

          const { timeRange, category, format } = parsed.data;

          // Check cache
          const cacheKey = `${timeRange}-${category}`;
          const cached = metricsCache.get(cacheKey);
          const now = Date.now();

          let metrics: MetricData[];

          if (cached && now - cached.timestamp < CACHE_TTL) {
            metrics = cached.data;
            console.info("[metrics] Serving from cache:", { timeRange, category });
          } else {
            // Generate fresh metrics data
            metrics = generateEnhancedMetrics(timeRange, category);

            // Cache the results
            metricsCache.set(cacheKey, { data: metrics, timestamp: now });
            console.info("[metrics] Generated fresh data:", {
              timeRange,
              category,
              count: metrics.length,
            });
          }

          // Add performance simulation delay
          await new Promise((resolve) => setTimeout(resolve, Math.random() * 100 + 50));

          // Return CSV format if requested
          if (format === "csv") {
            const csvData = convertToCSV(metrics);
            return new Response(csvData, {
              status: 200,
              headers: {
                "Content-Type": "text/csv",
                "Content-Disposition": `attachment; filename="sparkdigital-metrics-${timeRange}-${category}.csv"`,
              },
            });
          }

          // Return JSON format
          const response = {
            data: metrics,
            meta: {
              timeRange,
              category,
              count: metrics.length,
              lastUpdated: new Date().toISOString(),
              cacheHit: cached && now - cached.timestamp < CACHE_TTL,
              nextUpdate: new Date(now + CACHE_TTL).toISOString(),
            },
          };

          return new Response(JSON.stringify(response), {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=300", // 5 minutes browser cache
            },
          });
        } catch (error) {
          console.error("[metrics] Unexpected error:", error);
          return new Response(
            JSON.stringify({
              error: "Internal server error",
              message: "Failed to fetch metrics data",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
    },
  },
});
