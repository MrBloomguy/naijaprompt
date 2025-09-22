import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Discover from "@/pages/discover";
import AgentDetail from "@/pages/agent-detail";
import SolverMeter from "@/pages/solver-meter";
import CreatorDashboard from "@/pages/creator-dashboard";
import Checkout from "@/pages/checkout";
import Referrals from "@/pages/referrals";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/discover" component={Discover} />
          <Route path="/agent/:id" component={AgentDetail} />
          <Route path="/solver-meter" component={SolverMeter} />
          <Route path="/creator-dashboard" component={CreatorDashboard} />
          <Route path="/checkout/:agentId" component={Checkout} />
          <Route path="/referrals" component={Referrals} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;