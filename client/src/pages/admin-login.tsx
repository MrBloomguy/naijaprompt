
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // If already authenticated, check if admin and redirect
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.email === "bloombetgaming@gmail.com") {
        navigate("/admin-dashboard");
      } else {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges.",
          variant: "destructive",
        });
      }
    }
  }, [isAuthenticated, user, navigate, toast]);

  const handleAdminAccess = async () => {
    if (email !== "bloombetgaming@gmail.com") {
      toast({
        title: "Access Denied",
        description: "Only authorized admin email can access this area.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Trigger Supabase magic link authentication
      const { error } = await supabase.auth.signInWithOtp({
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/admin-dashboard`,
        },
      });

      if (error) {
        throw error;
      }

      toast({
        title: "Check Your Email",
        description: "We've sent you a magic link to sign in. Please check your email.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send login email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
          <CardDescription>
            Enter the authorized admin email to continue
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Admin Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="bloombetgaming@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                onKeyDown={(e) => e.key === "Enter" && handleAdminAccess()}
              />
            </div>
          </div>

          <Button 
            className="w-full" 
            onClick={handleAdminAccess}
            disabled={isLoading || !email}
          >
            {isLoading ? "Sending..." : "Send Login Link"}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Only authorized personnel with the designated admin email can access this area.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
