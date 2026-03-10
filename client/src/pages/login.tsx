import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ShieldAlert, Fingerprint, Loader2, Shield, Flame, Heart, Users, Baby, CloudLightning } from "lucide-react";
import { useLocation } from "wouter";
import { getRoleDashboard } from "@/lib/role-paths";

const DEPARTMENTS = [
  { id: "police", label: "Police", icon: Shield, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  { id: "fire", label: "Fire", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/30" },
  { id: "ambulance", label: "Ambulance", icon: Heart, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/30" },
  { id: "women_helpline", label: "Women Care", icon: Users, color: "text-pink-500", bg: "bg-pink-500/10", border: "border-pink-500/30" },
  { id: "child_helpline", label: "Child Care", icon: Baby, color: "text-cyan-500", bg: "bg-cyan-500/10", border: "border-cyan-500/30" },
  { id: "disaster", label: "Disaster Mgmt", icon: CloudLightning, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/30" },
];

export default function Login() {
  const { login, isLoggingIn, user } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [loginMode, setLoginMode] = useState<"role" | "department">("role"); // role for admin/dispatcher, department for officers

  // Redirect if already logged in
  if (user) {
    setLocation(getRoleDashboard(user.role));
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const loginData: any = { email, password };
      if (loginMode === "department" && selectedDepartment) {
        loginData.department = selectedDepartment;
      }
      const loggedIn = await login(loginData);
      
      // If logging in as department officer, redirect to department dashboard
      if (loginMode === "department" && selectedDepartment) {
        setLocation(`/dept/${selectedDepartment}`);
      } else {
        setLocation(getRoleDashboard(loggedIn.role));
      }
    } catch (err) {
      // Error handled by mutation toast
    }
  };

  const demoAccounts = [
    { role: "Dispatcher", email: "dispatcher@resqlink.ai" },
    { role: "Supervisor", email: "supervisor@resqlink.ai" },
    { role: "Admin", email: "admin@resqlink.ai" },
    { role: "User", email: "user@resqlink.ai" },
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
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10 bg-card/30 backdrop-blur-xl border-l border-border/30 shadow-2xl overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center lg:text-left lg:hidden mb-12 flex flex-col items-center">
            <ShieldAlert className="w-12 h-12 text-primary mb-4" />
            <h2 className="font-display font-bold text-3xl">RESQLINK</h2>
          </div>

          {/* Login Mode Toggle */}
          <div className="flex gap-2 bg-background/50 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setLoginMode("role")}
              className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${
                loginMode === "role"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Command Center
            </button>
            <button
              type="button"
              onClick={() => setLoginMode("department")}
              className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${
                loginMode === "department"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Department Officer
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-display font-semibold tracking-tight">Access Terminal</h2>
            <p className="text-muted-foreground text-sm font-mono">
              {loginMode === "role" ? "Enter your operative credentials" : "Select your department and login"}
            </p>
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

              {/* Department Selection for Officers */}
              {loginMode === "department" && (
                <div className="space-y-2">
                  <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Select Department</label>
                  <div className="grid grid-cols-2 gap-2">
                    {DEPARTMENTS.map((dept) => {
                      const Icon = dept.icon;
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => setSelectedDepartment(dept.id)}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            selectedDepartment === dept.id
                              ? `${dept.bg} border-${dept.id} ${dept.color}`
                              : "bg-background/30 border-border/50 text-muted-foreground hover:border-border"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-xs font-medium">{dept.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || (loginMode === "department" && !selectedDepartment)}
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
            {loginMode === "role" ? (
              <>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4 text-center">Quick Access Demos</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                <div className="mt-4 text-xs font-mono text-muted-foreground/80 space-y-1">
                  <div>Admin: admin@resqlink.ai / demo123</div>
                  <div>Supervisor: supervisor@resqlink.ai / demo123</div>
                  <div>Dispatcher: dispatcher@resqlink.ai / demo123</div>
                  <div>User: user@resqlink.ai / demo123</div>
                </div>
              </>
            ) : (
              <div className="text-xs font-mono text-muted-foreground/80 space-y-2">
                <p className="text-center mb-3">Department Officer Credentials:</p>
                <div>Police: police@resqlink.ai / demo123</div>
                <div>Fire: fire@resqlink.ai / demo123</div>
                <div>Ambulance: ambulance@resqlink.ai / demo123</div>
                <div>Women Care: women@resqlink.ai / demo123</div>
                <div>Child Care: child@resqlink.ai / demo123</div>
                <div>Disaster: disaster@resqlink.ai / demo123</div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
