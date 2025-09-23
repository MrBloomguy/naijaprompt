
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";

interface SignInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SignInModal({ open, onOpenChange }: SignInModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = () => {
    setIsLoading(true);
    window.location.href = "/api/login";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Bot className="text-primary-foreground text-lg" />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold" data-testid="signin-modal-title">
            Welcome to NaijaPrompt
          </DialogTitle>
          <DialogDescription className="text-muted-foreground" data-testid="signin-modal-description">
            Sign in to discover, hire, and monetize AI solutions built for Africa.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 mt-6">
          <Button 
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-signin-modal"
          >
            {isLoading ? "Signing in..." : "Continue with Replit"}
          </Button>
          
          <div className="text-center text-sm text-muted-foreground">
            <p data-testid="signin-modal-bonus-text">
              🎉 Get ₦1,000 bonus when you sign up!
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
