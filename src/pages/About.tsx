import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NavLink } from "@/components/NavLink";
import { Home, Linkedin, Waves, Ship, MessageSquare, AlertTriangle, Cloud, Map } from "lucide-react";

const About = () => {
  const teamMembers = [
    {
      name: "Saif Ullah",
      role: "Lead AI Engineer",
      linkedin: "https://www.linkedin.com/in/saif-ullah-ai-engineer",
    },
    {
      name: "Owais Ahmad",
      role: "Backend Developer",
      linkedin: "https://www.linkedin.com/in/owais-ahmad-4aa6a028a/",
    },
    {
      name: "Laiba Khalid",
      role: "Frontend Developer",
      linkedin: "https://www.linkedin.com/in/laiba-khalid-2858362b4",
    },
    {
      name: "Zareen Fatima",
      role: "Data & Model Engineer",
      linkedin: "https://www.linkedin.com/in/zareen-fatima-596552283/",
    },
    {
      name: "Hassan Ashraf",
      role: "UI/UX Designer",
      linkedin: "https://www.linkedin.com/in/hassan-ashraf-89448427b",
    },
  ];

  const features = [
    {
      icon: MessageSquare,
      title: "Chat Agent",
      description: 'Ask questions like "What\'s the best route from Dubai to Rotterdam today?"',
    },
    {
      icon: AlertTriangle,
      title: "Hazard Detector",
      description: "Shows real-time maritime risks (storm, piracy, depth issues) with percentage risk levels",
    },
    {
      icon: Cloud,
      title: "Live Weather",
      description: "Displays current ocean wave height, depth, and conditions based on live data",
    },
    {
      icon: Map,
      title: "Live Map",
      description: "Tracks ship location and routes in real time",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-ocean-deep via-ocean-dark to-ocean-mid relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Ship className="absolute top-20 right-10 text-teal-bright/20 w-32 h-32 animate-pulse" />
        <Waves className="absolute bottom-20 left-10 text-teal-bright/10 w-40 h-40 animate-pulse delay-200" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-4 py-6">
        <NavLink to="/">
          <Button variant="outline" className="gap-2">
            <Home className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </NavLink>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-12 space-y-16">
        {/* Header */}
        <section className="text-center space-y-4 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-teal-bright to-teal-glow bg-clip-text text-transparent">
            About AI Captain
          </h1>
          <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
            Making maritime logistics smarter and safer with AI-powered intelligence
          </p>
        </section>

        {/* How It Works Section */}
        <section className="space-y-8 animate-fade-in delay-100">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold text-foreground">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              AI Captain helps optimize global shipping routes by predicting hazards, weather, and congestion using AI.
              It reduces human workload, fuel cost, and emissions — making maritime logistics smarter and safer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-teal-bright/50 transition-all duration-300 hover:shadow-glow"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Meet the Crew Section */}
        <section className="space-y-8 animate-fade-in delay-200">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold text-foreground">Meet the Crew</h2>
            <p className="text-lg text-muted-foreground">The talented team behind AI Captain</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {teamMembers.map((member, index) => (
              <Card
                key={index}
                className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-teal-bright/50 transition-all duration-300 hover:shadow-glow hover:scale-105 group"
              >
                <CardHeader className="space-y-4">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary to-teal-glow rounded-full flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary-foreground">
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div className="text-center space-y-2">
                    <CardTitle className="text-xl">{member.name}</CardTitle>
                    <CardDescription className="text-sm">{member.role}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="outline"
                      className="gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                      LinkedIn
                    </Button>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Closing Message */}
          <div className="text-center mt-12">
            <p className="text-2xl font-semibold bg-gradient-to-r from-teal-bright to-accent bg-clip-text text-transparent">
              Built with passion during the Global AI Hackathon 🌍
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;
