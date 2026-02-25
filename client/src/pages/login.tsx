import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ShieldAlert, Fingerprint, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Login() {
  const { login, isLoggingIn, user } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect if already logged in
  if (user) {
    setLocation("/");
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
      setLocation("/");
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const demoAccounts = [
    { role: "Dispatcher", email: "dispatcher@resqlink.ai" },
    { role: "Supervisor", email: "supervisor@resqlink.ai" },
    { role: "Admin", email: "admin@resqlink.ai" },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#030305] text-foreground selection:bg-primary/30">
      {/* Left Branding Side */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden">
        <div className="absolute inset-0 radar-grid opacity-20 pointer-events-none" />
        <div className="absolute top-[-20%] left-[-20%] w-[70%] h-[70%] bg-primary/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="relative z-10 flex items-center">
          <ShieldAlert className="w-8 h-8 text-primary mr-3" />
          <span className="font-display font-bold text-3xl tracking-widest text-white">RESQ<span className="font-light text-white/70">LINK</span></span>
        </div>

        <div className="relative z-10 max-w-xl">
          <h1 className="text-5xl font-display font-bold leading-tight mb-6">
            Intelligent <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Emergency Dispatch</span>
          </h1>
          <p className="text-lg text-muted-foreground/80 font-mono leading-relaxed">
            AI-powered triage and command center for rapid emergency response coordination. Authenticate to access the grid.
          </p>
        </div>

        <div className="relative z-10 flex space-x-4 text-xs font-mono text-muted-foreground/50">
          <span>SECURE CONNECTION</span>
          <span>•</span>
          <span>NODE: US-EAST-1</span>
          <span>•</span>
          <span>v2.4.0</span>
        </div>
      </div>

      {/* Right Login Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10 bg-card/30 backdrop-blur-xl border-l border-border/30 shadow-2xl">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center lg:text-left lg:hidden mb-12 flex flex-col items-center">
            <ShieldAlert className="w-12 h-12 text-primary mb-4" />
            <h2 className="font-display font-bold text-3xl">RESQLINK</h2>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-display font-semibold tracking-tight">Access Terminal</h2>
            <p className="text-muted-foreground text-sm font-mono">Enter your operative credentials</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Operative ID (Email)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono"
                  placeholder="name@resqlink.ai"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Passcode</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-4 rounded-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_-5px_hsl(var(--primary))] hover:shadow-[0_0_25px_-5px_hsl(var(--primary))] transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Fingerprint className="w-5 h-5 mr-2" />
                  AUTHENTICATE
                </>
              )}
            </button>
          </form>

          <div className="pt-8 border-t border-border/30">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4 text-center">Quick Access Demos</p>
            <div className="grid grid-cols-3 gap-3">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("demo123");
                  }}
                  className="py-2 px-3 rounded-md text-xs font-medium border border-border/50 bg-background/50 hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  {acc.role}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
