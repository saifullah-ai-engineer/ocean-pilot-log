import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, Ship, Waves, Anchor } from "lucide-react";
import { Link } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

interface HazardData {
  name: string;
  risk: number;
  description: string;
  icon: any;
}

const HazardDetector = () => {
  const [selectedPort, setSelectedPort] = useState("Singapore");
  const [hazards, setHazards] = useState<HazardData[]>([
    { name: "Piracy Risk", risk: 24, description: "Moderate piracy activity in surrounding waters", icon: AlertTriangle },
    { name: "Storm Risk", risk: 12, description: "Low probability of severe weather in next 48h", icon: Waves },
    { name: "Shallow Water Risk", risk: 8, description: "Safe depth clearance for most vessels", icon: Anchor },
    { name: "Port Congestion", risk: 45, description: "High traffic - expect 2-4 hour delays", icon: Ship },
  ]);

  const ports = [
    "Singapore", "Shanghai", "Rotterdam", "Hamburg", "Los Angeles",
    "New York", "Tokyo", "Dubai", "Mumbai", "Hong Kong"
  ];

  const getRiskColor = (risk: number) => {
    if (risk < 20) return "text-green-500";
    if (risk < 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getRiskLevel = (risk: number) => {
    if (risk < 20) return "LOW";
    if (risk < 50) return "MEDIUM";
    return "HIGH";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-accent" />
            Hazard Detector
          </h1>
          <div className="w-32" />
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Port Selection */}
          <Card className="p-6 bg-card/80 backdrop-blur">
            <h2 className="text-xl font-semibold mb-4">Select Destination Port</h2>
            <Select value={selectedPort} onValueChange={setSelectedPort}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a port" />
              </SelectTrigger>
              <SelectContent>
                {ports.map((port) => (
                  <SelectItem key={port} value={port}>
                    {port}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>

          {/* Hazard Analysis */}
          <div className="grid gap-6">
            <h2 className="text-2xl font-bold">Risk Analysis for {selectedPort}</h2>
            
            {hazards.map((hazard, idx) => {
              const Icon = hazard.icon;
              return (
                <Card key={idx} className="p-6 bg-card/80 backdrop-blur border-border hover:border-primary/50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-secondary">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{hazard.name}</h3>
                        <p className="text-sm text-muted-foreground">{hazard.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${getRiskColor(hazard.risk)}`}>
                        {hazard.risk}%
                      </div>
                      <div className={`text-sm font-medium ${getRiskColor(hazard.risk)}`}>
                        {getRiskLevel(hazard.risk)}
                      </div>
                    </div>
                  </div>
                  <Progress value={hazard.risk} className="h-2" />
                </Card>
              );
            })}
          </div>

          {/* Overall Assessment */}
          <Card className="p-6 bg-gradient-to-r from-card to-secondary/50 backdrop-blur border-primary/30">
            <h3 className="text-xl font-bold mb-2">Overall Route Assessment</h3>
            <p className="text-muted-foreground">
              Route to {selectedPort} shows moderate risk levels. High port congestion detected. 
              Consider adjusting arrival time or alternative routing through less congested waters.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HazardDetector;
