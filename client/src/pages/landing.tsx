import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  SiOpenai,
  SiGoogle,
  SiMeta,
  SiAnthropic,
  SiNvidia,
  SiPerplexity,
} from "react-icons/si";
import { useState, useEffect } from "react";
import SignInModal from "@/components/sign-in-modal";
import { Link } from "wouter";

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
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navigation */}
      <nav className="bg-white sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img src="/logo.svg" alt="NaijaPrompt" className="w-8 h-8" />
              <span
                className="text-lg font-bold text-gray-900"
                data-testid="logo-text"
              >
                NaijaPrompt
              </span>
              <div className="text-xs bg-green-100 text-green-800 border border-green-200 rounded px-2 py-1 font-medium">
                NG
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a
                href="#hero"
                className="text-gray-900 hover:text-gray-600 transition-colors font-medium"
                data-testid="nav-home"
              >
                Home
              </a>
              <a
                href="#services"
                className="text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-about"
              >
                About
              </a>
              <a
                href="#clients"
                className="text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-work"
              >
                Work
              </a>
              <a
                href="#cta"
                className="text-gray-600 hover:text-gray-900 transition-colors"
                data-testid="nav-blog"
              >
                Blog
              </a>
              <a
                href="#footer"
                className="text-gray-600 hover:text-gray-900 transition-colors"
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
                className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md transition-colors"
                data-testid="nav-signin"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Floating Elements */}
      <section
        id="hero"
        className="relative bg-white py-20 md:py-32 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold text-gray-900 mb-6 leading-tight"
              data-testid="hero-title"
            >
              AI A  gents that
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
              className="text-lg md:text-xl text-gray-600 mb-8 max-w-lg mx-auto"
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
                className="bg-white text-primary border border-primary hover:bg-primary/5 px-8 py-3 rounded-full font-medium"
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
            className="absolute top-20 left-12 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-12 hover:rotate-6 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <img
              src="/883e71c9-d80f-451f-9f8d-49816f8943b4.jpg"
              alt="Agent Logo 1"
              className="w-full h-full object-cover rounded-xl"
            />
          </Link>

          {/* Top right - Perplexity AI */}
          <Link
            href="/agent/2"
            className="absolute top-16 right-16 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-12 hover:-rotate-6 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <SiPerplexity className="w-8 h-8 md:w-10 md:h-10 text-purple-600" />
          </Link>

          {/* Middle left - Custom Agent 2 */}
          <Link
            href="/agent/3"
            className="absolute top-1/2 left-8 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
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
            className="absolute top-1/2 right-12 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-6 hover:rotate-12 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <SiOpenai className="w-8 h-8 md:w-10 md:h-10 text-black" />
          </Link>

          {/* Bottom left - Gemini */}
          <Link
            href="/agent/5"
            className="absolute bottom-32 left-16 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-3 hover:-rotate-3 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <SiGoogle className="w-8 h-8 md:w-10 md:h-10 text-blue-500" />
          </Link>

          {/* Bottom right - Meta AI */}
          <Link
            href="/agent/6"
            className="absolute bottom-24 right-8 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-white flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <SiMeta className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
          </Link>
        </div>

        {/* Nigeria location indicator */}
        <div className="absolute bottom-8 left-8 flex items-center space-x-2 text-gray-500">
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
            className="text-3xl md:text-5xl font-bold text-gray-900 mb-8 leading-tight"
            data-testid="services-title"
          >
            Discover powerful AI agents, track top performers, and build your
            own solutions — all in one marketplace designed for African
            innovation.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-blue-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🔍</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-gray-900 mb-2"
              data-testid="service-discover-title"
            >
              Discover
            </h3>
            <p
              className="text-gray-600"
              data-testid="service-discover-description"
            >
              Find AI agents for every need
            </p>
          </div>

          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-amber-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🏆</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-gray-900 mb-2"
              data-testid="service-solver-title"
            >
              Solver Meter
            </h3>
            <p
              className="text-gray-600"
              data-testid="service-solver-description"
            >
              Top problem-solving agents
            </p>
          </div>

          <div className="text-center">
            <div className="w-full h-64 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl mb-6 flex items-center justify-center">
              <div className="w-20 h-20 bg-green-600 rounded-xl flex items-center justify-center">
                <div className="text-4xl">🛠️</div>
              </div>
            </div>
            <h3
              className="text-xl font-bold text-gray-900 mb-2"
              data-testid="service-creator-title"
            >
              Creator Program
            </h3>
            <p
              className="text-gray-600"
              data-testid="service-creator-description"
            >
              Build and monetize AI agents
            </p>
          </div>
        </div>
      </section>

      {/* Clients Section */}
      <section id="clients" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-4"
              data-testid="categories-title"
            >
              Agent Categories
            </h2>
            <p
              className="text-gray-600 max-w-2xl mx-auto"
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
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg mx-auto mb-4 flex items-center justify-center text-2xl">
                  {category.icon}
                </div>
                <h4
                  className="font-semibold text-gray-900 mb-2"
                  data-testid={`category-name-${index}`}
                >
                  {category.name}
                </h4>
                <p
                  className="text-sm text-gray-600"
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
      <section id="cta" className="bg-black text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-3xl md:text-5xl font-bold mb-6 leading-tight"
            data-testid="cta-title"
          >
            Join Nigeria's fastest-growing AI agent marketplace and start
            solving problems today
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              className="bg-white text-black hover:bg-gray-100 px-8 py-3 rounded-full font-medium"
              data-testid="button-discover-agents"
              onClick={() => (window.location.href = "/discover")}
            >
              Discover Agents
            </Button>
            <Button
              className="bg-green-600 text-white hover:bg-green-700 px-8 py-3 rounded-full font-medium"
              data-testid="button-become-creator"
              onClick={() => (window.location.href = "/creator-dashboard")}
            >
              Become a Creator
            </Button>
          </div>
          <p
            className="text-gray-400 mt-6 max-w-md mx-auto"
            data-testid="cta-description"
          >
            Get ₦1,000 bonus when you sign up. Build your own AI agents and earn
            from every session.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <img src="/logo.svg" alt="NaijaPrompt" className="w-8 h-8" />
              <span
                className="text-lg font-bold text-gray-900"
                data-testid="footer-logo-text"
              >
                NaijaPrompt
              </span>
              <div className="text-xs bg-green-100 text-green-800 border border-green-200 rounded px-2 py-1 font-medium">
                NG
              </div>
            </div>
            <p className="text-sm text-gray-500" data-testid="footer-copyright">
              ©2025
            </p>
          </div>
        </div>
      </footer>

      <SignInModal open={signInModalOpen} onOpenChange={setSignInModalOpen} />
    </div>
  );
}
