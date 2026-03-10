export type UserRole = "admin" | "supervisor" | "dispatcher" | "user" | "department_officer";

const roleDashboards: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  supervisor: "/supervisor/dashboard",
  dispatcher: "/dispatcher/dashboard",
  user: "/user/dashboard",
  department_officer: "/dashboard", // Fallback - should be handled by login page
};

export function getRoleDashboard(role?: string | null): string {
  if (!role) return "/login";
  return roleDashboards[role as UserRole] || "/login";
}

export function isRole(role: string | null | undefined, allowed: UserRole[]): boolean {
  if (!role) return false;
  return allowed.includes(role as UserRole);
}
