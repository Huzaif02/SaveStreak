import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  Trophy,
  Award,
  Brain,
  LogOut,
  Flame,
  Smartphone,
  Settings,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: Receipt,
  },
  {
    title: "Send Payment",
    url: "/payment",
    icon: Smartphone,
  },
  {
    title: "Piggy Bank",
    url: "/piggy-bank",
    icon: PiggyBank,
  },
  {
    title: "Leaderboard",
    url: "/leaderboard",
    icon: Trophy,
  },
  {
    title: "Achievements",
    url: "/achievements",
    icon: Award,
  },
  {
    title: "AI Insights",
    url: "/insights",
    icon: Brain,
  },
  {
    title: "Account",
    url: "/account",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-3" data-testid="link-home">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <PiggyBank className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg text-sidebar-foreground">SaveStreak</h1>
            <p className="text-xs text-muted-foreground">Gamified Finance</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* Streak Display */}
        {user && (
          <div className="mx-4 mb-4 p-4 rounded-xl bg-gradient-to-r from-reward/20 to-reward/10 border border-reward/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-reward/20 flex items-center justify-center animate-pulse-glow">
                <Flame className="w-6 h-6 text-reward" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-heading font-bold text-gradient-gold tabular-nums">
                  {user.streak} days
                </p>
              </div>
            </div>
          </div>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    tooltip={item.title}
                  >
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {user && (
          <div className="space-y-3">
            {/* User Profile */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent/50">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sidebar-foreground truncate">{user.name}</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {user.score.toLocaleString()} pts
                </p>
              </div>
            </div>

            {/* Logout Button */}
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
