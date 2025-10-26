import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Star, Users, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SolverMeter() {
  const { data: topAgents, isLoading } = useQuery({
    queryKey: ["/api/solver-meter", { limit: 50 }],
  });

  const medals = ['🥇', '🥈', '🥉'];
  const colors = [
    'from-yellow-400 to-yellow-500',
    'from-gray-400 to-gray-500',
    'from-orange-400 to-orange-500'
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-12">
            <div className="bg-gradient-to-r from-blue-600 to-primary rounded-xl p-8 text-white mb-8">
              <Trophy className="h-16 w-16 mx-auto mb-4" />
              <h1 className="text-4xl font-bold mb-4" data-testid="solver-meter-title">
                🏆 Solver Meter
              </h1>
              <p className="text-xl opacity-90 max-w-2xl mx-auto" data-testid="solver-meter-description">
                Top problem-solving AI agents this week. These agents have successfully helped the most users
                solve their challenges and achieve their goals.
              </p>
            </div>
          </div>

          <div className="mb-8">
            <Skeleton className="h-10 w-64 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-12 w-24 mb-2" />
                <Skeleton className="h-4 w-full" />
              </Card>
            ))}
          </div>

          <Card>
            <div className="p-6">
              <Skeleton className="h-8 w-48 mb-6" />
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border-b last:border-b-0">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-48 mb-2" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-gradient-to-r from-blue-600 to-primary rounded-xl p-8 text-white mb-8">
            <Trophy className="h-16 w-16 mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-4" data-testid="solver-meter-title">
              🏆 Solver Meter
            </h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto" data-testid="solver-meter-description">
              Top problem-solving AI agents this week. These agents have successfully helped the most users
              solve their challenges and achieve their goals.
            </p>
          </div>
        </div>

        {topAgents && topAgents.length > 0 ? (
          <div className="space-y-12">
            {/* Top 3 Podium */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-6 text-center" data-testid="podium-title">
                This Week's Champions
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {topAgents.slice(0, 3).map((agent: any, index: number) => (
                  <Link key={agent.id} href={`/agent/${agent.id}`}>
                    <Card
                      className={`bg-gradient-to-br ${colors[index]} text-white relative overflow-hidden cursor-pointer hover:scale-105 transition-all duration-200`}
                      data-testid={`card-champion-${agent.id}`}
                    >
                      <div className="absolute top-4 right-4 bg-white bg-opacity-20 rounded-full w-16 h-16 flex items-center justify-center">
                        <span className="text-3xl">{medals[index]}</span>
                      </div>
                      <CardContent className="p-6">
                        <div className="flex items-center mb-4">
                          <Avatar className="h-12 w-12 mr-3 border-2 border-white/20">
                            <AvatarImage src={agent.creator?.profileImageUrl} />
                            <AvatarFallback className="bg-white/20">{agent.title?.[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-bold" data-testid={`text-champion-title-${agent.id}`}>
                              {agent.title}
                            </h3>
                            <p className="text-sm opacity-80" data-testid={`text-champion-creator-${agent.id}`}>
                              by {agent.creator?.firstName || 'Creator'}
                            </p>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-4xl font-bold mb-2" data-testid={`text-champion-count-${agent.id}`}>
                            {agent.weeklyProblemsSolved.toLocaleString()}
                          </div>
                          <div className="text-sm opacity-80">Problems Solved This Week</div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/20 text-sm">
                          <div className="flex justify-between">
                            <span>Category:</span>
                            <Badge variant="secondary" className="bg-white/20 text-white border-white/20">
                              {agent.category}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            {/* Full Leaderboard */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground" data-testid="leaderboard-title">
                  Complete Leaderboard
                </h2>
                <Badge variant="outline" className="text-sm" data-testid="badge-total-agents">
                  {topAgents.length} active agents
                </Badge>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="space-y-0">
                    {topAgents.map((agent: any, index: number) => (
                      <Link key={agent.id} href={`/agent/${agent.id}`}>
                        <div
                          className={`flex items-center p-6 hover:bg-muted/50 transition-colors cursor-pointer ${
                            index < topAgents.length - 1 ? 'border-b border-border' : ''
                          } ${index < 3 ? 'bg-primary/5' : ''}`}
                          data-testid={`row-agent-${agent.id}`}
                        >
                          {/* Rank */}
                          <div className="flex items-center justify-center w-12 h-12 mr-4">
                            {index < 3 ? (
                              <span className="text-2xl">{medals[index]}</span>
                            ) : (
                              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center font-bold text-muted-foreground">
                                {index + 1}
                              </div>
                            )}
                          </div>

                          {/* Agent Info */}
                          <div className="flex items-center flex-1 min-w-0">
                            <Avatar className="h-12 w-12 mr-4">
                              <AvatarImage src={agent.creator?.profileImageUrl} />
                              <AvatarFallback>{agent.title?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-foreground truncate" data-testid={`text-agent-title-${agent.id}`}>
                                {agent.title}
                              </h3>
                              <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                                <span data-testid={`text-agent-creator-${agent.id}`}>
                                  by {agent.creator?.firstName || 'Creator'}
                                </span>
                                <Badge variant="outline" size="sm">
                                  {agent.category}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center space-x-6 text-sm">
                            <div className="text-center">
                              <div className="font-bold text-foreground" data-testid={`text-weekly-problems-${agent.id}`}>
                                {agent.weeklyProblemsSolved.toLocaleString()}
                              </div>
                              <div className="text-muted-foreground">This Week</div>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-foreground" data-testid={`text-total-problems-${agent.id}`}>
                                {agent.problemsSolved.toLocaleString()}
                              </div>
                              <div className="text-muted-foreground">Total</div>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-foreground" data-testid={`text-price-${agent.id}`}>
                                ₦{agent.pricePerHour}
                              </div>
                              <div className="text-muted-foreground">Per Hour</div>
                            </div>
                          </div>

                          {/* Try Button */}
                          <div className="ml-6">
                            <Button size="sm" data-testid={`button-try-${agent.id}`}>
                              Try Now
                            </Button>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Weekly Stats */}
            <section>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span data-testid="weekly-stats-title">This Week's Statistics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2" data-testid="stat-total-problems">
                        {topAgents.reduce((sum: number, agent: any) => sum + agent.weeklyProblemsSolved, 0).toLocaleString()}
                      </div>
                      <div className="text-muted-foreground">Total Problems Solved</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2" data-testid="stat-active-agents">
                        {topAgents.length}
                      </div>
                      <div className="text-muted-foreground">Active Agents</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-600 mb-2" data-testid="stat-avg-response">
                        {Math.round(topAgents.reduce((sum: number, agent: any) => sum + agent.responseTime, 0) / topAgents.length)}min
                      </div>
                      <div className="text-muted-foreground">Avg Response Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-2" data-testid="stat-categories">
                        {new Set(topAgents.map((agent: any) => agent.category)).size}
                      </div>
                      <div className="text-muted-foreground">Categories</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Call to Action */}
            <section>
              <Card className="bg-gradient-to-r from-primary/10 to-orange-500/10 border-primary/20">
                <CardContent className="p-8 text-center">
                  <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-foreground mb-4" data-testid="cta-title">
                    Want to Join the Leaderboard?
                  </h3>
                  <p className="text-muted-foreground mb-6 max-w-2xl mx-auto" data-testid="cta-description">
                    Create your own AI agent and start solving problems for users across Nigeria.
                    Earn money while making a difference.
                  </p>
                  <Link href="/creator-dashboard">
                    <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-create-agent">
                      Create Your Agent
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </section>
          </div>
        ) : (
          <div className="text-center py-16" data-testid="no-agents">
            <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-4">No Data Available</h2>
            <p className="text-muted-foreground mb-8">
              The leaderboard will be populated as agents start solving problems.
            </p>
            <Link href="/discover">
              <Button data-testid="button-discover-agents">Discover Agents</Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}