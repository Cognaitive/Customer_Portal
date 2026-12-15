import { ChevronRight, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import PortalTopBar from "./PortalTopBar";
import { useBoutiqueAuth } from "../../contexts/BoutiqueAuthContext";
import { cn } from "../../utils/cn";

export default function PortalShell({ title, subtitle, tabs, badge }) {
  const { logout } = useBoutiqueAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navButtons = (
    <>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active =
          location.pathname === tab.path ||
          tab.match?.(location.pathname) ||
          (tab.path === "/owner/overview" && location.pathname === "/owner");
        return (
          <button
            key={tab.path}
            type="button"
            onClick={() => navigate(tab.path)}
            className={cn(
              "flex items-center justify-between shrink-0 md:w-full px-4 py-2.5 md:py-3.5 rounded-xl transition-all duration-300",
              active
                ? "bg-black text-white shadow-md"
                : "text-neutral-600 hover:bg-neutral-50 hover:text-black"
            )}
          >
            <div className="flex items-center gap-2">
              <Icon strokeWidth={active ? 2.5 : 1.5} className="w-4 h-4" />
              <span className="text-xs md:text-sm font-semibold tracking-wide whitespace-nowrap">
                {tab.label}
              </span>
            </div>
            {active ? <ChevronRight className="w-4 h-4 opacity-50 hidden md:block" /> : null}
          </button>
        );
      })}
    </>
  );

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-[#F6F6F6] text-neutral-900 font-sans">
      {/* Fixed top: boutique strip + logo + page title */}
      <div className="shrink-0 z-20 bg-[#F6F6F6]">
        <PortalTopBar badge={badge} />
        <CardinalSpacer className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 border-b border-neutral-200">
          <h1 className="text-3xl sm:text-4xl font-serif text-black font-medium tracking-tight text-center md:text-left">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-xs sm:text-sm text-neutral-500 uppercase tracking-widest font-bold text-center md:text-left">
              {subtitle}
            </p>
          ) : null}
        </CardinalSpacer>
      </div>

      {/* Fixed mobile nav */}
      <div className="md:hidden shrink-0 z-10 border-b border-neutral-200 bg-[#F6F6F6]">
        <CardinalSpacer className="px-4 py-2">
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-neutral-100 p-1.5">
            <nav className="flex overflow-x-auto scrollbar-hide gap-1 items-center">
              {navButtons}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="flex items-center gap-2 shrink-0 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-xs font-semibold">Logout</span>
              </button>
            </nav>
          </div>
        </CardinalSpacer>
      </div>

      {/* Sidebar (fixed) + scrolling main */}
      <div className="flex flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 gap-8 lg:gap-12">
        <aside className="hidden md:flex w-64 shrink-0 flex-col py-6">
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-neutral-100 flex flex-col max-h-full">
            <nav className="flex flex-col p-1.5 gap-1 overflow-y-auto">{navButtons}</nav>
            <div className="border-t border-neutral-100 p-2 mt-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-semibold tracking-wide">Logout</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function CardinalSpacer({ children, className }) {
  return <div className={cn(className)}>{children}</div>;
}

export function PortalCard({ title, children, className }) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-neutral-100 p-6 md:p-8",
        className
      )}
    >
      {title ? (
        <h2 className="text-xl font-serif text-black font-bold mb-6 border-b border-neutral-100 pb-4">
          {title}
        </h2>
      ) : null}
      {children}
    </div>
  );
}