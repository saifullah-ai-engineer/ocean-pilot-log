import { Button } from "@/components/ui/button";
import { MessageSquare, AlertTriangle, Cloud, Map, Ship, Waves, Navigation } from "lucide-react";
import { Link } from "react-router-dom";
import oceanHero from "@/assets/ocean-hero.jpg";

const Index = () => {
  const modules = [
    {
      icon: MessageSquare,
      title: "Chat Agent",
      description: "AI-powered maritime assistant for route planning and logistics queries",
      path: "/chat-agent",
      color: "from-primary/20 to-primary/5"
    },
    {
      icon: AlertTriangle,
      title: "Hazard Detector",
      description: "Real-time risk analysis with percentage scoring for storms, piracy, and congestion",
      path: "/hazard-detector",
      color: "from-accent/20 to-accent/5"
    },
    {
      icon: Cloud,
      title: "Weather & Ocean",
      description: "Live conditions including wave height, wind speed, depth, and forecasts",
      path: "/weather",
      color: "from-teal-bright/20 to-teal-bright/5"
    },
    {
      icon: Map,
      title: "Live Map",
      description: "Interactive vessel tracking with AIS data and route visualization",
      path: "/map",
      color: "from-secondary/40 to-secondary/10"
    }
  ];

  const stats = [
    { value: "500+", label: "Active Vessels", icon: Ship },
    { value: "24/7", label: "Monitoring", icon: Waves },
    { value: "95%", label: "Accuracy", icon: Navigation },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={oceanHero} 
            alt="Maritime logistics control tower with container ships navigating through ocean waves"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="mb-6 animate-fade-in">
            <Ship className="h-16 w-16 text-primary mx-auto mb-4" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent animate-fade-in">
            AI CAPTAIN
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto animate-fade-in">
            Smart Maritime Routing & Risk Control Tower
          </p>
          
          <p className="text-base md:text-lg text-foreground/90 mb-12 max-w-2xl mx-auto animate-fade-in">
            Optimize shipping routes, monitor hazards, and track vessels in real-time with AI-powered maritime intelligence
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in">
            <Button size="lg" variant="hero" asChild>
              <Link to="#modules">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/about">About & Team</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-card/60 backdrop-blur-sm rounded-lg p-6 border border-border hover:border-primary/50 transition-all">
                  <Icon className="h-8 w-8 text-primary mx-auto mb-3" />
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-primary/50 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section id="modules" className="py-20 px-4 bg-gradient-to-b from-background to-ocean-dark">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Control Tower Modules</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Four powerful tools to navigate maritime logistics with confidence
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {modules.map((module, idx) => {
              const Icon = module.icon;
              return (
                <Link key={idx} to={module.path}>
                  <div className={`bg-gradient-to-br ${module.color} backdrop-blur-sm rounded-xl p-8 border border-border hover:border-primary transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,188,212,0.3)] hover:scale-105 group h-full`}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="p-4 rounded-lg bg-card/80 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <Icon className="h-8 w-8" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
                          {module.title}
                        </h3>
                        <p className="text-muted-foreground group-hover:text-foreground transition-colors">
                          {module.description}
                        </p>
                      </div>
                    </div>
                    <Button variant="navigation" className="w-full mt-4" size="lg">
                      Launch Module
                    </Button>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 bg-gradient-to-b from-ocean-dark to-background">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-card/60 backdrop-blur-sm rounded-xl p-8 md:p-12 border border-border">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center">
              Why AI Captain?
            </h2>
            <div className="space-y-6 text-muted-foreground">
              <p className="text-lg">
                AI Captain revolutionizes maritime logistics by combining real-time data, advanced AI, and intuitive visualization to help captains and logistics operators make faster, safer, and smarter decisions.
              </p>
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-foreground">For Ship Captains</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      Real-time weather and ocean conditions
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      Route optimization with hazard avoidance
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      AI-powered decision support
                    </li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-foreground">For Logistics Teams</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      Fleet tracking and monitoring
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      Risk assessment with percentage scoring
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">▸</span>
                      Port congestion intelligence
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Ship className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">AI CAPTAIN</span>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Maritime Logistics Control Tower • Powered by AI
          </p>
          <Link to="/about" className="text-sm text-primary hover:underline">
            About & Team
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Index;
