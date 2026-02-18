"use client";

import { Button } from "@/components/ui/button";
import {
  Bell,
  Mail,
  Bookmark,
  UserCircle,
  LogOut,
  Home,
  Search,
} from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils"; // Standard Tailwind merge utility
import { paths } from "@/paths";
import { useAuthEndpoints } from "@/hooks/useAuthEndpoints";

interface SidebarContentProps {
  onAdminToggle?: () => void;
  onItemClick?: () => void; // Used to close drawer on mobile
}

export function SidebarContent({ onItemClick }: SidebarContentProps) {
  const { user, actions } = useAuthStore();
  const { logout } = useAuthEndpoints();
  const pathname = usePathname();
  const router = useRouter();

  const handleItemClick = (href: string, action?: () => void) => {
    if (action) {
      action();
    } else {
      router.push(href);
    }
    if (onItemClick) onItemClick();
  };

  // Helper to determine if link is active
  const isActive = (path: string) => {
    if (path === "/app") return pathname === "/app";
    return pathname.startsWith(path);
  };

  const navItems = [
    { label: "Home", href: "/app", icon: Home, route: paths.app.home },
    {
      label: "Search",
      href: "/app/search",
      icon: Search,
      route: paths.app.search,
    },
    {
      label: "Notifications",
      href: "/app/notifications",
      icon: Bell,
      route: paths.app.notifications,
    },
    {
      label: "Saved",
      href: "/app/saved",
      icon: Bookmark,
      route: paths.app.saved,
    },
    {
      label: "Profile",
      href: user ? `/app/u/${user.pseudonym}` : "/app/profile",
      icon: UserCircle,
      route: paths.app.profile,
    },
  ];

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        localStorage.removeItem("refresh_token");
      }
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      actions.logout();
      router.push(paths.auth.login);
    }
  };

  return (
    <div className="flex flex-col justify-between h-full bg-background my-4 p-4">
      <div className="text-2xl font-bold mb-8 text-primary px-3">Ichtaka</div>

      <nav className="space-y-2 flex-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              onClick={() => handleItemClick(item.href)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-full cursor-pointer transition-all",
                "hover:bg-secondary/50",
                // Active Styles
                active
                  ? "text-foreground font-bold bg-primary"
                  : "text-foreground",
              )}
            >
              <Icon className={cn("w-6 h-6", active && "stroke-[3px]")} />
              <span className="text-xl">{item.label}</span>
            </div>
          );
        })}

        {/* Logout - Special Case */}
        <div
          onClick={logout}
          className="flex items-center gap-3 text-destructive hover:bg-destructive/10 p-3 rounded-full cursor-pointer transition-colors mt-4"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-xl">Logout</span>
        </div>
      </nav>

      {/* Profile */}
      <div
        onClick={() => user && handleItemClick(`/app/u/${user.pseudonym}`)}
        className={cn(
          "flex items-center gap-3 p-3 rounded-full cursor-pointer transition-colors",
          user && isActive(`/app/u/${user.pseudonym}`)
            ? "bg-secondary text-primary"
            : "text-foreground hover:bg-secondary/50",
        )}
      >
        <UserCircle className="w-6 h-6" />
        <span className="text-sm font-medium">
          {user?.pseudonym || "Profile"}
        </span>
      </div>
    </div>
  );
}
