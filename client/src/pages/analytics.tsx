import { useAnalyticsMetrics } from "@/hooks/use-analytics";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";
import { Activity, Clock, CheckCircle } from "lucide-react";

export default function Analytics() {
  const { data: metrics, isLoading } = useAnalyticsMetrics();

  if (isLoading) return <div className="p-12 text-center text-primary font-mono animate-pulse">Compiling metrics...</div>;
  if (!metrics) return null;

  const severityData = Object.entries(metrics.severityDistribution).map(([name, value]) => ({
    name: name.toUpperCase(),
    value
  }));

  const getColor = (severity: string) => {
    switch(severity) {
      case 'CRITICAL': return 'hsl(0 84% 60%)';
      case 'HIGH': return 'hsl(32 95% 55%)';
      case 'MEDIUM': return 'hsl(48 96% 53%)';
      default: return 'hsl(210 100% 50%)';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold">Grid Analytics</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">System performance and incident distribution</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl border-t-4 border-t-primary">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm text-muted-foreground uppercase">Total Volume</h3>
            <Activity className="w-5 h-5 text-primary" />
          </div>
          <p className="text-4xl font-display font-bold">{metrics.totalIncidents}</p>
        </div>
        
        <div className="glass-panel p-6 rounded-xl border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm text-muted-foreground uppercase">Resolution Rate</h3>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-4xl font-display font-bold">
            {metrics.totalIncidents > 0 ? Math.round((metrics.resolvedIncidents / metrics.totalIncidents) * 100) : 0}%
          </p>
        </div>

        <div className="glass-panel p-6 rounded-xl border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm text-muted-foreground uppercase">Avg Response Time</h3>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-4xl font-display font-bold">{Math.round(metrics.avgResponseTime)} <span className="text-lg text-muted-foreground font-mono">min</span></p>
        </div>
      </div>

      <div className="glass-panel rounded-xl p-6">
        <h3 className="font-display font-semibold text-lg mb-6">Severity Distribution</h3>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={severityData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: 'var(--font-mono)', fontSize: 12 }} />
              <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: 'var(--font-mono)', fontSize: 12 }} />
              <RechartsTooltip 
                cursor={{ fill: 'hsl(var(--secondary))' }}
                contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                itemStyle={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-mono)' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColor(entry.name)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
