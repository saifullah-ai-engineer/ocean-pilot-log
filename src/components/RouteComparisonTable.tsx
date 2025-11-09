import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Clock, Fuel, DollarSign, Leaf, AlertTriangle, TrendingUp, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RouteScore {
  eta_hours: number;
  fuel_tons: number;
  cost_usd: number;
  emissions_tons: number;
  risk_score: number;
}

interface RouteCandidate {
  id: string;
  name: string;
  coordinates: Array<{ lat: number; lng: number }>;
  score: RouteScore;
}

interface RouteComparisonTableProps {
  candidates: RouteCandidate[];
  onSelectRoute?: (routeId: string) => void;
  selectedRouteId?: string;
}

const RouteComparisonTable = ({ candidates, onSelectRoute, selectedRouteId }: RouteComparisonTableProps) => {
  if (candidates.length === 0) {
    return null;
  }

  const getBestValue = (metric: keyof RouteScore): number => {
    // For risk_score, lower is better; for others, lower is also better
    return Math.min(...candidates.map(c => c.score[metric]));
  };

  const isBestValue = (value: number, metric: keyof RouteScore): boolean => {
    return value === getBestValue(metric);
  };

  const getRiskColor = (risk: number): string => {
    if (risk < 20) return 'text-green-500';
    if (risk < 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRiskBadge = (risk: number): string => {
    if (risk < 20) return 'Low';
    if (risk < 50) return 'Medium';
    return 'High';
  };

  const formatNumber = (num: number, decimals: number = 2): string => {
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  const formatHours = (hours: number): string => {
    const days = Math.floor(hours / 24);
    const remainingHours = Math.floor(hours % 24);
    if (days > 0) {
      return `${days}d ${remainingHours}h`;
    }
    return `${remainingHours}h`;
  };

  return (
    <Card className="p-6 bg-card/80 backdrop-blur">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Route Comparison</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Compare {candidates.length} route option{candidates.length > 1 ? 's' : ''} side-by-side
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Award className="h-4 w-4 text-primary" />
          <span>Green highlights indicate best values</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[200px] font-bold text-foreground">Metric</TableHead>
              {candidates.map((candidate) => (
                <TableHead key={candidate.id} className="text-center min-w-[180px]">
                  <div className="flex flex-col items-center gap-2">
                    <Badge 
                      variant={selectedRouteId === candidate.id ? "default" : "secondary"}
                      className="text-sm font-semibold"
                    >
                      {candidate.name}
                    </Badge>
                    {onSelectRoute && (
                      <Button
                        variant={selectedRouteId === candidate.id ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => onSelectRoute(candidate.id)}
                        className="h-7 text-xs"
                      >
                        {selectedRouteId === candidate.id ? 'Selected' : 'Select'}
                      </Button>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* ETA Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Estimated Time</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell 
                  key={candidate.id} 
                  className={`text-center font-semibold ${
                    isBestValue(candidate.score.eta_hours, 'eta_hours') 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">{formatHours(candidate.score.eta_hours)}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatNumber(candidate.score.eta_hours)} hours
                    </span>
                  </div>
                </TableCell>
              ))}
            </TableRow>

            {/* Fuel Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <Fuel className="h-4 w-4 text-orange-500" />
                  <span>Fuel Consumption</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell 
                  key={candidate.id} 
                  className={`text-center font-semibold ${
                    isBestValue(candidate.score.fuel_tons, 'fuel_tons') 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">{formatNumber(candidate.score.fuel_tons)} tons</span>
                    <span className="text-xs text-muted-foreground">
                      Heavy fuel oil
                    </span>
                  </div>
                </TableCell>
              ))}
            </TableRow>

            {/* Cost Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <span>Total Cost</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell 
                  key={candidate.id} 
                  className={`text-center font-semibold ${
                    isBestValue(candidate.score.cost_usd, 'cost_usd') 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">${formatNumber(candidate.score.cost_usd, 0)}</span>
                    <span className="text-xs text-muted-foreground">
                      Fuel + operational
                    </span>
                  </div>
                </TableCell>
              ))}
            </TableRow>

            {/* Emissions Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-emerald-500" />
                  <span>CO₂ Emissions</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell 
                  key={candidate.id} 
                  className={`text-center font-semibold ${
                    isBestValue(candidate.score.emissions_tons, 'emissions_tons') 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">{formatNumber(candidate.score.emissions_tons)} tons</span>
                    <span className="text-xs text-muted-foreground">
                      Carbon dioxide
                    </span>
                  </div>
                </TableCell>
              ))}
            </TableRow>

            {/* Risk Score Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  <span>Risk Score</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell 
                  key={candidate.id} 
                  className={`text-center font-semibold ${
                    isBestValue(candidate.score.risk_score, 'risk_score') 
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400' 
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className={`text-lg ${getRiskColor(candidate.score.risk_score)}`}>
                      {candidate.score.risk_score}/100
                    </span>
                    <Badge 
                      variant={candidate.score.risk_score < 20 ? "default" : candidate.score.risk_score < 50 ? "secondary" : "destructive"}
                      className="text-xs"
                    >
                      {getRiskBadge(candidate.score.risk_score)} Risk
                    </Badge>
                  </div>
                </TableCell>
              ))}
            </TableRow>

            {/* Distance Row */}
            <TableRow className="border-border hover:bg-muted/50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  <span>Route Length</span>
                </div>
              </TableCell>
              {candidates.map((candidate) => (
                <TableCell key={candidate.id} className="text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg font-semibold">
                      {candidate.coordinates.length} waypoints
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Navigation points
                    </span>
                  </div>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-border">
        <div className="flex items-start gap-3">
          <Award className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="text-sm space-y-2">
            <p className="font-semibold text-foreground">How to choose the best route:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>• <strong>Fastest:</strong> Choose route with lowest ETA hours</li>
              <li>• <strong>Most economical:</strong> Select route with lowest total cost</li>
              <li>• <strong>Eco-friendly:</strong> Pick route with lowest CO₂ emissions</li>
              <li>• <strong>Safest:</strong> Opt for route with lowest risk score</li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default RouteComparisonTable;
