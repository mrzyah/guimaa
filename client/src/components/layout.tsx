import { Link, useLocation } from "wouter";
import {
  ShieldCheck,
  MessageSquareCode,
  Cookie,
  Code2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const tabs = [
    {
      href: "/",
      label: "Lấy Mã",
      icon: MessageSquareCode,
      active: location === "/",
    },
    {
      href: "/cookie",
      label: "Cài Cookie",
      icon: Cookie,
      active: location === "/cookie",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center glow-primary">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-tight">
                Tool lấy mã otp garena
              </h1>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Code2 className="w-2.5 h-2.5" />
                <span className="text-[10px]">dev by nhayy</span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  data-testid={`nav-${tab.href === "/" ? "home" : "cookie"}`}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
                    tab.active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <div className="max-w-lg mx-auto w-full px-4 py-6 flex-1">
          {children}
        </div>
      </main>

      <footer className="border-t border-border py-3">
        <p className="text-center text-[11px] text-muted-foreground">
          Tool dev by <span className="text-primary font-medium">nhayy</span> — Tự động quản lý vòng đời Cookie 24h
        </p>
      </footer>
    </div>
  );
}
