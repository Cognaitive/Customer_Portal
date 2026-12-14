import { Link } from "react-router-dom";
import { cn } from "../../utils/cn";

export default function PortalTopBar({ badge }) {
  return (
    <motionStrip>
      <div className="bg-neutral-950 text-neutral-200 text-[11px] sm:text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold uppercase tracking-[0.2em] text-gold">Kamla Nagar Boutique</span>
          <span className="text-neutral-400 font-medium">
            Customer data portal
            {badge ? (
              <span className="ml-2 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-gold">
                {badge}
              </span>
            ) : null}
          </span>
        </div>
      </div>
      <header className="border-b border-neutral-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="https://res.cloudinary.com/dnrbahpzc/image/upload/v1777546626/samay-logo-removebg-preview_u9zwef.png"
              alt="Samay Watch"
              className="h-10 w-auto object-contain"
            />
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-gold">Samay Watch</p>
              <p className="text-sm font-serif text-black font-medium tracking-tight group-hover:text-gold transition-colors">
                Customer Portal
              </p>
            </div>
          </Link>
          <p className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Mock data · IMS wiring later
          </p>
        </div>
      </header>
    </motionStrip>
  );
}

function motionStrip({ children }) {
  return <div className={cn("font-sans")}>{children}</div>;
}