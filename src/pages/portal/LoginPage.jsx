import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Mail, Phone, User, Shield, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useBoutiqueAuth } from "../../contexts/BoutiqueAuthContext";
import { cn } from "../../utils/cn";

const MODES = [
  { id: "staff", label: "Staff", icon: Users },
  { id: "owner", label: "Owner", icon: Shield },
  { id: "customer", label: "Customer", icon: User },
];

const DEMO_ACCOUNTS = [
  {
    key: "rahul",
    short: "Staff",
    apply: (s) => {
      s.setMode("staff");
      s.setEmail("rahul@samaywatch.in");
      s.setPassword("staff");
    },
  },
  {
    key: "priya",
    short: "Staff 2",
    apply: (s) => {
      s.setMode("staff");
      s.setEmail("priya@samaywatch.in");
      s.setPassword("staff");
    },
  },
  {
    key: "owner",
    short: "Owner",
    apply: (s) => {
      s.setMode("owner");
      s.setEmail("hitesh@samaywatch.in");
      s.setPassword("owner");
    },
  },
  {
    key: "c1",
    short: "Cust 1",
    apply: (s) => {
      s.setMode("customer");
      s.setCustomerName("Aman Verma");
      s.setPhone("9876543210");
    },
  },
  {
    key: "c2",
    short: "Cust 2",
    apply: (s) => {
      s.setMode("customer");
      s.setCustomerName("Neha Kapoor");
      s.setPhone("9811122233");
    },
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginStaff, loginCustomer, resetMockData } = useBoutiqueAuth();
  const [mode, setMode] = useState("staff");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("rahul@samaywatch.in");
  const [password, setPassword] = useState("staff");
  const [phone, setPhone] = useState("9876543210");
  const [customerName, setCustomerName] = useState("Aman Verma");

  const setters = { setMode, setEmail, setPassword, setPhone, setCustomerName };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let res;
    if (mode === "customer") {
      res = await loginCustomer(customerName, phone);
      if (res.success) {
        toast.success("Welcome back");
        navigate("/customer");
      } else toast.error(res.message);
    } else {
      res = await loginStaff(email, password, mode);
      if (res.success) {
        toast.success("Signed in");
        navigate(mode === "owner" ? "/owner/overview" : "/staff/customers");
      } else toast.error(res.message);
    }
    setLoading(false);
  };

  return (
    <div
      className="h-screen w-screen overflow-hidden flex items-center justify-center p-4 bg-neutral-950 bg-cover bg-center"
      style={{ backgroundImage: "url(/auth-bg.png)" }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md max-h-[100dvh] flex flex-col"
      >
        <div className="text-center mb-4 shrink-0">
          <img
            src="https://res.cloudinary.com/dnrbahpzc/image/upload/v1777546626/samay-logo-removebg-preview_u9zwef.png"
            alt="Samay"
            className="h-10 w-auto object-contain mx-auto mb-2"
          />
          <h1 className="text-lg font-serif text-white font-medium leading-tight">Customer Data Portal</h1>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold">Mock · boutique CRM</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-neutral-100 flex flex-col min-h-0 overflow-hidden">
          <div className="flex border-b border-neutral-100 shrink-0">
            {MODES.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    setPassword(m.id === "owner" ? "owner" : m.id === "staff" ? "staff" : password);
                    setEmail(m.id === "owner" ? "hitesh@samaywatch.in" : "rahul@samaywatch.in");
                  }}
                  className={cn(
                    "flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1 transition-colors",
                    mode === m.id ? "bg-black text-white" : "text-neutral-500 hover:bg-neutral-50"
                  )}
                >
                  <Icon className="w-3 h-3" />
                  {m.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={onSubmit} className="p-5 space-y-3 shrink-0">
            {mode === "customer" ? (
              <div className="space-y-3">
                <Field label="Full name" icon={User}>
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={inputClass}
                    placeholder="As registered in boutique"
                    required
                  />
                </Field>
                <Field label="Mobile number" icon={Phone}>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                    placeholder="10-digit mobile"
                    required
                  />
                </Field>
              </div>
            ) : (
              <div className="space-y-3">
                <Field label="Email" icon={Mail}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </Field>
                <Field label="Password" icon={Lock}>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                    required
                  />
                </Field>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-black py-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-neutral-800 disabled:opacity-60"
              >
                {loading ? "…" : "Sign in"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMockData();
                  toast.success("Demo data reset");
                }}
                className="rounded-xl border border-neutral-200 px-3 py-2.5 text-[9px] font-bold text-neutral-500 hover:text-gold uppercase tracking-wider"
              >
                Reset
              </button>
            </div>
          </form>

          <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-3 shrink-0">
            <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400 mb-2">Tap demo account</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => d.apply(setters)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-neutral-700 hover:border-gold hover:text-black transition-colors"
                >
                  {d.short}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[9px] text-neutral-400 leading-snug">
              Staff/owner: passwords <span className="font-bold text-neutral-600">staff</span> /{" "}
              <span className="font-bold text-neutral-600">owner</span>. Customers: name + mobile.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium focus:border-black focus:bg-white focus:outline-none";

function Field({ label, icon: Icon, children, className }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[9px] font-black uppercase tracking-wider text-neutral-400 mb-1 flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {label}
      </span>
      {children}
    </label>
  );
}