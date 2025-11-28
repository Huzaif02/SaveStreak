import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import DashboardPage from "@/pages/dashboard-page";
import TransactionsPage from "@/pages/transactions-page";
import PaymentPage from "@/pages/payment-page";
import PiggyBankPage from "@/pages/piggy-bank-page";
import LeaderboardPage from "@/pages/leaderboard-page";
import AchievementsPage from "@/pages/achievements-page";
import InsightsPage from "@/pages/insights-page";
import AccountPage from "@/pages/account-page";

function AppLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-2 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={() => (
        <AppLayout>
          <DashboardPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/transactions" component={() => (
        <AppLayout>
          <TransactionsPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/payment" component={() => (
        <AppLayout>
          <PaymentPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/piggy-bank" component={() => (
        <AppLayout>
          <PiggyBankPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/leaderboard" component={() => (
        <AppLayout>
          <LeaderboardPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/achievements" component={() => (
        <AppLayout>
          <AchievementsPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/insights" component={() => (
        <AppLayout>
          <InsightsPage />
        </AppLayout>
      )} />
      <ProtectedRoute path="/account" component={() => (
        <AppLayout>
          <AccountPage />
        </AppLayout>
      )} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="savestreak-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
