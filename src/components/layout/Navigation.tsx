import { NavLink } from "react-router-dom";
import { BookOpen, Home, Search, Sparkles, Heart, Calendar, Settings, Feather, FileText } from "lucide-react";
import { useAppContext } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
const navItems = [
  { to: "/", labelKey: "home", icon: Home, end: true },
  { to: "/read", labelKey: "read", icon: BookOpen },
  { to: "/pdf-studio", labelKey: "pdfStudio", icon: FileText },
  { to: "/search", labelKey: "search", icon: Search },
  { to: "/ai-chat", labelKey: "aiChat", icon: Sparkles },
  { to: "/reflection", labelKey: "aiReflection", icon: Feather },
  { to: "/plans", labelKey: "plans", icon: Calendar },
  { to: "/favorites", labelKey: "favorites", icon: Heart },
  { to: "/settings", labelKey: "settings", icon: Settings },
];

export function Navigation(): JSX.Element {
  const { language } = useAppContext();

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-background/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 overflow-x-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex min-w-[4.5rem] flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span className="whitespace-nowrap">{t(language, item.labelKey)}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <nav className="fixed left-0 top-0 z-40 hidden h-full w-24 flex-col border-r border-border/80 bg-background/95 py-4 backdrop-blur-xl md:flex">
        <div className="flex flex-1 flex-col gap-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex flex-col items-center gap-2 rounded-2xl px-3 py-3 text-xs font-medium transition",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span className="text-center leading-tight">{t(language, item.labelKey)}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
