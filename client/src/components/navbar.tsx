import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Bell, 
  Wallet, 
  User, 
  LogOut, 
  Settings,
  PlusCircle,
  Menu,
  X
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Top Banner */}
      <div className="gradient-orange text-primary-foreground py-3 px-4 text-center text-sm font-medium">
        <span data-testid="banner-text">🎉 ₦1,000 bonus for new users | Refer friends and earn ₦500 per signup!</span>
      </div>

      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Navigation Links */}
            <div className="flex items-center space-x-8">
              <Link href="/">
                <div className="flex items-center space-x-2 cursor-pointer">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Bot className="text-primary-foreground text-sm" />
                  </div>
                  <span className="text-xl font-bold text-foreground" data-testid="logo-text">AgentHub</span>
                  <Badge className="text-xs bg-green-100 text-green-800 border-green-200">NG</Badge>
                </div>
              </Link>

              <div className="hidden md:flex space-x-6">
                <Link href="/discover">
                  <a className="text-foreground hover:text-primary transition-colors font-medium" data-testid="nav-discover">
                    Discover
                  </a>
                </Link>
                <Link href="/solver-meter">
                  <a className="text-muted-foreground hover:text-primary transition-colors" data-testid="nav-solver-meter">
                    Solver Meter
                  </a>
                </Link>
                {isAuthenticated && (
                  <Link href="/creator-dashboard">
                    <a className="text-muted-foreground hover:text-primary transition-colors" data-testid="nav-creator-dashboard">
                      Creator Dashboard
                    </a>
                  </Link>
                )}
                {isAuthenticated && (
                  <Link href="/referrals">
                    <a className="text-muted-foreground hover:text-primary transition-colors" data-testid="nav-referrals">
                      Referrals
                    </a>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  {/* Balance Display */}
                  <div className="hidden md:flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg">
                    <Wallet className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-foreground" data-testid="user-balance">
                      ₦{user?.balance || '0.00'}
                    </span>
                  </div>

                  {/* Notifications */}
                  <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
                    <Bell className="h-4 w-4" />
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 text-xs bg-red-500 text-white rounded-full flex items-center justify-center">
                      3
                    </Badge>
                  </Button>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user?.profileImageUrl} alt={user?.firstName || 'User'} />
                          <AvatarFallback>{user?.firstName?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none" data-testid="user-name">
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs leading-none text-muted-foreground" data-testid="user-email">
                            {user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/creator-dashboard">
                          <div className="flex items-center cursor-pointer w-full" data-testid="menu-creator-dashboard">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Creator Dashboard</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/referrals">
                          <div className="flex items-center cursor-pointer w-full" data-testid="menu-referrals">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Referrals</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <User className="mr-2 h-4 w-4" />
                        <span data-testid="menu-profile">Profile</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Settings className="mr-2 h-4 w-4" />
                        <span data-testid="menu-settings">Settings</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => window.location.href = "/api/logout"}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span data-testid="menu-logout">Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-login"
                >
                  Sign Up - 1,000 points bonus
                </Button>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border bg-card" data-testid="mobile-menu">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <Link href="/discover">
                  <a 
                    className="block px-3 py-2 text-base font-medium text-foreground hover:text-primary hover:bg-muted rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-discover"
                  >
                    Discover
                  </a>
                </Link>
                <Link href="/solver-meter">
                  <a 
                    className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-solver-meter"
                  >
                    Solver Meter
                  </a>
                </Link>
                {isAuthenticated && (
                  <>
                    <Link href="/creator-dashboard">
                      <a 
                        className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md"
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid="mobile-nav-creator-dashboard"
                      >
                        Creator Dashboard
                      </a>
                    </Link>
                    <Link href="/referrals">
                      <a 
                        className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md"
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid="mobile-nav-referrals"
                      >
                        Referrals
                      </a>
                    </Link>
                    <div className="px-3 py-2">
                      <div className="flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg">
                        <Wallet className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-foreground" data-testid="mobile-user-balance">
                          ₦{user?.balance || '0.00'}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}