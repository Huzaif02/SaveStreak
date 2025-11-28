import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Brain,
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Lightbulb,
  PieChart,
  BarChart3,
  Loader2,
  Zap,
} from "lucide-react";
import type { Transaction, AiAnalysis } from "@shared/schema";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(210 14% 45%)",
];

export default function InsightsPage() {
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: aiAnalysis, isLoading: analysisLoading } = useQuery<AiAnalysis>({
    queryKey: ["/api/ai-analysis"],
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      setIsAnalyzing(true);
      const res = await apiRequest("POST", "/api/ai-analysis");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-analysis"] });
      toast({
        title: "Analysis Complete!",
        description: "Your AI-powered spending insights are ready.",
      });
      setIsAnalyzing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
      setIsAnalyzing(false);
    },
  });

  const expenses = transactions?.filter((t) => t.type === "expense") || [];
  const totalExpenses = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalIncome = transactions
    ?.filter((t) => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const categoryBreakdown = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryBreakdown)
    .map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Number(value.toFixed(2)),
      percentage: ((value / totalExpenses) * 100).toFixed(1),
    }))
    .sort((a, b) => b.value - a.value);

  const topCategory = pieData[0];
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  const parseAnalysis = (text: string | undefined) => {
    if (!text) return [];
    return text.split("\n").filter((line) => line.trim().length > 0);
  };

  const parseRecommendations = (text: string | undefined) => {
    if (!text) return [];
    return text.split("\n").filter((line) => line.trim().length > 0);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
            <Brain className="h-8 w-8 text-trust" />
            AI Insights
          </h1>
          <p className="text-muted-foreground">Intelligent spending analysis and recommendations</p>
        </div>
        <Button
          onClick={() => analyzeMutation.mutate()}
          disabled={isAnalyzing || !transactions?.length}
          data-testid="button-analyze"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate New Analysis
            </>
          )}
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Spending</p>
                <p className="text-2xl font-heading font-bold text-foreground tabular-nums">
                  ${totalExpenses.toFixed(2)}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-destructive/50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-heading font-bold text-success tabular-nums">
                  ${totalIncome.toFixed(2)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-success/50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Savings Rate</p>
                <p className={`text-2xl font-heading font-bold tabular-nums ${
                  savingsRate >= 20 ? "text-success" : savingsRate >= 0 ? "text-reward" : "text-destructive"
                }`}>
                  {savingsRate.toFixed(1)}%
                </p>
              </div>
              {savingsRate >= 20 ? (
                <CheckCircle2 className="h-8 w-8 text-success/50" />
              ) : (
                <AlertTriangle className="h-8 w-8 text-warning/50" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Top Category</p>
                <p className="text-2xl font-heading font-bold text-foreground capitalize">
                  {topCategory?.name || "-"}
                </p>
              </div>
              <PieChart className="h-8 w-8 text-trust/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Expense Breakdown
            </CardTitle>
            <CardDescription>Where your money is going</CardDescription>
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : expenses.length === 0 ? (
              <div className="text-center py-12">
                <PieChart className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No expense data yet</p>
                <p className="text-sm text-muted-foreground">Start tracking expenses to see your breakdown</p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={40}
                        paddingAngle={2}
                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                        labelLine={false}
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "Amount"]}
                      />
                      <Legend />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {pieData.slice(0, 5).map((item, index) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.name}</span>
                        <span className="tabular-nums">${item.value.toFixed(2)}</span>
                      </div>
                      <Progress
                        value={parseFloat(item.percentage)}
                        className="h-2"
                        style={{
                          ["--progress-background" as any]: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Analysis */}
        <Card className="bg-gradient-to-br from-trust/5 to-trust/10 border-trust/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-trust" />
              AI Analysis
            </CardTitle>
            <CardDescription>Powered by advanced AI to understand your spending patterns</CardDescription>
          </CardHeader>
          <CardContent>
            {analysisLoading || isAnalyzing ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin text-trust" />
                  <span className="text-muted-foreground">Analyzing your spending patterns...</span>
                </div>
                <Skeleton className="h-32 w-full" />
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-4">
                <div className="space-y-3">
                  {parseAnalysis(aiAnalysis.analysis).map((line, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-card/80"
                    >
                      <Zap className="h-4 w-4 text-trust mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground">{line}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Last analyzed: {new Date(aiAnalysis.createdAt).toLocaleString()}
                </p>
              </div>
            ) : (
              <div className="text-center py-8">
                <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="font-heading font-semibold text-foreground mb-2">No Analysis Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Generate an AI analysis to get personalized insights about your spending
                </p>
                <Button
                  onClick={() => analyzeMutation.mutate()}
                  disabled={!transactions?.length}
                  data-testid="button-first-analysis"
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Analysis
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-reward" />
            Smart Recommendations
          </CardTitle>
          <CardDescription>Personalized tips to improve your finances</CardDescription>
        </CardHeader>
        <CardContent>
          {analysisLoading || isAnalyzing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : aiAnalysis?.recommendations ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parseRecommendations(aiAnalysis.recommendations).map((rec, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 hover-elevate transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-reward/10 flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="h-4 w-4 text-reward" />
                  </div>
                  <p className="text-sm text-foreground">{rec}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Generate an AI analysis to receive personalized recommendations</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Health Score */}
      <Card className="bg-gradient-to-r from-primary/5 via-trust/5 to-reward/5">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-32 h-32 relative">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="hsl(var(--muted))"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={savingsRate >= 20 ? "hsl(var(--success))" : savingsRate >= 0 ? "hsl(var(--reward))" : "hsl(var(--destructive))"}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.max(0, Math.min(100, savingsRate * 5)) * 2.83} 283`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className={`text-3xl font-heading font-bold ${
                      savingsRate >= 20 ? "text-success" : savingsRate >= 0 ? "text-reward" : "text-destructive"
                    }`}>
                      {savingsRate >= 20 ? "A" : savingsRate >= 10 ? "B" : savingsRate >= 0 ? "C" : "D"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-heading font-bold text-foreground mb-2">
                Financial Health Score
              </h3>
              <p className="text-muted-foreground mb-4">
                {savingsRate >= 20
                  ? "Excellent! You're saving more than 20% of your income. Keep it up!"
                  : savingsRate >= 10
                  ? "Good job! You're on the right track. Try to increase your savings rate."
                  : savingsRate >= 0
                  ? "You're spending most of what you earn. Consider cutting back on some expenses."
                  : "Warning: You're spending more than you earn. Review your expenses immediately."}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                <Badge variant={savingsRate >= 20 ? "default" : "secondary"}>
                  {savingsRate >= 20 ? "Excellent Saver" : savingsRate >= 0 ? "Room to Improve" : "Needs Attention"}
                </Badge>
                <Badge variant="outline">{expenses.length} expenses tracked</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
