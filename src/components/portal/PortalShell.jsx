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

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-neutral-900 font-sans">
      <PortalTopBar badge={badge} />
      <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center md:text-left border-b border-neutral-200 pb-6">
          <h1 className="text-4xl font-serif text-black font-medium tracking-tight">{title}</h1>
          {subtitle ? (
            <p className="mt-2 text-sm text-neutral-500 uppercase tracking-widest font-bold">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
          <aside className="w-full md:w-64 shrink-0">
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-neutral-100">
              <nav className="flex md:flex-col p-1.5 overflow-x-auto scrollbar-hide gap-1 items-center">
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
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="flex md:hidden items-center gap-2 shrink-0 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-xs font-semibold">Logout</span>
                </button>
              </nav>
              <div className="hidden md:block border-t border-neutral-100 p-2 mt-2">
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

          <main className="flex-1 min-w-0">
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
    </div>
  );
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