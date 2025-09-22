import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Search, Star, Users, TrendingUp, Gift, Bot, Zap } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: featuredAgents } = useQuery({
    queryKey: ["/api/agents", { featured: true, limit: 2 }],
    retry: false,
  });

  const { data: recentAgents } = useQuery({
    queryKey: ["/api/agents", { limit: 4, sortBy: "newest" }],
    retry: false,
  });

  const { data: topAgents } = useQuery({
    queryKey: ["/api/solver-meter", { limit: 3 }],
    retry: false,
  });

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setLocation(`/discover?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-primary to-orange-500 text-primary-foreground py-3 px-4 text-center text-sm font-medium">
        <span data-testid="banner-text">🎉 ₦1,000 bonus for new users | Refer friends and earn ₦500 per signup!</span>
      </div>

      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Bot className="text-primary-foreground text-sm" />
                </div>
                <span className="text-xl font-bold text-foreground" data-testid="logo-text">AgentHub</span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">NG</span>
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="#discover" className="text-foreground hover:text-primary transition-colors" data-testid="nav-discover">Discover</a>
                <a href="#solver-meter" className="text-muted-foreground hover:text-primary transition-colors" data-testid="nav-solver-meter">Solver Meter</a>
                <a href="#creators" className="text-muted-foreground hover:text-primary transition-colors" data-testid="nav-creators">For Creators</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-signup"
              >
                Sign Up - 1,000 points bonus
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 to-orange-500/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6" data-testid="hero-title">
              Discover AI Agents
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="hero-description">
              Explore, find, and access your favorite AI agents. Built for Nigeria, priced in Naira.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-lg mx-auto">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search AI agents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Button onClick={handleSearch} className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-search">
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Agents */}
      {featuredAgents && featuredAgents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center mb-6">
            <Star className="text-primary mr-2" />
            <h2 className="text-2xl font-bold text-foreground" data-testid="featured-title">Featured</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {featuredAgents.map((agent: any, index: number) => (
              <Card 
                key={agent.id} 
                className={`p-6 text-white relative overflow-hidden cursor-pointer ${
                  index === 0 ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-gradient-to-r from-green-500 to-green-600'
                }`}
                onClick={() => window.location.href = "/api/login"}
                data-testid={`card-featured-${agent.id}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="bg-white bg-opacity-20 text-xs px-2 py-1 rounded-full">Featured</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2" data-testid={`text-agent-title-${agent.id}`}>{agent.title}</h3>
                    <p className="text-blue-100 text-sm mb-4" data-testid={`text-agent-description-${agent.id}`}>{agent.description}</p>
                    <Button 
                      variant="secondary" 
                      className="bg-white text-blue-600 hover:bg-blue-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = "/api/login";
                      }}
                      data-testid={`button-try-${agent.id}`}
                    >
                      TRY IT NOW
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <span data-testid={`text-problems-solved-${agent.id}`}>{agent.problemsSolved} problems solved</span>
                    <span data-testid={`text-price-${agent.id}`}>₦{agent.pricePerHour}/hr</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Recent Agents */}
      {recentAgents && recentAgents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground" data-testid="recent-title">Recent</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentAgents.map((agent: any) => (
              <Card 
                key={agent.id} 
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => window.location.href = "/api/login"}
                data-testid={`card-agent-${agent.id}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">New</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2" data-testid={`text-agent-title-${agent.id}`}>{agent.title}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`text-agent-description-${agent.id}`}>
                  {agent.description}
                </p>
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <span className="font-medium text-foreground" data-testid={`text-price-${agent.id}`}>
                    ₦{agent.pricePerHour || agent.pricePerSession}/hr
                  </span>
                </div>
                <Button 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90" 
                  size="sm"
                  data-testid={`button-try-${agent.id}`}
                >
                  TRY IT NOW
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Solver Meter Preview */}
      {topAgents && topAgents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-gradient-to-r from-blue-600 to-primary rounded-xl p-8 text-white mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2" data-testid="solver-meter-title">🏆 Solver Meter</h2>
                <p className="text-blue-100">Top problem-solving AI agents this week</p>
              </div>
              <Button 
                variant="secondary"
                className="bg-white text-blue-600 hover:bg-blue-50"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-view-leaderboard"
              >
                View Full Leaderboard
              </Button>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {topAgents.slice(0, 3).map((agent: any, index: number) => {
              const colors = [
                'from-yellow-400 to-yellow-500',
                'from-gray-400 to-gray-500', 
                'from-orange-400 to-orange-500'
              ];
              const medals = ['🥇', '🥈', '🥉'];
              
              return (
                <Card 
                  key={agent.id} 
                  className={`bg-gradient-to-br ${colors[index]} text-white p-6 relative overflow-hidden cursor-pointer`}
                  onClick={() => window.location.href = "/api/login"}
                  data-testid={`card-top-agent-${agent.id}`}
                >
                  <div className="absolute top-2 right-2 bg-white bg-opacity-20 rounded-full w-12 h-12 flex items-center justify-center">
                    <span className="text-2xl">{medals[index]}</span>
                  </div>
                  <div className="mb-4">
                    <h3 className="font-bold" data-testid={`text-top-agent-title-${agent.id}`}>{agent.title}</h3>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-1" data-testid={`text-problems-solved-${agent.id}`}>
                      {agent.weeklyProblemsSolved}
                    </div>
                    <div className="text-sm opacity-80">Problems Solved</div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Creator CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-2/3 mb-6 md:mb-0">
              <h2 className="text-2xl font-bold text-foreground mb-4" data-testid="creator-cta-title">Become a Creator</h2>
              <p className="text-muted-foreground mb-4" data-testid="creator-cta-description">
                Build and monetize your AI agents for the Nigerian market. Earn in Naira and reach thousands of users.
              </p>
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center">
                  <TrendingUp className="text-green-600 mr-2 h-4 w-4" />
                  <span className="text-sm">Earn ₦100-₦5,000 per hour</span>
                </div>
                <div className="flex items-center">
                  <Zap className="text-green-600 mr-2 h-4 w-4" />
                  <span className="text-sm">Nigerian payment integration</span>
                </div>
                <div className="flex items-center">
                  <Users className="text-green-600 mr-2 h-4 w-4" />
                  <span className="text-sm">24/7 creator support</span>
                </div>
              </div>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-creating"
              >
                Start Creating
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Bot className="text-primary-foreground text-sm" />
                </div>
                <span className="text-xl font-bold text-foreground">AgentHub</span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">NG</span>
              </div>
              <p className="text-muted-foreground text-sm mb-4">
                Nigeria's premier AI agent marketplace. Discover, hire, and monetize AI solutions built for Africa.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Platform</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Discover Agents</a></li>
                <li><a href="#" className="hover:text-primary">Solver Meter</a></li>
                <li><a href="#" className="hover:text-primary">Creator Program</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Help Center</a></li>
                <li><a href="#" className="hover:text-primary">Contact Us</a></li>
                <li><a href="#" className="hover:text-primary">Community</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">© 2024 AgentHub Nigeria. All rights reserved.</p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-sm text-muted-foreground">Powered by Nigerian innovation</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
