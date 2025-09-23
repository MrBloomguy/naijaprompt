import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Discover from "@/pages/discover";
import AgentDetail from "@/pages/agent-detail";
import SolverMeter from "@/pages/solver-meter";
import CreatorDashboard from "@/pages/creator-dashboard";
import Checkout from "@/pages/checkout";
import Referrals from "@/pages/referrals";
import WalletPage from "@/pages/wallet";
import NotificationsPage from "@/pages/notifications";
import Chat from "@/pages/chat";
import { lazy } from "react";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Routes available to everyone */}
      <Route path="/discover" component={Discover} />
      <Route path="/agent/:id" component={AgentDetail} />

      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Profile} />
          <Route path="/home" component={Home} />
          <Route path="/profile" component={Profile} />
          <Route path="/solver-meter" component={SolverMeter} />
          <Route path="/creator" component={CreatorDashboard} />
          <Route path="/creator-dashboard" component={CreatorDashboard} />
          <Route path="/checkout/:agentId" component={Checkout} />
          <Route path="/referrals" component={Referrals} />
          <Route path="/wallet" component={WalletPage} />
          <Route path="/notifications" component={NotificationsPage} />
          <Route path="/chat/:agentId" component={Chat} />
          <Route path="/analytics" component={lazy(() => import("@/pages/analytics"))} />
          <Route path="/leaderboard" component={lazy(() => import("@/pages/leaderboard"))} />
          <Route path="/payment/success" component={lazy(() => import("./pages/payment-success"))} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;