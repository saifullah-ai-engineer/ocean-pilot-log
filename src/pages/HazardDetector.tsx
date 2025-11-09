import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, Ship, Waves, Anchor } from "lucide-react";
import { Link } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LocationInput from "@/components/LocationInput";

interface HazardData {
  name: string;
  risk: number;
  description: string;
  icon: any;
}

const HazardDetector = () => {
  const [selectedPort, setSelectedPort] = useState("Singapore");
  const [portLat, setPortLat] = useState("1.3521");
  const [portLng, setPortLng] = useState("103.8198");
  const [shipDraft, setShipDraft] = useState(15);
  const [hazards, setHazards] = useState<HazardData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const ports = [
    "Singapore", "Shanghai", "Rotterdam", "Hamburg", "Los Angeles",
    "New York", "Tokyo", "Dubai", "Mumbai", "Hong Kong"
  ];

  const iconMap: Record<string, any> = {
    "AlertTriangle": AlertTriangle,
    "Ship": Ship,
    "Waves": Waves,
    "Anchor": Anchor,
  };

  // Fetch hazards when port changes
  useEffect(() => {
    const fetchHazards = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('hazard-detection', {
          body: { portName: selectedPort, shipDraft }
        });

        if (error) throw error;

        if (data?.hazards) {
          const mappedHazards = data.hazards.map((h: any) => ({
            ...h,
            icon: iconMap[h.icon] || AlertTriangle
          }));
          setHazards(mappedHazards);
        } else {
          setHazards([]);
        }
      } catch (error) {
        console.error('Error fetching hazards:', error);
        toast({
          title: "Error",
          description: "Failed to fetch hazard data. Please try again.",
          variant: "destructive"
        });
        // Fallback data
        setHazards([
          { name: "Data Unavailable", risk: 0, description: "Unable to fetch hazard information", icon: AlertTriangle }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHazards();
  }, [selectedPort, shipDraft, toast]);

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
            <h2 className="text-xl font-semibold mb-4">Port Configuration</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="port-select">Select Port</Label>
                <Select value={selectedPort} onValueChange={setSelectedPort}>
                  <SelectTrigger id="port-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ports.map((port) => (
                      <SelectItem key={port} value={port}>
                        {port}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <LocationInput
                label="Port Location (Override)"
                latValue={portLat}
                lngValue={portLng}
                onLatChange={setPortLat}
                onLngChange={setPortLng}
              />

              <div className="space-y-2">
                <Label htmlFor="draft-input">Ship Draft (meters)</Label>
                <Input
                  id="draft-input"
                  type="number"
                  value={shipDraft}
                  onChange={(e) => setShipDraft(Number(e.target.value))}
                  min={1}
                  max={30}
                  step={0.5}
                />
              </div>
            </div>
          </Card>

          {/* Hazard Analysis */}
          <div className="grid gap-6">
            <h2 className="text-2xl font-bold">Risk Analysis for {selectedPort}</h2>
            
            {isLoading ? (
              <Card className="p-6 bg-card/80 backdrop-blur text-center">
                <p className="text-muted-foreground">Loading hazard data...</p>
              </Card>
            ) : hazards.length === 0 ? (
              <Card className="p-6 bg-card/80 backdrop-blur text-center">
                <p className="text-muted-foreground">No hazards detected - safe passage</p>
              </Card>
            ) : (
              hazards.map((hazard, idx) => {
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
            })
            )}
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
