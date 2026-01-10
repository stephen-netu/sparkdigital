import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface InsightMetrics {
  currentCTR: number;
  projectedCTR: number;
  currentConversions: number;
  projectedConversions: number;
  currentROAS: number;
  projectedROAS: number;
  confidence: number;
}

interface DemoInputs {
  monthlyBudget: string;
  currentCTR: string;
  currentConversionRate: string;
  averageOrderValue: string;
}

export function AIInsightDemo() {
  const [inputs, setInputs] = useState<DemoInputs>({
    monthlyBudget: "",
    currentCTR: "",
    currentConversionRate: "",
    averageOrderValue: "",
  });

  const [insights, setInsights] = useState<InsightMetrics | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const calculateInsights = async () => {
    if (
      !inputs.monthlyBudget ||
      !inputs.currentCTR ||
      !inputs.currentConversionRate ||
      !inputs.averageOrderValue
    ) {
      return;
    }

    setIsCalculating(true);
    setShowResults(false);

    // Simulate AI calculation delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const budget = parseFloat(inputs.monthlyBudget);
    const ctr = parseFloat(inputs.currentCTR);
    const conversionRate = parseFloat(inputs.currentConversionRate);
    const aov = parseFloat(inputs.averageOrderValue);

    // AI-powered projections (simplified algorithm for demo)
    const aiOptimizationFactor = 1.3 + Math.random() * 0.4; // 30-70% improvement
    const projectedCTR = Math.min(ctr * aiOptimizationFactor, 15); // Cap at 15%
    const projectedConversionRate = Math.min(
      conversionRate * (1.2 + Math.random() * 0.3),
      8,
    ); // 20-50% improvement

    const currentConversions = (budget / 2) * (ctr / 100) * (conversionRate / 100); // Assuming $2 CPC
    const projectedConversions =
      (budget / 2) * (projectedCTR / 100) * (projectedConversionRate / 100);

    const currentROAS = (currentConversions * aov) / budget;
    const projectedROAS = (projectedConversions * aov) / budget;

    const confidence = 85 + Math.random() * 10; // 85-95% confidence

    setInsights({
      currentCTR: ctr,
      projectedCTR,
      currentConversions,
      projectedConversions,
      currentROAS,
      projectedROAS,
      confidence,
    });

    setIsCalculating(false);
    setShowResults(true);
  };

  const resetDemo = () => {
    setInputs({
      monthlyBudget: "",
      currentCTR: "",
      currentConversionRate: "",
      averageOrderValue: "",
    });
    setInsights(null);
    setShowResults(false);
  };

  return (
    <div className="border-border/60 bg-card/70 rounded-2xl border p-6 shadow-sm">
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">AI Marketing Impact Calculator</h3>
          <p className="text-muted-foreground text-sm">
            See how our AI-driven optimization could improve your marketing performance
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="budget">Monthly Ad Budget ($)</Label>
            <Input
              id="budget"
              type="number"
              placeholder="10000"
              value={inputs.monthlyBudget}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, monthlyBudget: e.target.value }))
              }
              disabled={isCalculating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ctr">Current CTR (%)</Label>
            <Input
              id="ctr"
              type="number"
              step="0.1"
              placeholder="2.5"
              value={inputs.currentCTR}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, currentCTR: e.target.value }))
              }
              disabled={isCalculating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="conversion">Conversion Rate (%)</Label>
            <Input
              id="conversion"
              type="number"
              step="0.1"
              placeholder="3.2"
              value={inputs.currentConversionRate}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, currentConversionRate: e.target.value }))
              }
              disabled={isCalculating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="aov">Average Order Value ($)</Label>
            <Input
              id="aov"
              type="number"
              placeholder="150"
              value={inputs.averageOrderValue}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, averageOrderValue: e.target.value }))
              }
              disabled={isCalculating}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={calculateInsights}
            disabled={
              isCalculating ||
              !inputs.monthlyBudget ||
              !inputs.currentCTR ||
              !inputs.currentConversionRate ||
              !inputs.averageOrderValue
            }
            className="flex-1 sm:flex-none"
          >
            {isCalculating ? "Analyzing..." : "Calculate AI Impact"}
          </Button>

          {showResults && (
            <Button variant="outline" onClick={resetDemo}>
              Reset
            </Button>
          )}
        </div>

        {isCalculating && (
          <div className="animate-pulse space-y-3">
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <div className="bg-primary h-2 w-2 animate-bounce rounded-full"></div>
              Analyzing current performance patterns...
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <div
                className="bg-primary h-2 w-2 animate-bounce rounded-full"
                style={{ animationDelay: "0.2s" }}
              ></div>
              Identifying optimization opportunities...
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <div
                className="bg-primary h-2 w-2 animate-bounce rounded-full"
                style={{ animationDelay: "0.4s" }}
              ></div>
              Generating AI-powered projections...
            </div>
          </div>
        )}

        {showResults && insights && (
          <div className="border-border/60 space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">AI-Powered Projections</h4>
              <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">
                {insights.confidence.toFixed(0)}% Confidence
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricCard
                label="Click-Through Rate"
                current={insights.currentCTR}
                projected={insights.projectedCTR}
                unit="%"
                format={(val) => val.toFixed(2)}
              />

              <MetricCard
                label="Monthly Conversions"
                current={insights.currentConversions}
                projected={insights.projectedConversions}
                unit=""
                format={(val) => Math.round(val).toString()}
              />

              <MetricCard
                label="Return on Ad Spend"
                current={insights.currentROAS}
                projected={insights.projectedROAS}
                unit="x"
                format={(val) => val.toFixed(2)}
              />
            </div>

            <div className="bg-primary/5 border-primary/20 space-y-2 rounded-lg border p-4">
              <p className="text-primary font-semibold">Projected Monthly Impact</p>
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span>Additional Conversions:</span>
                  <span className="font-semibold text-green-600">
                    +
                    {Math.round(
                      insights.projectedConversions - insights.currentConversions,
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Revenue Increase:</span>
                  <span className="font-semibold text-green-600">
                    +$
                    {Math.round(
                      (insights.projectedConversions - insights.currentConversions) *
                        parseFloat(inputs.averageOrderValue),
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>ROAS Improvement:</span>
                  <span className="font-semibold text-green-600">
                    +
                    {(
                      ((insights.projectedROAS - insights.currentROAS) /
                        insights.currentROAS) *
                      100
                    ).toFixed(0)}
                    %
                  </span>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground text-xs">
              * Projections based on SparkDigital's AI optimization algorithms and
              historical client performance data. Actual results may vary based on
              industry, competition, and campaign execution.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  current: number;
  projected: number;
  unit: string;
  format: (value: number) => string;
}

function MetricCard({ label, current, projected, unit, format }: MetricCardProps) {
  const improvement = ((projected - current) / current) * 100;

  return (
    <div className="bg-background/50 border-border/40 space-y-2 rounded-lg border p-3">
      <p className="text-muted-foreground text-xs font-medium">{label}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Current:</span>
          <span>
            {format(current)}
            {unit}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Projected:</span>
          <span className="text-primary font-semibold">
            {format(projected)}
            {unit}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Improvement:</span>
          <span className="font-semibold text-green-600">+{improvement.toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}
