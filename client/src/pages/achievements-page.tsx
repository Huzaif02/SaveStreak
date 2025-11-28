import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Trophy,
  Star,
  Flame,
  PiggyBank,
  Target,
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Calendar,
} from "lucide-react";
import type { UserAchievement, AchievementType } from "@shared/schema";

type AchievementDefinition = {
  type: AchievementType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  points: number;
  color: string;
};

const achievementDefinitions: AchievementDefinition[] = [
  {
    type: "first_save",
    title: "First Steps",
    description: "Made your first deposit to the piggy bank",
    icon: PiggyBank,
    points: 50,
    color: "from-emerald-500 to-green-600",
  },
  {
    type: "streak_3",
    title: "Getting Started",
    description: "Maintained a 3-day activity streak",
    icon: Flame,
    points: 100,
    color: "from-orange-500 to-red-500",
  },
  {
    type: "streak_7",
    title: "Week Warrior",
    description: "Maintained a 7-day activity streak",
    icon: Flame,
    points: 250,
    color: "from-orange-500 to-red-600",
  },
  {
    type: "streak_30",
    title: "Monthly Master",
    description: "Maintained a 30-day activity streak",
    icon: Calendar,
    points: 1000,
    color: "from-purple-500 to-indigo-600",
  },
  {
    type: "saved_100",
    title: "Century Saver",
    description: "Saved $100 in your piggy bank",
    icon: Target,
    points: 200,
    color: "from-blue-500 to-cyan-500",
  },
  {
    type: "saved_500",
    title: "Half Grand",
    description: "Saved $500 in your piggy bank",
    icon: TrendingUp,
    points: 500,
    color: "from-violet-500 to-purple-600",
  },
  {
    type: "saved_1000",
    title: "Millennial Goal",
    description: "Saved $1,000 in your piggy bank",
    icon: Trophy,
    points: 1000,
    color: "from-yellow-500 to-amber-600",
  },
  {
    type: "budget_master",
    title: "Budget Master",
    description: "Kept expenses under income for a full month",
    icon: Star,
    points: 750,
    color: "from-pink-500 to-rose-600",
  },
  {
    type: "consistent_saver",
    title: "Consistent Saver",
    description: "Made deposits in 3 consecutive weeks",
    icon: Award,
    points: 500,
    color: "from-teal-500 to-emerald-600",
  },
];

export default function AchievementsPage() {
  const { data: userAchievements, isLoading } = useQuery<UserAchievement[]>({
    queryKey: ["/api/achievements"],
  });

  const earnedTypes = new Set(userAchievements?.map((a) => a.achievementType) || []);
  const earnedCount = earnedTypes.size;
  const totalCount = achievementDefinitions.length;
  const progressPercent = (earnedCount / totalCount) * 100;

  const totalPoints = achievementDefinitions
    .filter((a) => earnedTypes.has(a.type))
    .reduce((sum, a) => sum + a.points, 0);

  const getEarnedDate = (type: string) => {
    const achievement = userAchievements?.find((a) => a.achievementType === type);
    return achievement?.earnedAt;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Achievements</h1>
        <p className="text-muted-foreground">Unlock badges and earn points for your saving milestones</p>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardContent className="pt-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 relative">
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
                      stroke="hsl(var(--reward))"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${progressPercent * 2.83} 283`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-reward" />
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-heading font-bold text-foreground mb-2">
                  {earnedCount} of {totalCount} Unlocked
                </h2>
                <Progress value={progressPercent} className="h-3 mb-3" />
                <p className="text-sm text-muted-foreground">
                  Keep saving to unlock more achievements and earn bonus points!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-reward/10 to-reward/5 border-reward/20">
          <CardContent className="pt-6 text-center">
            <Sparkles className="w-8 h-8 text-reward mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-1">Total Points Earned</p>
            <p className="text-4xl font-heading font-bold text-reward tabular-nums" data-testid="text-achievement-points">
              {totalPoints.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? [...Array(9)].map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))
          : achievementDefinitions.map((achievement) => {
              const isEarned = earnedTypes.has(achievement.type);
              const earnedDate = getEarnedDate(achievement.type);
              const Icon = achievement.icon;

              return (
                <Card
                  key={achievement.type}
                  className={`transition-all ${
                    isEarned
                      ? "bg-gradient-to-br " + achievement.color.replace("from-", "from-").replace("to-", "to-") + "/10 border-2"
                      : "opacity-60 grayscale"
                  }`}
                  data-testid={`achievement-card-${achievement.type}`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                          isEarned
                            ? `bg-gradient-to-br ${achievement.color} badge-shimmer`
                            : "bg-muted"
                        }`}
                      >
                        {isEarned ? (
                          <Icon className="w-8 h-8 text-white" />
                        ) : (
                          <Lock className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-heading font-bold text-foreground truncate">
                            {achievement.title}
                          </h3>
                          {isEarned && (
                            <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {achievement.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <Badge variant={isEarned ? "default" : "secondary"} className="gap-1">
                            <Star className="h-3 w-3" />
                            {achievement.points} pts
                          </Badge>
                          {isEarned && earnedDate && (
                            <span className="text-xs text-muted-foreground">
                              {new Date(earnedDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-reward" />
            Tips to Unlock More Achievements
          </CardTitle>
          <CardDescription>Here's how to make progress on locked achievements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
              <Flame className="h-5 w-5 text-orange-500 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Build Your Streak</p>
                <p className="text-sm text-muted-foreground">
                  Log in and record transactions every day to build your streak and unlock streak-based achievements.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
              <PiggyBank className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Save Consistently</p>
                <p className="text-sm text-muted-foreground">
                  Make regular deposits to your piggy bank to reach savings milestones and earn big bonuses.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
              <Target className="h-5 w-5 text-trust mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Track Everything</p>
                <p className="text-sm text-muted-foreground">
                  Record all your expenses with detailed notes to become a Budget Master.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
              <TrendingUp className="h-5 w-5 text-success mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Stay Under Budget</p>
                <p className="text-sm text-muted-foreground">
                  Keep your expenses lower than your income to prove your financial discipline.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
