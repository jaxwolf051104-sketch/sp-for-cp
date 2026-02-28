import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  Activity, 
  Dna, 
  FlaskConical, 
  Microscope, 
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import mascotImg from "@assets/image_1772281712810.png";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: Activity },
    { href: "/drugs", label: "Drug Compounds", icon: FlaskConical },
    { href: "/patients", label: "Genetic Subjects", icon: Dna },
    { href: "/run-trial", label: "Simulation Engine", icon: Microscope },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background grid-pattern">
      {/* Mobile Header */}
      <div className={cn(
        "md:hidden fixed top-0 w-full z-50 glass-panel border-b-0 border-x-0 rounded-none transition-all duration-300",
        scrolled ? "bg-[#070e1a]/95 backdrop-blur-xl border-b border-cyan-500/20 shadow-lg" : "bg-transparent"
      )}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-cyan-400" />
            <span className="font-display font-bold text-lg neon-text">CLINI-SIM</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-cyan-400 hover:bg-cyan-950/30 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:sticky top-0 left-0 h-screen w-72 glass-panel border-y-0 border-l-0 rounded-none z-40 flex flex-col transition-transform duration-300",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6 flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 blur-md opacity-50 rounded-full" />
            <Activity className="w-8 h-8 text-cyan-300 relative z-10" />
          </div>
          <span className="font-display font-bold text-2xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
            CLINI<span className="text-white">-</span>SIM
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-8">
          {navItems.map((item) => {
            const isActive = location === item.href || (location.startsWith("/trials/") && item.href === "/dashboard");
            return (
              <Link key={item.href} href={item.href} className="block">
                <div
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer group",
                    isActive 
                      ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 shadow-[inset_0_0_20px_rgba(0,240,255,0.05)]" 
                      : "text-slate-400 hover:bg-white/5 hover:text-cyan-100"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5 transition-transform duration-300",
                    isActive ? "scale-110 drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" : "group-hover:scale-110"
                  )} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,240,255,1)]" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Mascot / Footer Area */}
        <div className="p-6 mt-auto">
          <div className="relative rounded-2xl overflow-hidden glass-panel p-4 group">
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/40 to-transparent z-10 mix-blend-overlay" />
            <img 
              src={mascotImg} 
              alt="AI Simulation Mascot" 
              className="w-full h-auto opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 mix-blend-screen"
            />
            <div className="relative z-20 mt-4 text-center">
              <p className="text-xs text-cyan-400/80 font-mono uppercase tracking-widest">System Status</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)] animate-pulse" />
                <span className="text-sm font-medium text-white">Online</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full md:w-auto min-w-0 pt-20 md:pt-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
