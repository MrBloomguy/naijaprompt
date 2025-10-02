import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  SiOpenai,
  SiGoogle,
  SiMeta,
} from "react-icons/si";
import { useState, useEffect } from "react";
import SignInModal from "@/components/sign-in-modal";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Landing() {
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const fullText = "solve problems";

  const handleLearnMore = () => {
    const element = document.getElementById("services");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    let index = 0;
    const typeWriter = () => {
      if (index < fullText.length) {
        setDisplayedText(fullText.slice(0, index + 1));
        index++;
        setTimeout(typeWriter, 100);
      }
    };

    const timer = setTimeout(typeWriter, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="bg-background sticky top-0 z-50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img src="/logo.png" alt="NaijaPrompt" className="w-8 h-8" />
              <span
                className="text-lg font-bold text-foreground"
                data-testid="logo-text"
              >
                NaijaPrompt
              </span>
              <div className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-700 rounded px-2 py-1 font-medium">
                NG
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Mobile Theme Toggle */}
              <div className="md:hidden">
                <ThemeToggle />
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-8">
                <a
                  href="#hero"
                  className="text-foreground hover:text-muted-foreground transition-colors font-medium"
                  data-testid="nav-home"
                >
                  Home
                </a>
                <a
                  href="#services"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-about"
                >
                  About
                </a>
                <a
                  href="#clients"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-work"
                >
                  Work
                </a>
                <a
                  href="#cta"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-blog"
                >
                  Blog
                </a>
                <a
                  href="#footer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-contact"
                >
                  Contact
                </a>
                <a
                  href="/discover"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors font-medium"
                  data-testid="nav-marketplace"
                >
                  Marketplace
                </a>
                <button
                  onClick={() => setSignInModalOpen(true)}
                  className="border border-border text-muted-foreground hover:bg-muted px-4 py-2 rounded-md transition-colors"
                  data-testid="nav-signin"
                >
                  Sign In
                </button>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Floating Elements */}
      <section
        id="hero"
        className="relative bg-background py-20 md:py-32 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-tight"
              data-testid="hero-title"
            >
              AI Agents that
              <br />
              <span className="text-primary">
                {displayedText}
                <span
                  className={`${showCursor ? "opacity-100" : "opacity-0"} transition-opacity duration-100`}
                >
                  |
                </span>
              </span>
            </h1>
            <p
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg mx-auto"
              data-testid="hero-description"
            >
              Discover, buy, sell, hire, and monetize AI solutions built for
              African businesses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={handleLearnMore}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-full font-medium"
                data-testid="button-marketplace"
              >
                Marketplace
              </Button>
              <Button
                onClick={() => (window.location.href = "/creator-dashboard")}
                className="bg-background text-primary border border-primary hover:bg-primary/5 px-8 py-3 rounded-full font-medium"
                data-testid="button-list-agent"
              >
                List an Agent
              </Button>
            </div>
          </div>
        </div>

        {/* Floating AI Platform Logos */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top left - Custom Agent 1 */}
          <Link
            href="/agent/1"
            className="absolute top-4 left-2 md:top-20 md:left-12 w-12 h-12 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-12 hover:rotate-6 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <img
              src="/883e71c9-d80f-451f-9f8d-49816f8943b4.jpg"
              alt="Agent Logo 1"
              className="w-full h-full object-cover rounded-xl"
            />
          </Link>

          {/* Top right - Grittyflint */}
          <Link
            href="/agent/2"
            className="absolute top-8 right-2 md:top-16 md:right-16 w-12 h-12 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-12 hover:-rotate-6 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
            data-testid="link-logo-grittyflint"
          >
            <img
              src="/Grittyflint-Logo-Logomark-.-color-2_1757590887427-Bg8S3rD6.png"
              alt="Grittyflint Logo"
              className="w-6 h-6 md:w-10 md:h-10 object-contain"
            />
          </Link>

          {/* Middle left - Custom Agent 2 */}
          <Link
            href="/agent/3"
            className="absolute top-2/3 left-1 md:top-1/2 md:left-8 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <img
              src="/bbcfde59-1ea6-4c17-85c0-0a0b71bf513b.jpg"
              alt="Agent Logo 2"
              className="w-full h-full object-cover rounded-xl"
            />
          </Link>

          {/* Middle right - ChatGPT */}
          <Link
            href="/agent/4"
            className="absolute top-3/5 right-1 md:top-1/2 md:right-12 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-6 hover:rotate-12 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiOpenai className="w-6 h-6 md:w-10 md:h-10 text-black dark:text-white" />
          </Link>

          {/* Bottom left - Gemini */}
          <Link
            href="/agent/5"
            className="absolute bottom-20 left-4 md:bottom-32 md:left-16 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-3 hover:-rotate-3 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiGoogle className="w-6 h-6 md:w-10 md:h-10 text-blue-500 dark:text-blue-400" />
          </Link>

          {/* Bottom right - Meta AI */}
          <Link
            href="/agent/6"
            className="absolute bottom-16 right-4 md:bottom-24 md:right-8 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiMeta className="w-6 h-6 md:w-10 md:h-10 text-blue-600 dark:text-blue-400" />
          </Link>
        </div>

        {/* Nigeria location indicator */}
        <div className="absolute bottom-8 left-8 flex items-center space-x-2 text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium" data-testid="location-nigeria">
            Nigeria
          </span>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-16">
          <h2
            className="text-3xl md:text-5xl font-bold text-foreground mb-8 leading-tight"
            data-testid="services-title"
          >
            Discover powerful AI agents, track top performers, and build your
            own solutions — all in one marketplace designed for African
            innovation.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-blue-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🔍</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-foreground mb-2"
              data-testid="service-discover-title"
            >
              Discover
            </h3>
            <p
              className="text-muted-foreground"
              data-testid="service-discover-description"
            >
              Find AI agents for every need
            </p>
          </div>

          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-amber-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🏆</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-foreground mb-2"
              data-testid="service-solver-title"
            >
              Solver Meter
            </h3>
            <p
              className="text-muted-foreground"
              data-testid="service-solver-description"
            >
              Top problem-solving agents
            </p>
          </div>

          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-green-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🛠️</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-foreground mb-2"
              data-testid="service-creator-title"
            >
              Creator Program
            </h3>
            <p
              className="text-muted-foreground"
              data-testid="service-creator-description"
            >
              Build and monetize AI agents
            </p>
          </div>
        </div>
      </section>

      {/* Clients Section */}
      <section id="clients" className="bg-muted py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="text-2xl md:text-3xl font-bold text-foreground mb-4"
              data-testid="categories-title"
            >
              Agent Categories
            </h2>
            <p
              className="text-muted-foreground max-w-2xl mx-auto"
              data-testid="categories-description"
            >
              Explore AI agents across diverse categories — from personal
              assistance to business solutions, find the perfect agent for your
              needs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: "👤",
                name: "Personal",
                desc: "Life assistants and personal help",
              },
              {
                icon: "💼",
                name: "Work",
                desc: "Productivity and workplace tools",
              },
              {
                icon: "📈",
                name: "Investment",
                desc: "Financial advice and analysis",
              },
              {
                icon: "🎮",
                name: "Game",
                desc: "Gaming assistants and guides",
              },
              {
                icon: "✍️",
                name: "Writing",
                desc: "Content creation and editing",
              },
              {
                icon: "📚",
                name: "Education",
                desc: "Learning and tutoring support",
              },
              {
                icon: "🏥",
                name: "Health",
                desc: "Wellness and medical guidance",
              },
              {
                icon: "🏢",
                name: "Business",
                desc: "Strategy and operations help",
              },
            ].map((category, index) => (
              <Card
                key={index}
                className="p-6 text-center hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-lg mx-auto mb-4 flex items-center justify-center text-2xl">
                  {category.icon}
                </div>
                <h4
                  className="font-semibold text-foreground mb-2"
                  data-testid={`category-name-${index}`}
                >
                  {category.name}
                </h4>
                <p
                  className="text-sm text-muted-foreground"
                  data-testid={`category-description-${index}`}
                >
                  {category.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="relative bg-background py-32 overflow-hidden">
        {/* Floating Design Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-16 h-16 bg-primary/10 rounded-2xl rotate-12"></div>
          <div className="absolute top-40 right-16 w-20 h-20 bg-accent/10 rounded-full"></div>
          <div className="absolute bottom-32 left-20 w-12 h-12 bg-orange-200 rounded-lg -rotate-6"></div>
          <div className="absolute bottom-20 right-12 w-14 h-14 bg-purple-200 rounded-2xl rotate-12"></div>
          <div className="absolute top-60 left-1/4 w-8 h-8 bg-green-200 rounded-full"></div>
          <div className="absolute top-32 right-1/3 w-10 h-10 bg-blue-200 rounded-lg rotate-45"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-8 leading-tight">
            Ready to transform
            <br />
            your workflow?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Join thousands of businesses already using NaijaPrompt to automate their processes with AI agents.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <a
              href="/discover"
              className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 px-8 py-4 rounded-full transition-all duration-300 font-medium text-lg"
              data-testid="cta-get-started"
            >
              Get started
            </a>
            <button
              onClick={() => setSignInModalOpen(true)}
              className="text-muted-foreground hover:text-foreground transition-colors text-lg underline underline-offset-4"
              data-testid="cta-contact"
            >
              Contact us
            </button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-muted py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Get in touch
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Email us</h3>
              <p className="text-muted-foreground">support@naijaprompt.ng</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Contact us</h3>
              <div className="text-muted-foreground space-y-1 text-sm">
                <p>LinkedIn</p>
                <p>Instagram</p>
                <p>Facebook</p>
                <p>Twitter</p>
              </div>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Chat with us</h3>
              <p className="text-muted-foreground">24/7 support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-background border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <img src="/logo.png" alt="NaijaPrompt" className="w-8 h-8" />
              <span
                className="text-lg font-bold text-foreground"
                data-testid="footer-logo-text"
              >
                NaijaPrompt
              </span>
              <div className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-700 rounded px-2 py-1 font-medium">
                NG
              </div>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="footer-copyright">
              ©2025
            </p>
          </div>
        </div>
      </footer>

      <SignInModal open={signInModalOpen} onOpenChange={setSignInModalOpen} />
    </div>
  );
}