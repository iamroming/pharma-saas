import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Building2, Pill, Package, ShoppingCart, TrendingUp, ShoppingBag,
  Users, Truck, UserCheck, Calculator, UserCog, Users2, BarChart3, Settings, CreditCard,
  LogOut, Menu, X, Moon, Sun, Bell
} from 'lucide-react';

// Types
interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'employee';
  branchId?: string;
}

interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  manager: string;
}

interface Medicine {
  id: string;
  name: string;
  barcode: string;
  hsn: string;
  mrp: number;
  sellingPrice: number;
  batch: string;
  expiry: string;
  stock: number;
  branchId: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  gender: string;
  branchId: string;
}

interface Sale {
  id: string;
  date: string;
  customer: string;
  items: Array<{name: string; qty: number; price: number; gst: number}>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  branchId: string;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  invoiceLimit: number;
}

// Mock Data Store
let mockData = {
  users: [
    { id: 'u1', email: 'owner@pharma.com', name: 'Rajesh Sharma', role: 'owner' as const },
    { id: 'u2', email: 'emp@pharma.com', name: 'Priya Patel', role: 'employee' as const, branchId: 'b1' }
  ],
  branches: [
    { id: 'b1', name: 'Main Branch - Mumbai', code: 'MUM01', address: '123 MG Road', city: 'Mumbai', state: 'Maharashtra', phone: '9876543210', email: 'mumbai@pharma.com', manager: 'Amit Kumar' },
    { id: 'b2', name: 'Delhi Branch', code: 'DEL02', address: '45 Connaught Place', city: 'Delhi', state: 'Delhi', phone: '9876543211', email: 'delhi@pharma.com', manager: 'Sunita Rao' }
  ],
  medicines: [
    { id: 'm1', name: 'Paracetamol 500mg', barcode: '8901234567890', hsn: '3004', mrp: 45, sellingPrice: 38, batch: 'BATCH001', expiry: '2025-12-15', stock: 245, branchId: 'b1' },
    { id: 'm2', name: 'Amoxicillin 250mg', barcode: '8901234567891', hsn: '3004', mrp: 120, sellingPrice: 105, batch: 'BATCH002', expiry: '2025-08-20', stock: 18, branchId: 'b1' },
    { id: 'm3', name: 'Crocin 650', barcode: '8901234567892', hsn: '3004', mrp: 32, sellingPrice: 29, batch: 'BATCH003', expiry: '2025-09-10', stock: 89, branchId: 'b1' },
  ] as Medicine[],
  customers: [
    { id: 'c1', name: 'Rahul Verma', phone: '9988776655', email: 'rahul@email.com', address: '45 Andheri West', gender: 'Male', branchId: 'b1' },
    { id: 'c2', name: 'Sneha Gupta', phone: '8877665544', email: 'sneha@email.com', address: '12 Bandra', gender: 'Female', branchId: 'b1' },
  ] as Customer[],
  sales: [] as Sale[],
  inventory: [] as any[],
  purchases: [] as any[],
  doctors: [] as any[],
  employees: [] as any[],
  invites: [] as any[],
  accounting: { income: [] as any[], expenses: [] as any[] },
  subscription: { plan: 'pro', expires: '2025-12-31', status: 'active' }
};

// Toast System
const ToastContext = React.createContext<any>(null);

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<any[]>([]);

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 space-y-3">
        <AnimatePresence>
          {toasts.map(toast => (
            <div key={toast.id} className={`toast px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-medium backdrop-blur-xl border ${toast.type === 'success' ? 'bg-violet-600/90 border-violet-400/30 text-white' : 'bg-rose-600/90 border-rose-400/30 text-white'}`}>
              {toast.message}
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  return React.useContext(ToastContext);
}

// Auth Context
const AuthContext = React.createContext<any>(null);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('dark') === 'true');

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('dark', darkMode.toString());
  }, [darkMode]);

  const login = (email: string, password: string) => {
    const found = mockData.users.find(u => u.email === email);
    if (found) {
      setUser(found);
      return found.role;
    }
    return null;
  };

  const registerWithGoogle = () => {
    const newUser = { id: 'u' + Date.now(), email: 'newuser@pharma.com', name: 'New Owner', role: 'owner' as const };
    mockData.users.push(newUser);
    setUser(newUser);
    return 'owner';
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, registerWithGoogle, logout, darkMode, setDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() { return React.useContext(AuthContext); }

// Plan Guard
const PlanGuard = ({ children, feature }: { children: React.ReactNode; feature: string }) => {
  const sub = mockData.subscription;
  const isPro = sub.plan === 'pro' || sub.plan === 'enterprise';
  const isLocked = !isPro && ['accounting', 'employees', 'reports', 'settings'].includes(feature);

  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <CreditCard className="w-16 h-16 text-indigo-400 mb-4" />
        <h3 className="text-2xl font-semibold mb-2">Pro Feature</h3>
        <p className="text-slate-400 max-w-xs mb-6">Upgrade to unlock {feature}. Manage your subscription in Settings.</p>
        <button onClick={() => window.location.href = '/subscription'} className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 rounded-2xl text-white font-semibold transition-all shadow-lg shadow-violet-500/25">
          Upgrade Now
        </button>
      </div>
    );
  }
  return <>{children}</>;
};

// Sidebar Component
const Sidebar = ({ isOpen, setIsOpen, currentPage, setCurrentPage }: any) => {
  const { user, logout } = useAuth();
  const isEmployee = user?.role === 'employee';

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', page: 'dashboard' },
    { icon: Building2, label: 'Branches', page: 'branches', ownerOnly: true },
    { icon: Pill, label: 'Medicines', page: 'medicines' },
    { icon: Package, label: 'Inventory', page: 'inventory' },
    { icon: ShoppingCart, label: 'POS Billing', page: 'pos' },
    { icon: TrendingUp, label: 'Sales', page: 'sales' },
    { icon: ShoppingBag, label: 'Purchases', page: 'purchases' },
    { icon: Users, label: 'Customers', page: 'customers' },
    { icon: Truck, label: 'Suppliers', page: 'suppliers' },
    { icon: UserCheck, label: 'Doctors', page: 'doctors' },
    { icon: Calculator, label: 'Accounting', page: 'accounting', pro: true },
    { icon: UserCog, label: 'Employees', page: 'employees', pro: true },
    { icon: Users2, label: 'Team', page: 'team', ownerOnly: true },
    { icon: BarChart3, label: 'Reports', page: 'reports', pro: true },
    { icon: Settings, label: 'Settings', page: 'settings', pro: true },
    { icon: CreditCard, label: 'Subscription', page: 'subscription', ownerOnly: true },
  ];

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#0c0a1d] border-r border-violet-500/10 transform transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:block`}>
        <div className="flex flex-col h-full">
          <div className="px-6 py-7 border-b border-violet-500/10 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-xl tracking-tight text-white">PharmaFlow</div>
              <div className="text-[10px] text-violet-400 -mt-0.5 tracking-widest">PHARMACY OS</div>
            </div>
          </div>

          <div className="px-3 py-4 flex-1 overflow-y-auto">
            {navItems.map(item => {
              if ((item.ownerOnly && isEmployee) || (item.pro && isEmployee)) return null;
              const Icon = item.icon;
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  onClick={() => { setCurrentPage(item.page); setIsOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl mb-1 text-sm font-medium transition-all ${isActive ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <Icon className="w-[18px] h-[18px]" /> {item.label}
                  {item.pro && <span className="ml-auto text-[9px] px-2 py-0.5 bg-violet-500/20 rounded-full text-violet-400 font-semibold tracking-wider">PRO</span>}
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-violet-500/10">
            <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all">
              <LogOut className="w-[18px] h-[18px]" /> Sign Out
            </button>
          </div>
        </div>
      </div>
      {isOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden" onClick={() => setIsOpen(false)} />}
    </>
  );
};

// Top Bar
const TopBar = ({ currentPage, setCurrentPage }: any) => {
  const { user, darkMode, setDarkMode } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="h-16 border-b border-violet-500/10 bg-[#0c0a1d]/80 backdrop-blur-xl flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button onClick={() => {}} className="lg:hidden text-slate-400 hover:text-white transition-colors"><Menu className="w-5 h-5" /></button>
        <div className="font-semibold text-xl tracking-tight capitalize">{currentPage}</div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold tracking-wide">
          PRO PLAN • 184 days left
        </div>

        <button onClick={() => setDarkMode(!darkMode)} className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-slate-400 hover:text-white">
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-slate-400 hover:text-white relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
        </button>

        <div className="relative">
          <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 transition-all">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center text-xs font-bold shadow-lg shadow-violet-500/20">{user?.name[0]}</div>
            <span className="text-sm font-medium hidden md:block">{user?.name.split(' ')[0]}</span>
          </button>
          {showProfile && (
            <div className="absolute right-0 mt-3 w-60 bg-[#1a1730] border border-violet-500/15 rounded-2xl py-2 shadow-2xl shadow-black/50 z-50">
              <div className="px-5 py-4 border-b border-violet-500/10">
                <div className="font-semibold text-white">{user?.name}</div>
                <div className="text-xs text-slate-400 mt-0.5">{user?.email}</div>
              </div>
              <button onClick={() => setCurrentPage('settings')} className="w-full px-5 py-3 text-left text-sm text-slate-300 hover:bg-white/5 transition-colors">Account Settings</button>
              <button onClick={() => setCurrentPage('subscription')} className="w-full px-5 py-3 text-left text-sm text-slate-300 hover:bg-white/5 transition-colors">Subscription</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Landing Page
const Landing = () => {
  const { registerWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleRegister = () => {
    const role = registerWithGoogle();
    if (role === 'owner') navigate('/setup');
  };

  return (
    <div className="min-h-screen bg-[#0c0a1d] text-white">
      {/* Nav */}
      <nav className="border-b border-violet-500/10 bg-[#0c0a1d]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Pill className="w-5 h-5" />
            </div>
            <span className="font-bold text-2xl tracking-tight">PharmaFlow</span>
          </div>
          <div className="flex gap-4">
            <button onClick={() => navigate('/login')} className="px-5 py-2.5 text-sm font-medium hover:text-violet-400 transition-colors">Login</button>
            <button onClick={handleRegister} className="px-6 py-2.5 rounded-2xl bg-white text-[#0c0a1d] font-semibold text-sm hover:bg-slate-200 transition-colors">Get Started Free</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16 text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="inline-block px-5 py-1.5 text-xs tracking-[4px] font-mono mb-6 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400">INDIA'S #1 PHARMACY OS</div>
        <h1 className="text-7xl font-semibold tracking-tighter mb-6 leading-tight">Run your pharmacy.<br />The modern way.</h1>
        <p className="text-xl text-slate-400 max-w-lg mx-auto mb-10 leading-relaxed">Complete GST-compliant pharmacy management for Indian pharmacies. Inventory, Billing, Accounting, Teams — all in one beautiful interface.</p>
        <div className="flex gap-4 justify-center">
          <button onClick={handleRegister} className="px-9 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-lg font-semibold transition-all shadow-xl shadow-violet-500/25">Start 30-day Free Trial</button>
          <button onClick={() => navigate('/login')} className="px-9 py-4 rounded-2xl border border-white/15 hover:bg-white/5 text-lg font-medium transition-all">Sign In</button>
        </div>
        <div className="mt-10 text-xs text-slate-500 tracking-wider">Trusted by 3,200+ pharmacies across India</div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-28">
        <div className="w-full h-80 rounded-3xl bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 border border-violet-500/10 flex items-center justify-center text-slate-500 text-sm">
          Dashboard Preview
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-6 pb-28">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: "Real-time Inventory", desc: "Live stock tracking, batch-wise expiry alerts and automatic reorder suggestions.", color: "from-violet-500/20 to-indigo-500/20" },
            { title: "POS & GST Billing", desc: "Lightning fast billing with per-item GST, discounts & instant invoice printing.", color: "from-fuchsia-500/20 to-pink-500/20" },
            { title: "Team & Multi-Branch", desc: "Invite team members, manage branches & control access with role-based permissions.", color: "from-cyan-500/20 to-blue-500/20" }
          ].map((f, i) => (
            <div key={i} className={`glass p-8 rounded-3xl border border-white/5 hover:border-violet-500/20 transition-all group`}>
              <div className={`w-12 h-12 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <Pill className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="font-semibold text-xl mb-3">{f.title}</h3>
              <p className="text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-[#08071a] py-24 border-t border-violet-500/10">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="text-violet-400 font-semibold tracking-widest text-sm mb-4">PRICING</div>
          <div className="text-5xl font-semibold tracking-tight mb-12">Simple pricing.<br />No hidden fees.</div>
          <div className="grid md:grid-cols-3 gap-6">
            {[{name:'Starter', price:0, limit:200}, {name:'Pro', price:1499, limit:1500}, {name:'Enterprise', price:3999, limit:9999}].map((p,i) => (
              <div key={i} className={`glass p-8 rounded-3xl text-left border transition-all hover:border-violet-500/30 ${i===1 ? 'border-violet-500/40 bg-violet-500/5 scale-[1.02] shadow-xl shadow-violet-500/10' : 'border-white/5'}`}>
                <div className="font-semibold text-lg text-white">{p.name}</div>
                <div className="text-6xl font-semibold tracking-tighter mt-5 mb-1">₹{p.price}<span className="text-2xl align-super font-normal text-slate-500">/mo</span></div>
                <div className="text-sm text-violet-400 mb-8 font-medium">{p.limit} invoices / month</div>
                <button onClick={handleRegister} className="w-full py-4 bg-white text-[#0c0a1d] rounded-2xl font-semibold hover:bg-slate-200 transition-colors">Start Free Trial</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center py-10 text-xs text-slate-500 tracking-wider">© PharmaFlow 2025 — Built for Indian Pharmacies</div>
    </div>
  );
};

// Main App
function MainApp() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  if (!user) return null;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'branches': return <Branches />;
      case 'medicines': return <Medicines />;
      case 'inventory': return <Inventory />;
      case 'pos': return <POS />;
      case 'sales': return <Sales />;
      case 'purchases': return <Purchases />;
      case 'customers': return <Customers />;
      case 'suppliers': return <Suppliers />;
      case 'doctors': return <Doctors />;
      case 'accounting': return <Accounting />;
      case 'employees': return <Employees />;
      case 'team': return <Team />;
      case 'reports': return <Reports />;
      case 'settings': return <SettingsPage />;
      case 'subscription': return <Subscription />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-[#0c0a1d] text-white overflow-hidden">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <div className="flex-1 overflow-auto p-6 lg:p-8 bg-[#0a0920]">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

// Dashboard
function Dashboard() {
  const kpis = [
    { label: 'Medicines', value: '1,284', change: '+42', color: 'from-violet-500 to-indigo-600' },
    { label: 'Customers', value: '638', change: '+19', color: 'from-fuchsia-500 to-pink-600' },
    { label: 'Suppliers', value: '47', change: '', color: 'from-cyan-500 to-blue-600' },
    { label: 'Invoices', value: '1,029', change: '+84', color: 'from-amber-500 to-orange-600' }
  ];
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-4xl font-semibold tracking-tighter">Good morning, Rajesh.</h2>
        <p className="text-slate-400 mt-1">Here's what's happening at your pharmacy today.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {kpis.map((k, i) => (
          <div key={i} className="glass p-6 rounded-3xl border border-white/5 hover:border-violet-500/20 transition-all group">
            <div className="text-sm text-slate-400 font-medium">{k.label}</div>
            <div className="flex items-end justify-between mt-3">
              <div className="text-4xl font-semibold tracking-tighter">{k.value}</div>
              {k.change && <div className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-1 rounded-lg">{k.change}</div>}
            </div>
          </div>
        ))}
      </div>
      <div className="glass p-8 rounded-3xl border border-white/5">
        <div className="text-lg font-semibold mb-2">Welcome to PharmaFlow</div>
        <p className="text-slate-400">Your complete Indian pharmacy operating system. Start by adding medicines or recording your first sale.</p>
      </div>
    </div>
  );
}

// Branches
function Branches() {
  const [branches, setBranches] = useState(mockData.branches);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<any>({});

  const saveBranch = () => {
    if (!form.name) return;
    const newB = { ...form, id: 'b' + Date.now() };
    mockData.branches.push(newB);
    setBranches([...mockData.branches]);
    setShowModal(false); setForm({});
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-semibold tracking-tight">Branches</h2>
        <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 rounded-2xl text-sm font-semibold transition-all shadow-lg shadow-violet-500/25">+ New Branch</button>
      </div>
      <div className="glass rounded-3xl overflow-hidden border border-white/5">
        <table className="w-full">
          <thead><tr className="border-b border-violet-500/10 text-xs text-left text-slate-400 uppercase tracking-wider"><th className="px-6 py-4">Branch</th><th>City</th><th>Manager</th><th>Phone</th><th></th></tr></thead>
          <tbody>{branches.map(b => <tr key={b.id} className="table-row border-b border-white/5"><td className="px-6 py-5 font-medium">{b.name}</td><td className="text-slate-300">{b.city}</td><td className="text-slate-300">{b.manager}</td><td className="text-slate-300">{b.phone}</td><td className="pr-6 text-right"><button className="text-xs px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl transition-colors">View Stats</button></td></tr>)}</tbody>
        </table>
      </div>
      {showModal && <Modal title="Add Branch" onClose={() => setShowModal(false)}>
        <input placeholder="Branch Name" className="input" onChange={e => setForm({...form, name:e.target.value})} />
        <input placeholder="City" className="input mt-3" onChange={e => setForm({...form, city:e.target.value})} />
        <button onClick={saveBranch} className="btn-primary mt-5 w-full">Create Branch</button>
      </Modal>}
    </div>
  );
}

// Placeholder pages
function Medicines() {
  return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Medicines Catalog</h2><div className="glass p-8 rounded-3xl border border-white/5">Medicine management with multi-batch support.</div></div>;
}

function Inventory() {
  return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Inventory</h2><div className="glass p-8 rounded-3xl border border-white/5">Stock management with alerts and adjustments.</div></div>;
}

function POS() {
  const toast = useToast();
  return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">POS Billing</h2><div className="glass p-8 rounded-3xl border border-white/5">Point of sale with GST and stock validation.</div><button onClick={() => toast.addToast('Invoice created!')} className="mt-4 px-6 py-3 bg-violet-600 hover:bg-violet-700 rounded-2xl font-semibold transition-all shadow-lg shadow-violet-500/25">Simulate Checkout</button></div>;
}

function Sales() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Sales History</h2><div className="glass p-8 rounded-3xl border border-white/5">Sales records with search and filters.</div></div>; }
function Purchases() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Purchases</h2><div className="glass p-8 rounded-3xl border border-white/5">Purchase management with stock updates.</div></div>; }
function Customers() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Customers</h2><div className="glass p-8 rounded-3xl border border-white/5">Customer database management.</div></div>; }
function Suppliers() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Suppliers</h2><div className="glass p-8 rounded-3xl border border-white/5">Supplier management.</div></div>; }
function Doctors() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Doctors</h2><div className="glass p-8 rounded-3xl border border-white/5">Doctor profiles and prescriptions.</div></div>; }
function Accounting() { return <PlanGuard feature="accounting"><div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Accounting</h2><div className="glass p-8 rounded-3xl border border-white/5">Income, expenses and P&L.</div></div></PlanGuard>; }
function Employees() { return <PlanGuard feature="employees"><div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Employees</h2><div className="glass p-8 rounded-3xl border border-white/5">Payroll and salary management.</div></div></PlanGuard>; }
function Team() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Team & Invites</h2><div className="glass p-8 rounded-3xl border border-white/5">Team invitations.</div></div>; }
function Reports() { return <PlanGuard feature="reports"><div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Reports</h2><div className="glass p-8 rounded-3xl border border-white/5">Analytics and charts.</div></div></PlanGuard>; }
function SettingsPage() { return <PlanGuard feature="settings"><div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Settings</h2><div className="glass p-8 rounded-3xl border border-white/5">Business configuration.</div></div></PlanGuard>; }
function Subscription() { return <div><h2 className="text-3xl font-semibold mb-6 tracking-tight">Subscription</h2><div className="glass p-8 rounded-3xl border border-white/5">Plan management and billing.</div></div>; }

// Modal
function Modal({ title, children, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="modal glass w-full max-w-md rounded-3xl p-7 border border-violet-500/15 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between mb-6"><div className="font-semibold text-xl">{title}</div><button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button></div>
        {children}
      </div>
    </div>
  );
}

// Login
function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('owner@pharma.com');

  const handleLogin = () => {
    const role = login(email, 'demo');
    if (role) navigate(role === 'owner' && !mockData.branches.length ? '/setup' : '/app');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0c0a1d] text-white relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="w-full max-w-sm px-6 relative z-10">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-violet-500/30">
            <Pill className="w-7 h-7" />
          </div>
          <div className="font-bold text-3xl tracking-tight">PharmaFlow</div>
        </div>
        <div className="glass p-8 rounded-3xl border border-violet-500/15">
          <div className="text-xl font-semibold mb-6 text-center">Sign in to continue</div>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input w-full mb-3" placeholder="Email address" />
          <input type="password" defaultValue="demo" className="input w-full mb-6" placeholder="Password" />
          <button onClick={handleLogin} className="btn-primary w-full">Sign In</button>
          <div className="text-center mt-5 text-sm text-violet-400 cursor-pointer hover:text-violet-300 transition-colors" onClick={() => navigate('/')}>← Back to home</div>
        </div>
      </div>
    </div>
  );
}

// Setup
function Setup() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#0c0a1d] flex items-center justify-center text-white relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="max-w-md w-full px-6 relative z-10">
        <div className="glass p-8 rounded-3xl border border-violet-500/15">
          <div className="font-semibold text-3xl mb-1 tracking-tight">Setup your Pharmacy</div>
          <p className="text-sm text-slate-400 mb-6">Tell us about your business</p>
          <input className="input mb-3" placeholder="Business Name" defaultValue="Sharma Medicals" />
          <input className="input mb-3" placeholder="Phone" defaultValue="9876543210" />
          <input className="input mb-3" placeholder="Address" defaultValue="123 MG Road, Mumbai" />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="Currency" defaultValue="INR" />
            <input className="input" placeholder="Tax Rate" defaultValue="18" />
          </div>
          <button onClick={() => navigate('/app')} className="btn-primary w-full mt-6">Complete Setup & Continue</button>
        </div>
      </div>
    </div>
  );
}

// Main Router
export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/setup" element={<Setup />} />
            <Route path="/app/*" element={<MainApp />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

// Global Styles
const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  * { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }

  .input {
    width: 100%;
    padding: 13px 16px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    color: white;
    font-size: 14px;
    outline: none;
    transition: all 0.2s;
  }
  .input:focus {
    border-color: rgba(139, 92, 246, 0.5);
    background: rgba(255, 255, 255, 0.05);
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
  }
  .input::placeholder { color: rgba(255, 255, 255, 0.25); }

  .btn-primary {
    background: linear-gradient(135deg, #7c3aed, #a855f7);
    padding: 13px 24px;
    font-weight: 600;
    border-radius: 14px;
    transition: all 0.2s;
    box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);
  }
  .btn-primary:hover {
    background: linear-gradient(135deg, #6d28d9, #9333ea);
    box-shadow: 0 6px 20px rgba(139, 92, 246, 0.4);
    transform: translateY(-1px);
  }
  .btn-primary:active { transform: translateY(0); }

  .glass {
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(20px);
  }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.5); }

  .table-row { transition: background-color 0.15s ease; }
  .table-row:hover { background-color: rgba(139, 92, 246, 0.05); }

  .modal { animation: modalEnter 0.25s cubic-bezier(0.32, 0.72, 0, 1); }
  @keyframes modalEnter {
    from { opacity: 0; transform: scale(0.95) translateY(10px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }

  .toast { animation: toastSlide 0.35s ease-out; }
  @keyframes toastSlide {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
`;
document.head.append(style);
