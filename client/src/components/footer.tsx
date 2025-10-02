
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-background border-t border-border/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <img src="/uploads/Group 12.png" alt="NaijaPrompt" className="w-8 h-8" />
              <span className="text-2xl font-bold text-foreground">NaijaPrompt</span>
              <Badge className="text-xs bg-green-100 text-green-800 border-green-200">NG</Badge>
            </div>
            <p className="text-muted-foreground text-lg mb-8 max-w-md" data-testid="footer-description">
              Nigeria's premier AI agent marketplace. Discover, hire, and monetize AI solutions built for Africa.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div>
                <div className="text-sm font-semibold text-foreground mb-2">Contact us</div>
                <div className="text-sm text-muted-foreground space-y-1" data-testid="footer-contact-social">
                  <div>LinkedIn</div>
                  <div>Instagram</div>
                  <div>Facebook</div>
                  <div>Twitter</div>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-2">
                <MessageCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-foreground">Chat with us</div>
                  <div className="text-sm text-muted-foreground" data-testid="footer-support">24/7 support</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-6 text-sm uppercase tracking-wider">Platform</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link href="/discover" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-discover">
                  Discover Agents
                </Link>
              </li>
              <li>
                <Link href="/solver-meter" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-solver-meter">
                  Solver Meter
                </Link>
              </li>
              <li>
                <Link href="/creator-dashboard" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-creator-program">
                  Creator Program
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-foreground mb-6 text-sm uppercase tracking-wider">Support</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link href="/help-center" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-help-center">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-contact">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-community">
                  Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-foreground mb-6 text-sm uppercase tracking-wider">Legal</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-terms">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-privacy">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-cookies">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Links */}
        <div className="flex justify-center space-x-6 mb-12">
          <a href="#" className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all" data-testid="social-twitter">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
            </svg>
          </a>
          <a href="#" className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all" data-testid="social-linkedin">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
            </svg>
          </a>
          <a href="#" className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-all" data-testid="social-instagram">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.621 5.367 11.988 11.988 11.988s11.987-5.367 11.987-11.988C24.004 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.341-1.297C4.213 14.81 3.717 13.659 3.717 12.362c0-1.297.496-2.448 1.391-3.341C5.999 8.128 7.15 7.632 8.447 7.632c1.297 0 2.448.496 3.341 1.389.894.893 1.39 2.044 1.39 3.341 0 1.297-.496 2.448-1.39 3.341-.893.893-2.044 1.389-3.339 1.389z" clipRule="evenodd" />
            </svg>
          </a>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-border/20 pt-8 flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <p className="text-sm text-muted-foreground mb-4 md:mb-0" data-testid="footer-copyright">
            © 2024 NaijaPrompt Nigeria. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground" data-testid="footer-powered-by">
              Powered by Nigerian innovation
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
