import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Menu,
  X,
  ArrowRight,
  Check,
  Zap,
  Shield,
  BarChart3,
  Users,
  Globe,
  Lock,
  Headphones,
  Sparkles,
  Rocket,
  Target,
  Layers,
  Code,
  Database,
  Cloud,
  Pill,
  Activity,
  FileText,
  Calendar,
  Bell,
  ChevronDown,
  Play,
  Quote,
  ArrowUpRight,
  Box,
  Truck,
  ClipboardList,
  HeartPulse,
  Building2,
  Search,
  Stethoscope,
  ShieldCheck,
  Clock,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const features = [
  {
    icon: Box,
    title: 'Intelligent Inventory Control',
    description: 'Track every medicine with real-time stock levels, batch tracking, expiry management, and automated reorder alerts — zero stockouts guaranteed.',
    color: 'bg-teal-100',
    iconColor: 'text-teal-600',
  },
  {
    icon: FileText,
    title: 'GST-Compliant Billing',
    description: 'Generate compliant invoices instantly with built-in GST engine, HSN code mapping, and automated tax filing preparation.',
    color: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    icon: ClipboardList,
    title: 'Prescription Management',
    description: 'Digitize prescriptions with Schedule H & H1 compliance, drug interaction checks, and complete audit trail for regulatory inspections.',
    color: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
  },
  {
    icon: Activity,
    title: 'Expiry & Batch Intelligence',
    description: 'Never lose stock to expiry again. FIFO-based dispensing with proactive alerts months in advance, saving thousands in wasted inventory.',
    color: 'bg-orange-100',
    iconColor: 'text-orange-600',
  },
  {
    icon: Building2,
    title: 'Multi-Branch Operations',
    description: 'Manage 1 or 100 branches from a single dashboard. Centralized purchasing with decentralized dispensing for maximum efficiency.',
    color: 'bg-pink-100',
    iconColor: 'text-pink-600',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Sales trends, margin analysis, slow-mover reports, and compliance dashboards — make data-driven decisions in one click.',
    color: 'bg-violet-100',
    iconColor: 'text-violet-600',
  },
]

const pricingPlans = [
  {
    name: 'Trial Pass',
    price: '0',
    period: '',
    description: '3 days free — full access, no credit card',
    badge: 'Free Trial',
    features: [
      '1 User',
      '30 Orders per day',
      '10 Purchases per day',
      'Medicines & Inventory',
      'POS Billing & Customers',
      'Suppliers & Sales',
      'Purchases & Branches',
      '10 Days Full Access',
    ],
    cta: 'Start Free Trial',
    popular: false,
    color: 'from-teal-500 to-emerald-600',
  },
  {
    name: 'Chhota Chemist',
    price: '399',
    period: '/month',
    description: 'For growing pharmacies',
    badge: 'Most Popular',
    features: [
      '3 Users',
      '1,000 Invoices per month',
      'Unlimited Orders & Purchases',
      'Doctors Management',
      'Employees & Payroll',
      'Accounting & Reports',
      'Settings & Configuration',
      'Advanced Batch Tracking',
      'Expiry Alerts',
      '24/7 Phone Support',
    ],
    cta: 'Get Started',
    popular: true,
    color: 'from-blue-500 to-indigo-600',
  },
  {
    name: 'Vyapaar Pro',
    price: '999',
    period: '/month',
    description: 'For high-volume pharmacies',
    badge: 'Power Plan',
    features: [
      '20 Users',
      'Unlimited Invoices',
      'Unlimited Orders & Purchases',
      'Doctors Management',
      'Max 3 Branches',
      'Up to 20 Employees',
      'Accounting & Reports',
      'Settings & Configuration',
      'Dedicated Account Manager',
      'Cancel or Downgrade anytime',
    ],
    cta: 'Upgrade Now',
    popular: false,
    color: 'from-indigo-500 to-violet-600',
  },
]

const testimonials = [
  {
    name: 'Dr. Priya Sharma',
    role: 'Owner, HealthFirst Pharmacy Chain',
    text: 'MedCount reduced our stock expiry losses by 85%. The automated batch tracking and FIFO dispensing alone paid for the platform in the first month.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  },
  {
    name: 'Rajesh Kumar',
    role: 'Operations Head, MedPlus',
    text: 'Managing 12 locations was chaos before MedCount. Now we have centralized inventory visibility, automated purchasing, and real-time sales dashboards.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  },
  {
    name: 'Ananya Reddy',
    role: 'Pharmacist, Apollo Pharmacy',
    text: 'The prescription management and Schedule H compliance features are a game changer. Our regulatory audit took 20 minutes instead of 2 days.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
  },
]

const stats = [
  { value: '51,000+', label: 'Pharmacies on Platform' },
  { value: '99.99%', label: 'Uptime SLA' },
  { value: '<30s', label: 'Deploy Time' },
  { value: '24/7', label: 'Expert Support' },
]

const productTabs = [
  {
    id: 'inventory',
    label: 'Inventory Management',
    icon: Box,
    title: 'Complete medicine visibility across all outlets',
    description: 'Real-time stock levels, batch tracking, supplier management, and automated purchase orders. Never run out of critical medicines.',
    features: ['Real-time stock levels', 'Batch & serial tracking', 'Auto-reorder triggers', 'Multi-supplier routing', 'Expiry-based FIFO', 'Transfer between branches'],
    monthlySavings: '₹45,000',
  },
  {
    id: 'billing',
    label: 'Billing & POS',
    icon: FileText,
    title: 'GST-compliant billing in under 3 seconds',
    description: 'Lightning-fast POS with built-in GST engine, insurance integration, and digital prescription linking.',
    features: ['Sub-3s billing', 'Auto GST calculation', 'Schedule H alerts', 'Insurance claims', 'Digital payments', 'Multi-payment split'],
    monthlySavings: '₹28,000',
  },
  {
    id: 'prescriptions',
    label: 'Prescription Tracking',
    icon: HeartPulse,
    title: 'End-to-end prescription lifecycle management',
    description: 'From digital prescription receipt to dispensing and refill reminders — fully compliant with CDSCO regulations.',
    features: ['Digital prescription capture', 'Drug interaction checks', 'Schedule H1 logging', 'Refill reminders', 'Doctor verification', 'Compliance reports'],
    monthlySavings: '₹35,000',
  },
  {
    id: 'compliance',
    label: 'Compliance & Reporting',
    icon: Shield,
    title: 'Automated regulatory compliance',
    description: 'Stay audit-ready with automated CDSCO, GST, and drug license compliance. Generate any report in one click.',
    features: ['CDSCO reporting', 'Drug license renewals', 'GST filing prep', 'Audit trail logs', 'Custom report builder', 'Scheduled exports'],
    monthlySavings: '₹20,000',
  },
]

const navItems = ['Features', 'Pricing', 'Testimonials', 'FAQ']

export default function Landing() {
  const { user } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeFaq, setActiveFaq] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState(0)

  const faqs = [
    { q: 'Does MedCount support Schedule H & H1 drug compliance?', a: 'Yes. MedCount has built-in Schedule H and H1 compliance checks. The system automatically flags restricted drugs, enforces prescription requirements, and maintains a complete audit trail for regulatory inspections.' },
    { q: 'Can I migrate my existing inventory data?', a: 'Absolutely. We offer free data migration for all Professional and Enterprise plans. Our onboarding team will import your existing inventory, supplier, and sales data with zero downtime.' },
    { q: 'How does multi-branch management work?', a: 'You can manage all branches from a single dashboard. Centralize purchasing for better pricing, while allowing decentralized dispensing. Inter-branch stock transfers are tracked in real-time.' },
    { q: 'Is there a free trial available?', a: 'Yes! We offer a completely free 3-day trial with full access to all core features — inventory, billing, sales, purchases, suppliers, and branches. No credit card required. You get 30 orders per day and 10 purchases per day during the trial.' },
    { q: 'What happens after the trial ends?', a: 'After your 3-day trial expires, you\'ll be prompted to choose a paid plan. Your data is preserved — simply select a plan and continue where you left off.' },
    { q: 'What are the differences between plans?', a: 'Trial gives you full access to core features with daily limits. Chhota Chemist (₹399/mo) adds employees, doctors, accounting, and reports. Vyapaar Pro (₹999/mo) offers unlimited users and invoices but with max 2 employees and no branch/doctor management.' },
    { q: 'What kind of support do you offer?', a: 'We provide 24/7 human support via WhatsApp, phone, and email. Enterprise customers get a dedicated account manager with <5 minute response times.' },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-[72px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Pill size={18} className="text-white" />
            </div>
            <span className="text-slate-900 text-xl font-bold tracking-tight">MedCount</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-slate-500 text-sm font-medium hover:text-slate-900 transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/app" className="hidden md:inline-flex items-center gap-2 bg-slate-900 text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:bg-slate-800 transition-colors">
                Dashboard
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden md:inline-flex text-slate-600 text-sm font-medium hover:text-slate-900 transition-colors">
                  Log in
                </Link>
                <Link to="/register" className="hidden md:inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:opacity-90 transition-opacity shadow-lg shadow-teal-500/25">
                  Get Started
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            <button
              className="md:hidden w-10 h-10 flex items-center justify-center"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[72px] z-[49] bg-white md:hidden border-b border-slate-200">
          <div className="px-6 py-8 space-y-6">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-slate-600 text-lg font-medium hover:text-slate-900 transition-colors"
              >
                {item}
              </a>
            ))}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              {!user && (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block text-center text-slate-600 text-sm font-medium py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition">
                    Log in
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block text-center text-white text-sm font-semibold bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl py-2.5 hover:opacity-90 transition">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-[72px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-teal-50 via-white to-white" />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(0,0,0,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 py-24 lg:py-36">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-8">
              <Sparkles size={16} />
              Trusted by 51,000+ Pharmacies Across India
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-6">
              Your Complete
              <br />
              <span className="bg-gradient-to-r from-teal-500 to-emerald-600 bg-clip-text text-transparent">Pharmacy Intelligence Platform</span>
            </h1>

            <p className="text-lg lg:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              Manage inventory, billing, prescriptions & regulatory compliance from one powerful dashboard. Deploy in 30 seconds. Scale without limits.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white text-base font-semibold rounded-xl px-8 py-4 hover:opacity-90 transition-opacity shadow-xl shadow-teal-500/25">
                Start Free Trial
                <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 text-base font-semibold rounded-xl px-8 py-4 border border-slate-200 hover:bg-slate-50 transition-colors">
                <Play size={18} className="text-teal-600" />
                Watch Demo
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
              {stats.map((stat, i) => (
                <div key={i}>
                  <p className="text-3xl lg:text-4xl font-bold text-slate-900 mb-1">{stat.value}</p>
                  <p className="text-slate-500 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image - Dashboard Preview */}
          <div className="mt-20 relative">
            <div className="bg-gradient-to-b from-slate-200 to-slate-100 rounded-3xl p-4 lg:p-8 border border-slate-200 shadow-2xl">
              <div className="bg-white rounded-2xl overflow-hidden shadow-inner">
                <div className="h-8 bg-slate-100 border-b border-slate-200 flex items-center gap-2 px-4">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="p-6 lg:p-10">
                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="hidden lg:block space-y-4">
                      <div className="h-10 bg-slate-100 rounded-lg flex items-center px-4 text-sm text-slate-400">
                        <Search size={14} className="mr-2" /> Search medicines...
                      </div>
                      {['Dashboard', 'Inventory', 'Billing', 'Prescriptions', 'Reports', 'Settings'].map((item, i) => (
                        <div key={i} className={`h-10 rounded-lg flex items-center px-4 text-sm ${i === 1 ? 'bg-teal-100 text-teal-600 font-medium' : 'bg-slate-50 text-slate-400'}`}>
                          {item}
                        </div>
                      ))}
                    </div>
                    <div className="lg:col-span-2 space-y-4">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { label: 'Revenue', value: '₹4.8L', change: '+12.5%' },
                          { label: 'Stock Items', value: '2,847', change: '+8.2%' },
                          { label: 'Prescriptions', value: '342', change: '+15.3%' },
                          { label: 'Expiry Alerts', value: '18', change: '-5.7%' },
                        ].map((stat, i) => (
                          <div key={i} className="bg-slate-50 rounded-xl p-4">
                            <p className="text-slate-400 text-xs mb-1">{stat.label}</p>
                            <p className="text-slate-900 font-bold text-lg">{stat.value}</p>
                            <p className={`text-xs font-medium ${stat.label === 'Expiry Alerts' ? 'text-red-400' : 'text-emerald-500'}`}>{stat.change}</p>
                          </div>
                        ))}
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4 h-48">
                        <div className="flex items-end gap-2 h-full">
                          {[40, 65, 45, 80, 55, 70, 90, 60, 75, 85, 50, 95].map((h, i) => (
                            <div key={i} className="flex-1 bg-gradient-to-t from-teal-500 to-emerald-600 rounded-t-md opacity-80" style={{ height: `${h}%` }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-16 border-y border-slate-100">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="text-center text-slate-400 text-sm font-medium mb-8">Trusted by 51,000+ pharmacies across India</p>
          <div className="flex items-center justify-center gap-12 lg:gap-20 opacity-40 flex-wrap">
            {['Apollo', 'MedPlus', 'PharmEasy', 'Netmeds', '1mg', 'Reliance'].map((brand) => (
              <span key={brand} className="text-xl lg:text-2xl font-bold text-slate-900">{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Product Tabs Section */}
      <section className="py-24 lg:py-32 bg-slate-50">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
              Products
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
              Everything your pharmacy needs
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              One platform to manage inventory, billing, prescriptions, and compliance — across all your branches.
            </p>
          </div>

          {/* Tab Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {productTabs.map((tab, i) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(i)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === i
                    ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-teal-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">
                  {productTabs[activeTab].title}
                </h3>
                <p className="text-slate-500 text-lg mb-8 leading-relaxed">
                  {productTabs[activeTab].description}
                </p>
                <ul className="space-y-3 mb-8">
                  {productTabs[activeTab].features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check size={14} className="text-teal-600" />
                      </div>
                      <span className="text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/register" className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white text-sm font-semibold rounded-xl px-6 py-3 hover:opacity-90 transition-opacity shadow-lg shadow-teal-500/25">
                  Start Free Trial
                  <ArrowRight size={16} />
                </Link>
              </div>
              <div className="relative">
                <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-3xl p-8 lg:p-12 text-white">
                  <div className="grid grid-cols-2 gap-4">
                    {productTabs[activeTab].features.slice(0, 4).map((feature, j) => (
                      <div key={j} className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 text-center hover:bg-white/20 transition-colors">
                        <p className="text-sm font-medium leading-relaxed">{feature}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-2xl p-5 text-center">
                    <p className="text-white/70 text-sm mb-1">Monthly savings</p>
                    <p className="text-3xl font-bold">{productTabs[activeTab].monthlySavings}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="scroll-mt-20 py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
              Features
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
              Why pharmacies choose MedCount
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Purpose-built for Indian pharmacies. CDSCO compliance, GST billing, and Schedule H management — all in one platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="group bg-slate-50 rounded-2xl p-8 hover:bg-white hover:shadow-xl hover:shadow-slate-200 border border-transparent hover:border-slate-200 transition-all duration-300">
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={26} className={feature.iconColor} />
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us - Bento */}
      <section className="py-24 lg:py-32 bg-slate-50">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
                Why MedCount
              </div>
              <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                Built for Indian pharmacies, from the ground up
              </h2>
              <p className="text-slate-500 text-lg mb-8 leading-relaxed">
                We didn't adapt a generic SaaS platform. We built MedCount specifically for Indian pharmacy operations — CDSCO compliance, GST integration, and drug license management built into every feature.
              </p>
              <ul className="space-y-4">
                {[
                  '100% CDSCO & Drug Controller compliant',
                  'DGCI-verified drug database',
                  'Built-in GST filing integration',
                  'Schedule H & H1 auto-enforcement',
                  'Data stays in India — always',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Check size={14} className="text-teal-600" />
                    </div>
                    <span className="text-slate-600">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-3xl p-8 lg:p-12 text-white">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: Database, label: 'Drug Database' },
                    { icon: Shield, label: 'Compliance' },
                    { icon: Lock, label: 'Security' },
                    { icon: Headphones, label: '24/7 Support' },
                  ].map((item, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-white/20 transition-colors">
                      <item.icon size={32} className="mx-auto mb-3" />
                      <p className="text-sm font-medium">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
              Pricing
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              No hidden fees. No per-user charges. Start free and scale as you grow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <div
                key={i}
                className={`relative rounded-2xl overflow-hidden ${
                  plan.popular
                    ? 'bg-white border-2 border-indigo-500 shadow-2xl shadow-indigo-500/15 scale-105'
                    : 'bg-slate-50 border border-slate-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-0 left-0 right-0 bg-indigo-600 text-white text-xs font-bold text-center py-1.5">
                    Most Popular
                  </div>
                )}

                {/* Plan Header */}
                <div className={`p-6 ${plan.popular ? 'pt-10' : ''} bg-gradient-to-br ${plan.color}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-0.5 bg-white/20 text-white text-xs font-semibold rounded-full">
                      {plan.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                  <p className="text-white/70 text-sm">{plan.description}</p>
                  <div className="mt-4">
                    {plan.price === '0' ? (
                      <span className="text-4xl font-extrabold text-white">Free</span>
                    ) : (
                      <div className="flex items-end gap-1">
                        <span className="text-4xl font-extrabold text-white">₹{plan.price}</span>
                        <span className="text-white/70 text-sm mb-1">/{plan.period}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Features */}
                <div className="p-6">
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                          plan.popular ? 'bg-indigo-100' : 'bg-teal-100'
                        }`}>
                          <Check size={12} className={plan.popular ? 'text-indigo-600' : 'text-teal-600'} />
                        </div>
                        <span className="text-sm text-slate-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/register"
                    className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                      plan.popular
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="scroll-mt-20 py-24 lg:py-32 bg-slate-50">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
              Testimonials
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
              Loved by pharmacies across India
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              See how pharmacies like yours are transforming their operations with MedCount.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="bg-white rounded-2xl p-8 border border-slate-200 hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-slate-900 font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-slate-500 text-xs">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-24 lg:py-32">
        <div className="max-w-3xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold rounded-full px-4 py-1.5 mb-4">
              FAQ
            </div>
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">
              Frequently asked questions
            </h2>
            <p className="text-slate-500 text-lg">
              Everything you need to know about MedCount.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className="text-slate-900 font-semibold">{faq.q}</span>
                  <ChevronDown
                    size={20}
                    className={`text-slate-400 transition-transform ${activeFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {activeFaq === i && (
                  <div className="px-6 pb-6">
                    <p className="text-slate-500 text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-3xl p-12 lg:p-20 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)',
              backgroundSize: '32px 32px'
            }} />
            <div className="relative z-10">
              <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
                Ready to digitize your pharmacy?
              </h2>
              <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
                Join 51,000+ pharmacies already using MedCount to manage inventory, billing, and compliance.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-teal-600 px-8 py-4 rounded-xl text-base font-semibold hover:bg-white/90 transition-colors">
                  Start Free Trial
                  <ArrowRight size={18} />
                </Link>
                <Link to="/register" className="inline-flex items-center justify-center gap-2 border border-white/30 text-white px-8 py-4 rounded-xl text-base font-semibold hover:bg-white/10 transition-colors">
                  Talk to Sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 border-t border-slate-800">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid md:grid-cols-5 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center">
                  <Pill size={18} className="text-white" />
                </div>
                <span className="text-white text-xl font-bold">MedCount</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                India's #1 cloud platform for pharmacy management. Deploy in 30 seconds. Scale without limits.
              </p>
            </div>
            {[
              { title: 'Product', items: ['Features', 'Pricing', 'Integrations', 'API Docs'] },
              { title: 'Company', items: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'Resources', items: ['Documentation', 'Help Center', 'Community', 'Status'] },
              { title: 'Legal', items: ['Privacy', 'Terms', 'Security', 'Compliance'] },
            ].map((col, i) => (
              <div key={i}>
                <p className="text-white font-semibold text-sm mb-4">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.items.map((item) => (
                    <li key={item}>
                      <span className="text-slate-400 text-sm hover:text-white transition-colors cursor-pointer">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-sm">&copy; {new Date().getFullYear()} MedCount. All rights reserved.</p>
            <div className="flex items-center gap-6">
              {['Twitter', 'LinkedIn', 'GitHub', 'Support'].map((social) => (
                <span key={social} className="text-slate-400 text-sm hover:text-white transition-colors cursor-pointer">{social}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
