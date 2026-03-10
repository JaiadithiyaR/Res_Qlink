import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { getRoleDashboard, isRole, type UserRole } from "@/lib/role-paths";

// Pages
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Incidents from "@/pages/incidents";
import CreateIncident from "@/pages/create-incident";
import IncidentDetail from "@/pages/incident-detail";
import Analytics from "@/pages/analytics";
import MapPage from "@/pages/map";
import AdminDashboard from "@/pages/admin-dashboard";
import SupervisorDashboard from "@/pages/supervisor-dashboard";
import DispatcherDashboard from "@/pages/dispatcher-dashboard";
import UserDashboard from "@/pages/user-dashboard";
// Department Dashboards
import PoliceDepartmentDashboard from "@/pages/dept-police";
import FireDepartmentDashboard from "@/pages/dept-fire";
import AmbulanceDepartmentDashboard from "@/pages/dept-ambulance";
import WomenCareDepartmentDashboard from "@/pages/dept-women";
import ChildCareDepartmentDashboard from "@/pages/dept-child";
import DisasterManagementDashboard from "@/pages/dept-disaster";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="h-screen w-full flex items-center justify-center bg-[#030305] text-primary font-mono animate-pulse">Establishing connection...</div>;
  if (!user) return <Redirect to="/login" />;
  
  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function RoleRoute({ component: Component, allowed }: { component: React.ComponentType; allowed: UserRole[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center bg-[#030305] text-primary font-mono animate-pulse">Establishing connection...</div>;
  if (!user) return <Redirect to="/login" />;
  if (!isRole(user.role, allowed)) return <Redirect to={getRoleDashboard(user.role)} />;

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function HomeRedirect() {
  const { user } = useAuth();
  return <Redirect to={getRoleDashboard(user?.role)} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/map">
        <ProtectedRoute component={MapPage} />
      </Route>
      
      {/* Protected Routes */}
      <Route path="/">
        <ProtectedRoute component={HomeRedirect} />
      </Route>
      <Route path="/admin/dashboard">
        <RoleRoute component={AdminDashboard} allowed={["admin"]} />
      </Route>
      <Route path="/supervisor/dashboard">
        <RoleRoute component={SupervisorDashboard} allowed={["supervisor", "admin"]} />
      </Route>
      <Route path="/dispatcher/dashboard">
        <RoleRoute component={DispatcherDashboard} allowed={["dispatcher", "supervisor", "admin"]} />
      </Route>
      <Route path="/user/dashboard">
        <RoleRoute component={UserDashboard} allowed={["user", "dispatcher", "supervisor", "admin"]} />
      </Route>
      <Route path="/dashboard">
        <RoleRoute component={Dashboard} allowed={["dispatcher", "supervisor", "admin"]} />
      </Route>
      <Route path="/incidents">
        <RoleRoute component={Incidents} allowed={["user", "dispatcher", "supervisor", "admin", "department_officer"]} />
      </Route>
      <Route path="/incidents/new">
        <RoleRoute component={CreateIncident} allowed={["user", "dispatcher", "supervisor", "admin", "department_officer"]} />
      </Route>
      <Route path="/incidents/:id">
        <RoleRoute component={IncidentDetail} allowed={["user", "dispatcher", "supervisor", "admin", "department_officer"]} />
      </Route>
      <Route path="/analytics">
        <RoleRoute component={Analytics} allowed={["supervisor", "admin"]} />
      </Route>
      
      {/* Department Dashboards - Accessible to all authenticated users */}
      <Route path="/dept/police">
        <ProtectedRoute component={PoliceDepartmentDashboard} />
      </Route>
      <Route path="/dept/fire">
        <ProtectedRoute component={FireDepartmentDashboard} />
      </Route>
      <Route path="/dept/ambulance">
        <ProtectedRoute component={AmbulanceDepartmentDashboard} />
      </Route>
      <Route path="/dept/women">
        <ProtectedRoute component={WomenCareDepartmentDashboard} />
      </Route>
      <Route path="/dept/child">
        <ProtectedRoute component={ChildCareDepartmentDashboard} />
      </Route>
      <Route path="/dept/disaster">
        <ProtectedRoute component={DisasterManagementDashboard} />
      </Route>
      
      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
