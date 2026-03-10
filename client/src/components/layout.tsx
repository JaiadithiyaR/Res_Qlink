import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  Activity, 
  LayoutDashboard, 
  Map, 
  BarChart3, 
  Settings, 
  LogOut, 
  ShieldAlert,
  Menu
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { isRole, type UserRole } from "@/lib/role-paths";
import { SidebarMyRequest } from "@/components/sidebar-my-request";

interface NavItemType {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
}

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Role-based navigation
  const navItems: NavItemType[] = [
    // Admin
    ...(isRole(user?.role, ["admin"]) ? [
      { href: "/admin/dashboard", label: "Admin Panel", icon: LayoutDashboard, roles: ["admin"] as UserRole[] },
    ] : []),
    
    // Supervisor
    ...(isRole(user?.role, ["supervisor"]) ? [
      { href: "/supervisor/dashboard", label: "Operations", icon: LayoutDashboard, roles: ["supervisor"] as UserRole[] },
    ] : []),

    // Dispatcher
    ...(isRole(user?.role, ["dispatcher"]) ? [
      { href: "/dispatcher/dashboard", label: "Dispatch", icon: LayoutDashboard, roles: ["dispatcher"] as UserRole[] },
    ] : []),

    // User
    ...(isRole(user?.role, ["user"]) ? [
      { href: "/user/dashboard", label: "My Requests", icon: LayoutDashboard, roles: ["user"] as UserRole[] },
    ] : []),

    // Common items for non-users
    ...(user && !isRole(user.role, ["user"]) ? [
      { href: "/incidents", label: "Incidents", icon: Activity },
      { href: "/map", label: "Live Map", icon: Map },
      ...(isRole(user.role, ["admin", "supervisor"]) ? [
        { href: "/analytics", label: "Analytics", icon: BarChart3 },
      ] : []),
    ] : []),
  ];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border/50 bg-card/30 backdrop-blur-xl z-20">
        <div className="h-16 flex items-center px-6 border-b border-border/50">
          <ShieldAlert className="w-6 h-6 text-primary mr-3 animate-pulse" />
          <span className="font-display font-bold text-xl tracking-wider text-gradient">RESQ</span>
          <span className="font-display font-light text-xl tracking-wider text-muted-foreground">LINK</span>
        </div>
        
        <div className="p-4">
          <div className="px-3 py-2 text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2">
            {user?.role.toUpperCase()} MENU
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              const Icon = item.icon;
              
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={`
                    flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative
                    ${isActive 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                    }
                  `}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="active-nav"
                      className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {isRole(user?.role, ["user"]) && <SidebarMyRequest />}
        </div>

        <div className="mt-auto p-4 border-t border-border/50">
          <div className="flex items-center px-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm mr-3">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground font-mono truncate">{user?.role}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        {/* Mobile Header */}
        <header className="md:hidden h-16 flex items-center justify-between px-4 border-b border-border/50 bg-card/50 backdrop-blur-md">
          <div className="flex items-center">
            <ShieldAlert className="w-5 h-5 text-primary mr-2" />
            <span className="font-display font-bold text-lg text-gradient">RESQLINK</span>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-muted-foreground hover:text-foreground rounded-md"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-b border-border/50 bg-card overflow-hidden"
            >
              <nav className="p-4 space-y-2 max-h-[calc(100vh-8rem)] overflow-y-auto">
                {navItems.map((item) => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium ${location === item.href ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </Link>
                ))}
                
                <button onClick={handleLogout} className="w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium text-destructive">
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 overflow-auto bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] bg-opacity-5 relative">
          {/* Subtle background glow */}
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="h-full p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
