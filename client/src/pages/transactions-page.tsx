import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Receipt,
  Filter,
  Search,
  Utensils,
  Car,
  Gamepad2,
  ShoppingBag,
  FileText,
  Heart,
  GraduationCap,
  PiggyBank,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Loader2,
  Calendar,
} from "lucide-react";
import type { Transaction, ExpenseCategory } from "@shared/schema";

const categories: { value: ExpenseCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "food", label: "Food & Dining", icon: Utensils },
  { value: "transport", label: "Transportation", icon: Car },
  { value: "entertainment", label: "Entertainment", icon: Gamepad2 },
  { value: "shopping", label: "Shopping", icon: ShoppingBag },
  { value: "bills", label: "Bills & Utilities", icon: FileText },
  { value: "health", label: "Health", icon: Heart },
  { value: "education", label: "Education", icon: GraduationCap },
  { value: "savings", label: "Savings", icon: PiggyBank },
  { value: "other", label: "Other", icon: MoreHorizontal },
];

const transactionSchema = z.object({
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: "Amount must be a positive number",
  }),
  category: z.string().min(1, "Please select a category"),
  note: z.string().min(3, "Note must be at least 3 characters (required for tracking)"),
  type: z.enum(["expense", "income"]),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

export default function TransactionsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const { toast } = useToast();

  const form = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: "",
      category: "",
      note: "",
      type: "expense",
    },
  });

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: TransactionFormData) => {
      const res = await apiRequest("POST", "/api/transactions", {
        amount: data.amount,
        category: data.category,
        note: data.note,
        type: data.type,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Transaction recorded!",
        description: "Your transaction has been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save transaction",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredTransactions = transactions?.filter((t) => {
    const matchesSearch =
      t.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || t.category === filterCategory;
    const matchesType = filterType === "all" || t.type === filterType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const getCategoryIcon = (category: string) => {
    const cat = categories.find((c) => c.value === category);
    return cat?.icon || MoreHorizontal;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      food: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
      transport: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      entertainment: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
      shopping: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
      bills: "bg-red-500/10 text-red-600 dark:text-red-400",
      health: "bg-green-500/10 text-green-600 dark:text-green-400",
      education: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
      savings: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      other: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
    };
    return colors[category] || colors.other;
  };

  const totalExpenses = filteredTransactions
    ?.filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
  
  const totalIncome = filteredTransactions
    ?.filter((t) => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">Track and manage your expenses</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-transaction">
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New Transaction</DialogTitle>
              <DialogDescription>
                Record a new transaction. Notes are mandatory to help you track your spending.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant={field.value === "expense" ? "default" : "outline"}
                          className={field.value === "expense" ? "bg-destructive" : ""}
                          onClick={() => field.onChange("expense")}
                          data-testid="button-type-expense"
                        >
                          <TrendingDown className="mr-2 h-4 w-4" />
                          Expense
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === "income" ? "default" : "outline"}
                          className={field.value === "income" ? "bg-success" : ""}
                          onClick={() => field.onChange("income")}
                          data-testid="button-type-income"
                        >
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Income
                        </Button>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          data-testid="input-amount"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                              <div className="flex items-center gap-2">
                                <cat.icon className="h-4 w-4" />
                                {cat.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Note (Required)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What was this transaction for?"
                          className="resize-none"
                          data-testid="input-note"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createMutation.isPending}
                  data-testid="button-save-transaction"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Transaction"
                  )}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-heading font-bold text-success tabular-nums">
                  ${totalIncome.toFixed(2)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-heading font-bold text-destructive tabular-nums">
                  ${totalExpenses.toFixed(2)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Net Balance</p>
                <p className={`text-2xl font-heading font-bold tabular-nums ${
                  totalIncome - totalExpenses >= 0 ? "text-success" : "text-destructive"
                }`}>
                  ${(totalIncome - totalExpenses).toFixed(2)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Receipt className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-filter-category">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[140px]" data-testid="select-filter-type">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            {filteredTransactions?.length || 0} transactions found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : filteredTransactions?.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-heading font-semibold text-foreground mb-1">
                No transactions found
              </h3>
              <p className="text-muted-foreground mb-4">
                {transactions?.length === 0
                  ? "Start tracking your expenses by adding a transaction"
                  : "Try adjusting your search or filters"}
              </p>
              {transactions?.length === 0 && (
                <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-transaction">
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Transaction
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions?.map((transaction) => {
                const Icon = getCategoryIcon(transaction.category);
                return (
                  <div
                    key={transaction.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover-elevate transition-all"
                    data-testid={`transaction-row-${transaction.id}`}
                  >
                    <div className={`w-12 h-12 rounded-xl ${getCategoryColor(transaction.category)} flex items-center justify-center`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-foreground capitalize">{transaction.category}</p>
                        <Badge variant="outline" className="text-xs">
                          {transaction.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{transaction.note}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-lg font-heading font-bold tabular-nums ${
                          transaction.type === "income" ? "text-success" : "text-foreground"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}$
                        {parseFloat(transaction.amount).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end">
                        <Calendar className="h-3 w-3" />
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
