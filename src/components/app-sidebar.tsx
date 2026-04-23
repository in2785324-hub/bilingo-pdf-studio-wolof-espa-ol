/*
Optional legacy sidebar reference.
This template does not use AppSidebar by default; the active shell navigation lives in
`src/components/layout/Navigation.tsx`.
If you switch back to a sidebar layout, customize this file to match your routes.
*/
import { BookOpen, Calendar, Heart, Home, Search, Settings, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarSeparator,
  SidebarInput,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuBadge,
} from "@/components/ui/sidebar";

const navItems = [
  { label: "Home", path: "/", icon: Home },
  { label: "Read", path: "/read", icon: BookOpen },
  { label: "Search", path: "/search", icon: Search },
  { label: "AI Chat", path: "/ai-chat", icon: Sparkles },
  { label: "Plans", path: "/plans", icon: Calendar },
  { label: "Favorites", path: "/favorites", icon: Heart },
  { label: "Settings", path: "/settings", icon: Settings },
];

export function AppSidebar(): JSX.Element {
  const { pathname } = useLocation();
  const isPathActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="h-6 w-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-600" />
          <span className="text-sm font-medium">Reading App Sidebar</span>
        </div>
        <SidebarInput placeholder="Search sections" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton asChild isActive={isPathActive(item.path)}>
                  <Link to={item.path}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Quick Links</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPathActive("/favorites")}>
                <Link to="/favorites">
                  <Heart />
                  <span>Saved Items</span>
                </Link>
              </SidebarMenuButton>
              <SidebarMenuBadge>Live</SidebarMenuBadge>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPathActive("/plans")}>
                <Link to="/plans">
                  <Calendar />
                  <span>Plan Progress</span>
                </Link>
              </SidebarMenuButton>
              <SidebarMenuAction>
                <Sparkles className="size-4" />
              </SidebarMenuAction>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="px-2 text-xs text-muted-foreground">
          Optional sidebar shell. Default navigation uses the bottom/rail navigation component.
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
