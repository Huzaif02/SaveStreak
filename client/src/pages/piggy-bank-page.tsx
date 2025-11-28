import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  PiggyBank,
  Plus,
  TrendingUp,
  Gift,
  Calendar,
  Sparkles,
  Coins,
  Loader2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import type { PiggyBank as PiggyBankType, PiggyDeposit } from "@shared/schema";

const depositSchema = z.object({
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: "Amount must be a positive number",
  }),
});

type DepositFormData = z.infer<typeof depositSchema>;

export default function PiggyBankPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<DepositFormData>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: "",
    },
  });

  const { data: piggyBank, isLoading: piggyLoading } = useQuery<PiggyBankType>({
    queryKey: ["/api/piggy-bank"],
  });

  const { data: deposits, isLoading: depositsLoading } = useQuery<PiggyDeposit[]>({
    queryKey: ["/api/piggy-bank/deposits"],
  });

  const depositMutation = useMutation({
    mutationFn: async (data: DepositFormData) => {
      const res = await apiRequest("POST", "/api/piggy-bank/deposit", {
        amount: data.amount,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/piggy-bank"] });
      queryClient.invalidateQueries({ queryKey: ["/api/piggy-bank/deposits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Deposit successful!",
        description: "Your savings are growing. Keep it up!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Deposit failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const balance = parseFloat(piggyBank?.balance || "0");
  const totalDeposited = parseFloat(piggyBank?.totalDeposited || "0");
  const rewardsEarned = parseFloat(piggyBank?.rewardsEarned || "0");
  const savingsGoal = 1000;
  const progressPercent = (balance / savingsGoal) * 100;

  const dailyInterestRate = 0.001;
  const estimatedMonthlyReward = balance * dailyInterestRate * 30;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Piggy Bank</h1>
          <p className="text-muted-foreground">Save money and earn time-based rewards</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-deposit">
              <Plus className="mr-2 h-4 w-4" />
              Make Deposit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add to Piggy Bank</DialogTitle>
              <DialogDescription>
                Deposit money to earn time-based rewards. The longer you save, the more you earn!
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => depositMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deposit Amount ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          data-testid="input-deposit-amount"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Sparkles className="h-4 w-4 text-reward" />
                    <span>Earn 0.1% daily interest on your savings</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Gift className="h-4 w-4 text-primary" />
                    <span>Bonus rewards for consistent saving streaks</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={depositMutation.isPending}
                  data-testid="button-confirm-deposit"
                >
                  {depositMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Depositing...
                    </>
                  ) : (
                    <>
                      <Coins className="mr-2 h-4 w-4" />
                      Add to Piggy Bank
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Main Piggy Bank Display */}
      <Card className="bg-gradient-to-br from-primary/5 via-primary/10 to-trust/5 overflow-hidden">
        <CardContent className="pt-8 pb-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Piggy Icon with Balance Ring */}
            <div className="relative">
              <div className="w-48 h-48 relative">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="hsl(var(--muted))"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.min(progressPercent, 100) * 2.83} 283`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center animate-pulse-glow">
                    <PiggyBank className="w-16 h-16 text-primary" />
                  </div>
                </div>
              </div>
              {deposits && deposits.length > 0 && (
                <div className="absolute -right-2 -top-2 w-8 h-8 rounded-full bg-reward flex items-center justify-center animate-coin-drop">
                  <Coins className="w-4 h-4 text-reward-foreground" />
                </div>
              )}
            </div>

            {/* Balance Info */}
            <div className="flex-1 text-center md:text-left">
              {piggyLoading ? (
                <Skeleton className="h-16 w-48 mx-auto md:mx-0" />
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-2">Current Balance</p>
                  <p className="text-5xl font-heading font-bold text-primary tabular-nums mb-4" data-testid="text-piggy-total-balance">
                    ${balance.toFixed(2)}
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4">
                    <div className="flex items-center gap-2 bg-card/80 px-4 py-2 rounded-lg">
                      <ArrowUpRight className="h-4 w-4 text-success" />
                      <span className="text-sm">
                        <span className="text-muted-foreground">Deposited:</span>{" "}
                        <span className="font-semibold tabular-nums">${totalDeposited.toFixed(2)}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-card/80 px-4 py-2 rounded-lg">
                      <Gift className="h-4 w-4 text-reward" />
                      <span className="text-sm">
                        <span className="text-muted-foreground">Rewards:</span>{" "}
                        <span className="font-semibold text-reward tabular-nums">${rewardsEarned.toFixed(2)}</span>
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-heading font-bold text-2xl tabular-nums">
                  {Math.min(progressPercent, 100).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">of ${savingsGoal}</span>
              </div>
              <Progress value={Math.min(progressPercent, 100)} className="h-3" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-reward/5 to-reward/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-reward" />
              Estimated Monthly Reward
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-reward tabular-nums">
              +${estimatedMonthlyReward.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Based on current balance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Daily Interest Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-success tabular-nums">0.1%</p>
            <p className="text-sm text-muted-foreground mt-1">Compounds daily</p>
          </CardContent>
        </Card>
      </div>

      {/* Deposit History */}
      <Card>
        <CardHeader>
          <CardTitle>Deposit History</CardTitle>
          <CardDescription>Your recent contributions to the piggy bank</CardDescription>
        </CardHeader>
        <CardContent>
          {depositsLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : deposits?.length === 0 ? (
            <div className="text-center py-12">
              <PiggyBank className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-heading font-semibold text-foreground mb-1">
                No deposits yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Start building your savings by making your first deposit
              </p>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-first-deposit">
                <Plus className="mr-2 h-4 w-4" />
                Make First Deposit
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {deposits?.map((deposit, index) => (
                <div
                  key={deposit.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 animate-slide-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                  data-testid={`deposit-item-${deposit.id}`}
                >
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Coins className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">Deposit</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(deposit.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <p className="text-lg font-heading font-bold text-success tabular-nums">
                    +${parseFloat(deposit.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
