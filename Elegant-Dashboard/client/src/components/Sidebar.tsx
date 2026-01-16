import { Link, useLocation } from "wouter";
import { LayoutDashboard, BarChart3, Bell, Settings, LogOut, CheckCircle2 } from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { label: "Painel", icon: LayoutDashboard, href: "/" },
    { label: "Painel de controle", icon: BarChart3, href: "/controls" },
    { label: "Notificações", icon: Bell, href: "/notifications" },
    { label: "Configurações", icon: Settings, href: "/settings" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-white border-r border-border/50 flex flex-col p-6 z-20 shadow-xl shadow-purple-900/5 hidden lg:flex">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10 px-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center text-white font-bold text-lg">
          M
        </div>
        <span className="font-display font-bold text-2xl text-foreground">MatDash</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        <div className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em] mb-4 px-4">Menu Principal</div>
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={`
              flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group
              ${isActive 
                ? "bg-primary text-white shadow-lg shadow-primary/25 font-medium" 
                : "text-muted-foreground hover:bg-purple-50 hover:text-primary"}
            `}>
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-muted-foreground group-hover:text-primary"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>


      {/* Logout */}
      <button className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded-2xl transition-colors">
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Sair</span>
      </button>
    </aside>
  );
}
