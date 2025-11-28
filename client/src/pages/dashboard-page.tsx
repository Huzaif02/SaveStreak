import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Trophy,
  Target,
  ArrowRight,
  Receipt,
  Flame,
  Star,
  Sparkles,
} from "lucide-react";
import type { Transaction, PiggyBank as PiggyBankType, UserAchievement } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: piggyBank, isLoading: piggyLoading } = useQuery<PiggyBankType>({
    queryKey: ["/api/piggy-bank"],
  });

  const { data: achievements, isLoading: achievementsLoading } = useQuery<UserAchievement[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: leaderboard } = useQuery<{ username: string; score: number; rank: number }[]>({
    queryKey: ["/api/leaderboard"],
  });

  const recentTransactions = transactions?.slice(0, 5) || [];
  const totalExpenses = transactions
    ?.filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
  const totalIncome = transactions
    ?.filter((t) => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
  const netSavings = totalIncome - totalExpenses;

  const userRank = leaderboard?.find((l) => l.username === user?.username)?.rank || 0;
  const savingsGoal = 1000;
  const savingsProgress = piggyBank ? (parseFloat(piggyBank.balance) / savingsGoal) * 100 : 0;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      food: "bg-orange-500",
      transport: "bg-blue-500",
      entertainment: "bg-purple-500",
      shopping: "bg-pink-500",
      bills: "bg-red-500",
      health: "bg-green-500",
      education: "bg-cyan-500",
      savings: "bg-emerald-500",
      other: "bg-gray-500",
    };
    return colors[category] || "bg-gray-500";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-heading font-bold text-foreground">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-muted-foreground">Here's your financial overview for today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Balance */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Net Balance</CardTitle>
            {netSavings >= 0 ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p
                className={`text-2xl font-heading font-bold tabular-nums ${
                  netSavings >= 0 ? "text-success" : "text-destructive"
                }`}
                data-testid="text-net-balance"
              >
                ${Math.abs(netSavings).toFixed(2)}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {netSavings >= 0 ? "You're in the green!" : "Review your expenses"}
            </p>
          </CardContent>
        </Card>

        {/* Piggy Bank */}
        <Card className="card-hover bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Piggy Bank</CardTitle>
            <PiggyBank className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {piggyLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-2xl font-heading font-bold text-primary tabular-nums" data-testid="text-piggy-balance">
                ${parseFloat(piggyBank?.balance || "0").toFixed(2)}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              +${parseFloat(piggyBank?.rewardsEarned || "0").toFixed(2)} rewards
            </p>
          </CardContent>
        </Card>

        {/* Score */}
        <Card className="card-hover bg-gradient-to-br from-reward/5 to-reward/10">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Your Score</CardTitle>
            <Star className="h-4 w-4 text-reward" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-reward tabular-nums" data-testid="text-user-score">
              {user?.score.toLocaleString() || 0}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Rank #{userRank || "-"} on leaderboard
            </p>
          </CardContent>
        </Card>

        {/* Streak */}
        <Card className="card-hover bg-gradient-to-br from-trust/5 to-trust/10">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Streak</CardTitle>
            <Flame className="h-4 w-4 text-trust animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-trust tabular-nums" data-testid="text-user-streak">
              {user?.streak || 0} days
            </p>
            <p className="text-xs text-muted-foreground mt-1">Keep the streak going!</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Recent Transactions
              </CardTitle>
              <CardDescription>Your latest financial activities</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/transactions" data-testid="link-view-all-transactions">
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {transactionsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No transactions yet</p>
                <Button className="mt-4" asChild>
                  <Link href="/transactions" data-testid="link-add-first-transaction">
                    Add Your First Transaction
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 animate-slide-in"
                    data-testid={`transaction-item-${transaction.id}`}
                  >
                    <div className={`w-1 h-12 rounded-full ${getCategoryColor(transaction.category)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate capitalize">
                        {transaction.category}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">{transaction.note}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold tabular-nums ${
                          transaction.type === "income" ? "text-success" : "text-foreground"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}$
                        {parseFloat(transaction.amount).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Savings Goal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Savings Goal
            </CardTitle>
            <CardDescription>Progress toward $1,000</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <div className="w-32 h-32 mx-auto relative">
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
                    stroke="hsl(var(--primary))"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${savingsProgress * 2.83} 283`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-heading font-bold text-foreground tabular-nums">
                      {Math.min(savingsProgress, 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Saved</span>
                <span className="font-semibold tabular-nums">
                  ${parseFloat(piggyBank?.balance || "0").toFixed(2)}
                </span>
              </div>
              <Progress value={Math.min(savingsProgress, 100)} className="h-2" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Goal</span>
                <span className="font-semibold tabular-nums">${savingsGoal.toFixed(2)}</span>
              </div>
            </div>

            <Button className="w-full" asChild>
              <Link href="/piggy-bank" data-testid="link-deposit-more">
                <Sparkles className="mr-2 h-4 w-4" />
                Deposit More
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Achievements Preview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-reward" />
              Recent Achievements
            </CardTitle>
            <CardDescription>Your latest accomplishments</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/achievements" data-testid="link-view-all-achievements">
              View All
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {achievementsLoading ? (
            <div className="flex gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="w-16 h-16 rounded-full" />
              ))}
            </div>
          ) : achievements?.length === 0 ? (
            <div className="text-center py-6">
              <Trophy className="mx-auto h-10 w-10 text-muted-foreground/50 mb-2" />
              <p className="text-muted-foreground">Start saving to earn achievements!</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-4">
              {achievements?.slice(0, 6).map((achievement) => (
                <div
                  key={achievement.id}
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-reward/20 to-reward/40 border-2 border-reward flex items-center justify-center animate-scale-pulse"
                  title={achievement.achievementType.replace(/_/g, " ")}
                  data-testid={`achievement-badge-${achievement.achievementType}`}
                >
                  <Trophy className="w-8 h-8 text-reward" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
