import { Shield, Eye, Brain, Bell, Camera, FileSearch, ScrollText, ArrowRight, CheckCircle2, Building2, GraduationCap, Hospital, Store, Warehouse, Factory, Hotel, Landmark, Car, Users, Lock } from 'lucide-react';

export function LandingPage({ onNavigate }: { onNavigate: (page: 'login' | 'signup' | 'forgot' | 'dashboard') => void }) {
  const features = [
    { icon: Brain, title: 'AI Risk Detection', desc: 'Intelligent analysis that distinguishes real threats from routine activity' },
    { icon: Eye, title: 'Privacy-First Surveillance', desc: 'AI watches for safety, not for people. Privacy is built in, not bolted on' },
    { icon: Bell, title: 'Smart Alerts', desc: 'Risk-scored notifications that escalate only when it matters' },
    { icon: Camera, title: 'Camera Health', desc: 'Continuous monitoring — if a camera stops seeing, you know immediately' },
    { icon: FileSearch, title: 'Evidence Management', desc: 'Secure, access-controlled evidence capture for significant events only' },
    { icon: ScrollText, title: 'Audit Accountability', desc: 'Every action logged. Every access tracked. No silent surveillance' },
  ];

  const environments = [
    { icon: GraduationCap, label: 'Schools & Colleges' },
    { icon: Building2, label: 'Offices' },
    { icon: Users, label: 'Apartments' },
    { icon: Hospital, label: 'Hospitals' },
    { icon: Store, label: 'Retail & Malls' },
    { icon: Warehouse, label: 'Warehouses' },
    { icon: Factory, label: 'Factories' },
    { icon: Hotel, label: 'Hotels' },
    { icon: Car, label: 'Parking Areas' },
    { icon: Landmark, label: 'Public Spaces' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800">SafeSight AI</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate('login')} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
              Sign In
            </button>
            <button onClick={() => onNavigate('signup')} className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-white">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-100 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-xs font-medium text-blue-700 mb-6">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              Privacy-First AI Surveillance
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-800 leading-tight tracking-tight">
              SEE THE RISK.<br />
              <span className="text-blue-600">NOT THE ROUTINE.</span>
            </h1>
            <p className="text-lg text-slate-600 mt-6 leading-relaxed">
              AI-powered surveillance designed to identify serious safety risks while respecting privacy.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-blue-200"
              >
                Explore Dashboard <ArrowRight size={16} />
              </button>
              <button
                onClick={() => onNavigate('login')}
                className="w-full sm:w-auto px-6 py-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
              >
                Try Demo
              </button>
            </div>
            <p className="text-sm text-slate-500 mt-6 italic">
              "AI watches for safety, not for people."
            </p>
          </div>
        </div>
      </section>

      {/* Product statement */}
      <section className="bg-slate-800 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-lg md:text-xl text-white leading-relaxed">
            If the camera sees a <span className="text-red-400 font-semibold">serious risk</span>, SafeSight AI alerts the right people.
            <br />
            If the camera <span className="text-amber-400 font-semibold">stops seeing</span>, SafeSight AI tells the owner.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Built for Safer Spaces</h2>
            <p className="text-slate-500 mt-2">Smarter surveillance. Safer spaces.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="group p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-200 hover:shadow-lg transition-all">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                    <Icon size={24} className="text-blue-600" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Environments */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Protecting Every Environment</h2>
            <p className="text-slate-500 mt-2">From classrooms to warehouses, SafeSight AI adapts to your space</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {environments.map((e) => {
              const Icon = e.icon;
              return (
                <div key={e.label} className="flex flex-col items-center gap-2 p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-200 transition-colors">
                  <Icon size={24} className="text-blue-600" />
                  <span className="text-xs font-medium text-slate-600 text-center">{e.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-800">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
            <Lock size={32} className="text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">AI watches for safety, not for people.</h2>
          <p className="text-blue-100 text-lg leading-relaxed mb-8">
            Face recognition is OFF by default. No personal profiling. No unnecessary tracking.
            Only event-focused analysis that respects everyone's privacy.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            {[
              'Face Recognition: OFF',
              'Personal Profiling: OFF',
              'Event-Focused Analysis: ON',
            ].map((item) => (
              <div key={item} className="flex items-center justify-center gap-2 p-3 bg-white/10 rounded-xl text-white text-sm font-medium">
                <CheckCircle2 size={18} className="text-green-300" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Ready to see the risk?</h2>
          <p className="text-slate-500 mb-8">Start exploring the SafeSight AI dashboard with live demo data</p>
          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-blue-200"
          >
            Explore Dashboard <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <Shield size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-700">SafeSight AI</span>
          </div>
          <p className="text-xs text-slate-500">Privacy-First AI Surveillance — College Talent Expo Prototype</p>
        </div>
      </footer>
    </div>
  );
}
