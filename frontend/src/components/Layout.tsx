import { useMemo, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Trophy, Calendar, Users, Home, Sparkles, X, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { useTenant } from "@/tenancy/TenantContext";
import { useFeature } from "@/features/useFeature";
import { useAdminAccess } from "@/admin/useAdminAccess";
import { useSuperAdminAccess } from "@/admin/useSuperAdminAccess";
import { AuthControls } from "@/auth/AuthControls";

const WavyMenuIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 6c3-2.5 6 2.5 9 0s6 2.5 9 0" />
    <path d="M3 12c3-2.5 6 2.5 9 0s6 2.5 9 0" />
    <path d="M3 18c3-2.5 6 2.5 9 0s6 2.5 9 0" />
  </svg>
);

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const tenant = useTenant();
  const leaderboard = useFeature("leaderboard");
  const events = useFeature("events");
  const adminAccess = useAdminAccess();
  const superAdminAccess = useSuperAdminAccess();

  const navItems = useMemo(() => {
    const items = [
      { to: "/app", icon: Home, label: "Dashboard", enabled: true },
      { to: "/app/clubs", icon: Users, label: "Clubs", enabled: true },
      { to: "/app/leaderboard", icon: Trophy, label: "Leaderboard", enabled: leaderboard.enabled },
      { to: "/app/events", icon: Calendar, label: "Events", enabled: events.enabled },
      { to: "/app/admin", icon: Shield, label: "Admin", enabled: adminAccess.status === "authorized" },
      { to: "/app/super-admin", icon: Shield, label: "Super Admin", enabled: superAdminAccess.status === "authorized" },
    ];
    return items.filter((i) => i.enabled);
  }, [leaderboard.enabled, events.enabled, adminAccess.status, superAdminAccess.status]);

  const closeMenu = () => setIsMobileMenuOpen(false);

  const Branding = () => {
    const readyTenant = tenant.status === "ready" ? tenant.tenant : null;
    const logoUrl = readyTenant?.logoUrl || "";
    const name = readyTenant?.name || "ClubNimbus";

    return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "p-2 rounded-xl border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] shrink-0",
          "tenant-bg-secondary"
        )}
        aria-hidden
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt=""
            className="w-6 h-6 object-contain"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <Sparkles className="w-6 h-6 text-stone-800" />
        )}
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
    </div>
    );
  };

  const NavLinks = () => (
    <div className="flex flex-col gap-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={closeMenu}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all whitespace-nowrap",
              isActive
                ? "bg-stone-100 text-stone-900 border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)]"
                : "text-stone-500 hover:bg-stone-50 hover:text-stone-900 border-2 border-transparent"
            )
          }
        >
          <item.icon className="w-5 h-5" />
          {item.label}
        </NavLink>
      ))}
    </div>
  );

  const SeasonWidget = () => (
    <div className="pt-8">
      <div className="bg-school-accent-pink/30 p-4 rounded-2xl border-2 border-stone-200">
        <h3 className="font-bold text-sm mb-1">Season 4 Ending Soon!</h3>
        <p className="text-xs text-stone-600 mb-3">Only 12 days left to earn club points.</p>
        <div className="w-full bg-white rounded-full h-2 border border-stone-200 overflow-hidden">
          <div className="bg-school-accent-pink h-full w-[80%]"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-school-paper border-b-2 border-stone-200 sticky top-0 z-30">
        <Branding />
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 bg-school-accent-blue rounded-xl border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-blue-200 transition-colors text-stone-800 shrink-0"
          aria-label="Open Menu"
        >
          <WavyMenuIcon className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex w-64 bg-school-paper border-r-2 border-stone-200 p-6 flex-col sticky top-0 h-screen z-10 shrink-0">
        <div className="mb-10">
          <Branding />
        </div>
        <NavLinks />
        <div className="mt-auto pt-8 flex flex-col gap-6">
          <SeasonWidget />
          <AuthControls />
        </div>
      </nav>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 bg-stone-900/20 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 right-0 w-4/5 max-w-sm bg-school-paper border-l-2 border-stone-200 p-6 flex flex-col z-50 md:hidden shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-stone-400 uppercase tracking-wider text-sm">Menu</span>
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={closeMenu}
                  className="p-2 bg-school-accent-pink rounded-xl border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-pink-200 transition-colors text-stone-800"
                  aria-label="Close Menu"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <NavLinks />
              </div>
              <div className="mt-8">
                <SeasonWidget />
                <div className="pt-6">
                  <AuthControls />
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
}
