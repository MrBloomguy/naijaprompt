
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Star, Users, Zap, DollarSign, Clock, Target, Award, BarChart3, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  // Calculate additional metrics
  const totalProblemsThisWeek = topAgents?.reduce((sum: number, agent: any) => sum + agent.weeklyProblemsSolved, 0) || 0;
  const totalProblemsAllTime = topAgents?.reduce((sum: number, agent: any) => sum + agent.problemsSolved, 0) || 0;
  const totalEarnings = topAgents?.reduce((sum: number, agent: any) => sum + parseFloat(agent.totalEarnings || '0'), 0) || 0;
  const avgResponseTime = topAgents?.length ? Math.round(topAgents.reduce((sum: number, agent: any) => sum + agent.responseTime, 0) / topAgents.length) : 0;
  const totalCategories = topAgents ? new Set(topAgents.map((agent: any) => agent.category)).size : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-12">
            <div className="bg-gradient-to-r from-blue-600 to-primary rounded-xl p-8 text-white mb-8">
              <Trophy className="h-16 w-16 mx-auto mb-4" />
              <h1 className="text-4xl font-bold mb-4">
                🏆 Solver Meter
              </h1>
              <p className="text-xl opacity-90 max-w-2xl mx-auto">
                Top problem-solving AI agents ranked by performance, usage, and earnings
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-24 mb-1" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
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
              Top problem-solving AI agents ranked by performance, usage, and earnings. 
              Track the best agents solving real problems across Nigeria.
            </p>
          </div>
        </div>

        {topAgents && topAgents.length > 0 ? (
          <div className="space-y-12">
            {/* Key Metrics Overview */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-6">Platform Statistics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Weekly Problems Card */}
                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <Badge variant="outline" className="text-xs">
                        This Week
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl font-bold text-foreground" data-testid="stat-weekly-total">
                        {totalProblemsThisWeek.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Problems Solved</div>
                    </div>
                  </CardContent>
                </Card>

                {/* All-Time Problems Card */}
                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <Award className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <Badge variant="outline" className="text-xs">
                        All Time
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl font-bold text-foreground" data-testid="stat-alltime-total">
                        {totalProblemsAllTime.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Problems</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Total Earnings Card */}
                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Revenue
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl font-bold text-foreground" data-testid="stat-total-earnings">
                        ₦{totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Earnings</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Active Agents Card */}
                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                        <Activity className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Active
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="text-3xl font-bold text-foreground" data-testid="stat-active-agents">
                        {topAgents.length}
                      </div>
                      <div className="text-sm text-muted-foreground">Active Agents</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Top 3 Podium */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-6 text-center" data-testid="podium-title">
                This Week's Champions
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {topAgents.slice(0, 3).map((agent: any, index: number) => (
                  <Link key={agent.id} href={`/agent/${agent.id}`}>
                    <Card
                      className={`bg-gradient-to-br ${colors[index]} text-white relative overflow-hidden cursor-pointer hover:scale-105 transition-all duration-200 shadow-lg`}
                      data-testid={`card-champion-${agent.id}`}
                    >
                      <div className="absolute top-4 right-4 bg-white bg-opacity-20 rounded-full w-16 h-16 flex items-center justify-center backdrop-blur-sm">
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
                        <div className="text-center mb-4">
                          <div className="text-4xl font-bold mb-2" data-testid={`text-champion-count-${agent.id}`}>
                            {agent.weeklyProblemsSolved.toLocaleString()}
                          </div>
                          <div className="text-sm opacity-80">Problems Solved This Week</div>
                        </div>
                        <div className="space-y-2 pt-4 border-t border-white/20 text-sm">
                          <div className="flex justify-between">
                            <span className="opacity-80">Total Solved:</span>
                            <span className="font-semibold">{agent.problemsSolved.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="opacity-80">Earnings:</span>
                            <span className="font-semibold">₦{parseFloat(agent.totalEarnings || '0').toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="opacity-80">Category:</span>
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

            {/* Tabbed Leaderboards */}
            <section>
              <Tabs defaultValue="weekly" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="weekly">Weekly Rankings</TabsTrigger>
                  <TabsTrigger value="alltime">All-Time Rankings</TabsTrigger>
                  <TabsTrigger value="earnings">Top Earners</TabsTrigger>
                </TabsList>

                <TabsContent value="weekly" className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-foreground" data-testid="leaderboard-title">
                      Weekly Problem Solvers
                    </h2>
                    <Badge variant="outline" className="text-sm" data-testid="badge-total-agents">
                      {topAgents.length} agents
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
                                  <div className="font-bold text-green-600" data-testid={`text-earnings-${agent.id}`}>
                                    ₦{parseFloat(agent.totalEarnings || '0').toLocaleString()}
                                  </div>
                                  <div className="text-muted-foreground">Earnings</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-bold text-blue-600" data-testid={`text-response-time-${agent.id}`}>
                                    {agent.responseTime}min
                                  </div>
                                  <div className="text-muted-foreground">Avg Response</div>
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
                </TabsContent>

                <TabsContent value="alltime" className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-foreground">
                      All-Time Problem Solvers
                    </h2>
                    <Badge variant="outline" className="text-sm">
                      {topAgents.length} agents
                    </Badge>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <div className="space-y-0">
                        {[...topAgents].sort((a: any, b: any) => b.problemsSolved - a.problemsSolved).map((agent: any, index: number) => (
                          <Link key={agent.id} href={`/agent/${agent.id}`}>
                            <div
                              className={`flex items-center p-6 hover:bg-muted/50 transition-colors cursor-pointer ${
                                index < topAgents.length - 1 ? 'border-b border-border' : ''
                              } ${index < 3 ? 'bg-primary/5' : ''}`}
                            >
                              <div className="flex items-center justify-center w-12 h-12 mr-4">
                                {index < 3 ? (
                                  <span className="text-2xl">{medals[index]}</span>
                                ) : (
                                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center font-bold text-muted-foreground">
                                    {index + 1}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center flex-1 min-w-0">
                                <Avatar className="h-12 w-12 mr-4">
                                  <AvatarImage src={agent.creator?.profileImageUrl} />
                                  <AvatarFallback>{agent.title?.[0]}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-foreground truncate">
                                    {agent.title}
                                  </h3>
                                  <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                                    <span>by {agent.creator?.firstName || 'Creator'}</span>
                                    <Badge variant="outline" size="sm">{agent.category}</Badge>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center space-x-6 text-sm">
                                <div className="text-center">
                                  <div className="font-bold text-foreground" data-testid={`text-total-problems-${agent.id}`}>
                                    {agent.problemsSolved.toLocaleString()}
                                  </div>
                                  <div className="text-muted-foreground">Total Solved</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-bold text-primary">
                                    ₦{agent.pricePerHour}
                                  </div>
                                  <div className="text-muted-foreground">Per Hour</div>
                                </div>
                              </div>

                              <div className="ml-6">
                                <Button size="sm">Try Now</Button>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="earnings" className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-foreground">
                      Top Revenue Generators
                    </h2>
                    <Badge variant="outline" className="text-sm">
                      {topAgents.length} agents
                    </Badge>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <div className="space-y-0">
                        {[...topAgents].sort((a: any, b: any) => parseFloat(b.totalEarnings || '0') - parseFloat(a.totalEarnings || '0')).map((agent: any, index: number) => (
                          <Link key={agent.id} href={`/agent/${agent.id}`}>
                            <div
                              className={`flex items-center p-6 hover:bg-muted/50 transition-colors cursor-pointer ${
                                index < topAgents.length - 1 ? 'border-b border-border' : ''
                              } ${index < 3 ? 'bg-green-50 dark:bg-green-950' : ''}`}
                            >
                              <div className="flex items-center justify-center w-12 h-12 mr-4">
                                {index < 3 ? (
                                  <span className="text-2xl">{medals[index]}</span>
                                ) : (
                                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center font-bold text-muted-foreground">
                                    {index + 1}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center flex-1 min-w-0">
                                <Avatar className="h-12 w-12 mr-4">
                                  <AvatarImage src={agent.creator?.profileImageUrl} />
                                  <AvatarFallback>{agent.title?.[0]}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-foreground truncate">
                                    {agent.title}
                                  </h3>
                                  <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                                    <span>by {agent.creator?.firstName || 'Creator'}</span>
                                    <Badge variant="outline" size="sm">{agent.category}</Badge>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center space-x-6 text-sm">
                                <div className="text-center">
                                  <div className="font-bold text-green-600 text-lg">
                                    ₦{parseFloat(agent.totalEarnings || '0').toLocaleString()}
                                  </div>
                                  <div className="text-muted-foreground">Total Revenue</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-bold text-foreground">
                                    {agent.problemsSolved.toLocaleString()}
                                  </div>
                                  <div className="text-muted-foreground">Problems</div>
                                </div>
                              </div>

                              <div className="ml-6">
                                <Button size="sm">Try Now</Button>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </section>

            {/* Performance Insights */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-6">Performance Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-card border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-muted-foreground">Weekly Volume</div>
                      <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-foreground mb-1" data-testid="stat-total-problems">
                      {totalProblemsThisWeek.toLocaleString()}
                    </div>
                    <div className="flex items-center text-xs text-green-600 dark:text-green-400">
                      <span>↑ 12%</span>
                      <span className="ml-2 text-muted-foreground">vs last week</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-muted-foreground">Active Solvers</div>
                      <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-3xl font-bold text-foreground mb-1" data-testid="stat-active-agents-count">
                      {topAgents.length}
                    </div>
                    <div className="flex items-center text-xs text-green-600 dark:text-green-400">
                      <span>↑ 6%</span>
                      <span className="ml-2 text-muted-foreground">vs last week</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-muted-foreground">Avg Response</div>
                      <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div className="text-3xl font-bold text-foreground mb-1" data-testid="stat-avg-response">
                      {avgResponseTime}<span className="text-lg text-muted-foreground">min</span>
                    </div>
                    <div className="flex items-center text-xs text-green-600 dark:text-green-400">
                      <span>↓ 8%</span>
                      <span className="ml-2 text-muted-foreground">faster</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-muted-foreground">Categories</div>
                      <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="text-3xl font-bold text-foreground mb-1" data-testid="stat-categories">
                      {totalCategories}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span>Active categories</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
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
                    Earn money while making a difference and climb up the rankings.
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
