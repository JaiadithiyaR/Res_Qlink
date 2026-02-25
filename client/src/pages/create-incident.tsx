import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateIncident, useAITriage } from "@/hooks/use-incidents";
import { BrainCircuit, Loader2, Save } from "lucide-react";
import { SeverityBadge } from "@/components/severity-badge";

export default function CreateIncident() {
  const [, setLocation] = useLocation();
  const createMutation = useCreateIncident();
  const triageMutation = useAITriage();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    reporterInfo: "",
    severity: "low",
    urgencyLevel: 1,
    explanation: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAITriage = async () => {
    if (!formData.description) return;
    
    try {
      const result = await triageMutation.mutateAsync(formData.description);
      setFormData(prev => ({
        ...prev,
        severity: result.severity,
        urgencyLevel: result.urgencyLevel,
        explanation: result.explanation
      }));
    } catch (e) {
      // Error handled by mutation
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await createMutation.mutateAsync({
        ...formData,
        urgencyLevel: Number(formData.urgencyLevel)
      });
      setLocation(`/incidents/${result.id}`);
    } catch (e) {
      // Error handled by mutation
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">New Incident Report</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">Log a new emergency event into the grid</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Incident Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  placeholder="e.g. Multi-vehicle collision on I-95"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex justify-between">
                  <span>Description / Details</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                  placeholder="Provide full details of the situation..."
                />
                
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={handleAITriage}
                    disabled={!formData.description || triageMutation.isPending}
                    className="flex items-center px-4 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/20 transition-all font-medium text-sm disabled:opacity-50"
                  >
                    {triageMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <BrainCircuit className="w-4 h-4 mr-2" />
                    )}
                    Run AI Triage Analysis
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Location</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="Address or coordinates"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Reporter Info</label>
                  <input
                    name="reporterInfo"
                    value={formData.reporterInfo}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="Name / Phone number"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border/50 flex justify-end">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex items-center px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-medium transition-all shadow-[0_0_15px_-3px_hsl(var(--primary))] disabled:opacity-50"
              >
                {createMutation.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                Log Incident
              </button>
            </div>
          </form>
        </div>

        {/* Triage Results Panel */}
        <div className="glass-panel rounded-xl p-6 h-fit sticky top-6">
          <div className="flex items-center mb-6">
            <BrainCircuit className="w-5 h-5 text-indigo-400 mr-2" />
            <h3 className="font-display font-semibold text-lg">Triage Assessment</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Computed Severity</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:border-primary outline-none transition-all appearance-none font-medium"
              >
                <option value="critical">CRITICAL</option>
                <option value="high">HIGH</option>
                <option value="medium">MEDIUM</option>
                <option value="low">LOW</option>
              </select>
              <div className="mt-2">
                <SeverityBadge severity={formData.severity} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Urgency Level (1-5)</label>
              <input
                type="range"
                name="urgencyLevel"
                min="1" max="5"
                value={formData.urgencyLevel}
                onChange={handleChange}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs font-mono text-muted-foreground">
                <span>1 (Routine)</span>
                <span className="font-bold text-primary">{formData.urgencyLevel}</span>
                <span>5 (Immediate)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">AI Reasoning</label>
              <textarea
                name="explanation"
                value={formData.explanation}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-background/50 border border-border/50 text-sm outline-none resize-none text-muted-foreground"
                placeholder="AI reasoning will appear here..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
