import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Trophy,
  Medal,
  Crown,
  Star,
  TrendingUp,
  Flame,
  Users,
} from "lucide-react";

type LeaderboardEntry = {
  id: number;
  username: string;
  score: number;
  streak: number;
  rank: number;
};

export default function LeaderboardPage() {
  const { user } = useAuth();

  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
  });

  const userEntry = leaderboard?.find((entry) => entry.username === user?.username);
  const topThree = leaderboard?.slice(0, 3) || [];
  const rest = leaderboard?.slice(3) || [];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />;
      default:
        return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30";
      case 2:
        return "from-gray-400/20 to-gray-400/5 border-gray-400/30";
      case 3:
        return "from-amber-600/20 to-amber-600/5 border-amber-600/30";
      default:
        return "";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Leaderboard</h1>
        <p className="text-muted-foreground">Compete with other savers and climb the ranks</p>
      </div>

      {/* User's Current Position */}
      {userEntry && (
        <Card className="bg-gradient-to-r from-primary/10 to-trust/10 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-2xl font-heading font-bold text-primary">#{userEntry.rank}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Your Current Position</p>
                <p className="text-lg font-heading font-bold text-foreground">{user?.username}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-heading font-bold text-primary tabular-nums">
                  {userEntry.score.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground justify-end">
                  <Flame className="h-3 w-3 text-reward" />
                  {userEntry.streak} day streak
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))
        ) : (
          topThree.map((entry, index) => {
            const displayOrder = [1, 0, 2];
            const orderIndex = displayOrder[index];
            const actualEntry = topThree[orderIndex];
            if (!actualEntry) return null;

            return (
              <Card
                key={actualEntry.id}
                className={`${
                  index === 1 ? "md:-mt-4" : ""
                } bg-gradient-to-b ${getRankColor(actualEntry.rank)} transition-all hover:scale-[1.02]`}
                data-testid={`leaderboard-top-${actualEntry.rank}`}
              >
                <CardContent className="pt-6 text-center">
                  <div className="mb-4">
                    {getRankIcon(actualEntry.rank)}
                  </div>
                  <Avatar className="w-16 h-16 mx-auto mb-3 ring-4 ring-offset-2 ring-offset-background ring-muted">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                      {actualEntry.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <p className="font-heading font-bold text-lg text-foreground mb-1">
                    {actualEntry.username}
                  </p>
                  <p className="text-3xl font-heading font-bold text-primary tabular-nums mb-2">
                    {actualEntry.score.toLocaleString()}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <Badge variant="secondary" className="gap-1">
                      <Flame className="h-3 w-3 text-reward" />
                      {actualEntry.streak} days
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Rest of Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Global Rankings
          </CardTitle>
          <CardDescription>
            {leaderboard?.length || 0} active savers competing
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : leaderboard?.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-heading font-semibold text-foreground mb-1">
                No rankings yet
              </h3>
              <p className="text-muted-foreground">
                Be the first to start saving and claim the top spot!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Header Row */}
              <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm text-muted-foreground font-medium">
                <div className="col-span-1">Rank</div>
                <div className="col-span-5">User</div>
                <div className="col-span-3 text-right">Score</div>
                <div className="col-span-3 text-right">Streak</div>
              </div>

              {leaderboard?.map((entry) => {
                const isCurrentUser = entry.username === user?.username;
                return (
                  <div
                    key={entry.id}
                    className={`grid grid-cols-12 gap-4 px-4 py-3 rounded-lg transition-all ${
                      isCurrentUser
                        ? "bg-primary/10 border border-primary/20"
                        : "bg-muted/30 hover-elevate"
                    }`}
                    data-testid={`leaderboard-row-${entry.rank}`}
                  >
                    <div className="col-span-1 flex items-center">
                      {entry.rank <= 3 ? (
                        getRankIcon(entry.rank)
                      ) : (
                        <span className="text-lg font-heading font-bold text-muted-foreground tabular-nums">
                          #{entry.rank}
                        </span>
                      )}
                    </div>
                    <div className="col-span-5 flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className={`${isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"} font-semibold`}>
                          {entry.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className={`font-semibold ${isCurrentUser ? "text-primary" : "text-foreground"}`}>
                          {entry.username}
                          {isCurrentUser && (
                            <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-3 flex items-center justify-end">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-reward" />
                        <span className="font-heading font-bold tabular-nums">
                          {entry.score.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="col-span-3 flex items-center justify-end">
                      <div className="flex items-center gap-1">
                        <Flame className={`h-4 w-4 ${entry.streak > 0 ? "text-reward" : "text-muted-foreground"}`} />
                        <span className="font-medium tabular-nums">
                          {entry.streak} {entry.streak === 1 ? "day" : "days"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-gradient-to-br from-reward/5 to-reward/10 border-reward/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-reward/20 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-6 w-6 text-reward" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-foreground mb-2">How to Climb the Ranks</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-reward" />
                  Record transactions daily to earn consistency points
                </li>
                <li className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-reward" />
                  Maintain your streak for bonus multipliers
                </li>
                <li className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-reward" />
                  Unlock achievements for massive score boosts
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
