import { Link } from 'react-router-dom';
import { Sparkles, Camera, BarChart3, History, GitCompare, ArrowRight, Star, Check } from 'lucide-react';

const FEATURES = [
  {
    icon: Camera,
    title: 'AI Skin Analysis',
    description: 'Upload a photo and get an instant, comprehensive skin health report powered by GPT-4 Vision.',
    color: 'bg-primary-50 text-primary-600',
  },
  {
    icon: BarChart3,
    title: 'Visual Score Dashboard',
    description: 'Track your skin score, hydration, and texture with beautiful visual rings and trend charts.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: History,
    title: 'Analysis History',
    description: 'Every analysis is saved so you can track your skin journey over weeks and months.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: GitCompare,
    title: 'Before & After Compare',
    description: 'Compare any two analyses side-by-side to see exactly how much your skin has improved.',
    color: 'bg-rose-50 text-rose-600',
  },
];

const STATS = [
  { value: '98%', label: 'Analysis accuracy' },
  { value: '<2s', label: 'Results delivered' },
  { value: '12+', label: 'Skin metrics tracked' },
  { value: '50K+', label: 'Happy users' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100 bg-white/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2 text-primary-600 font-bold text-lg">
            <Sparkles className="w-5 h-5" />
            <span>BeautyAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm">Sign in</Link>
            <Link to="/login?tab=register" className="btn-primary text-sm">Get started free</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-violet-700 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-violet-300 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/25 rounded-full px-4 py-1.5 text-sm font-medium mb-8">
            <Star className="w-3.5 h-3.5 fill-current" />
            Powered by GPT-4 Vision AI
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
            Your skin deserves<br />
            <span className="text-primary-200">expert-level insights</span>
          </h1>
          <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload a selfie and receive a detailed AI-powered beauty analysis — skin score, hydration, texture, personalized product recommendations, and more.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login?tab=register" className="flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3 rounded-xl hover:bg-primary-50 transition-colors shadow-lg">
              Start free analysis <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="flex items-center gap-2 border border-white/30 text-white font-medium px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
              Sign in
            </Link>
          </div>
          <p className="mt-4 text-sm text-primary-200">No credit card required · Results in seconds</p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold text-primary-600 mb-1">{s.value}</div>
                <div className="text-sm text-gray-600">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to understand your skin</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              BeautyAI gives you the tools to track, understand, and improve your skin health over time.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURES.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="card card-body hover:shadow-md transition-shadow duration-200">
                <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Upload a photo', desc: 'Take a clear selfie in good lighting and upload it to BeautyAI.' },
              { step: '02', title: 'AI analyzes your skin', desc: 'GPT-4 Vision examines your skin for tone, texture, hydration, and concerns.' },
              { step: '03', title: 'Get your report', desc: 'Receive detailed scores, insights, and personalized product recommendations.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-sm mx-auto mb-4">
                  {step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-violet-700 text-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to understand your skin?</h2>
          <p className="text-primary-100 mb-8 text-lg">Join thousands of people tracking their skin health with BeautyAI.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
            {['No credit card needed', 'Instant results', 'Cancel anytime'].map(item => (
              <div key={item} className="flex items-center gap-1.5 text-sm text-primary-100">
                <Check className="w-4 h-4 text-emerald-300" /> {item}
              </div>
            ))}
          </div>
          <Link to="/login?tab=register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors shadow-lg">
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-primary-600 font-bold">
            <Sparkles className="w-4 h-4" /> BeautyAI
          </div>
          <p className="text-sm text-gray-500">© 2026 BeautyAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
