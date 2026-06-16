import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield, Target, Brain, Zap, Eye, AlertTriangle,
  ChevronRight, CheckCircle, Globe, Lock, TrendingUp,
  Activity, BarChart2, Search, FileText, RefreshCw, Menu, X
} from 'lucide-react'

const NAV_LINKS = ['Features', 'How It Works', 'Use Cases', 'Pricing']

const STATS = [
  { value: '94%', label: 'Reduction in mean time to remediate' },
  { value: '3.2x', label: 'Faster threat prioritization' },
  { value: '10k+', label: 'Assets monitored per org' },
  { value: '99.9%', label: 'Platform uptime SLA' },
]

const FEATURES = [
  {
    icon: Brain,
    title: 'AI-Powered Threat Analysis',
    desc: 'Our LLM engine correlates CVEs, asset context, and attack paths to generate prioritized, actionable risk scores — no analyst fatigue.',
    color: 'text-brand-400',
    bg: 'bg-brand-950/50',
  },
  {
    icon: Target,
    title: 'Vulnerability Triage',
    desc: 'Stop drowning in scanner noise. AI classifies severity in your environment, assigns ownership, and drafts remediation steps automatically.',
    color: 'text-purple-400',
    bg: 'bg-purple-950/50',
  },
  {
    icon: FileText,
    title: 'Executive-Ready Reports',
    desc: 'One click generates board-level exposure summaries, trend analysis, and compliance-ready documentation — in plain English.',
    color: 'text-blue-400',
    bg: 'bg-blue-950/50',
  },
  {
    icon: RefreshCw,
    title: 'On-Demand URL Revalidation',
    desc: 'Continuously scan and revalidate URLs in your attack surface. Detect newly exposed endpoints, misconfigs, and certificate issues in real time.',
    color: 'text-orange-400',
    bg: 'bg-orange-950/50',
  },
  {
    icon: Globe,
    title: 'Attack Surface Mapping',
    desc: 'Automatically discover and inventory every external-facing asset — domains, IPs, APIs, cloud resources — and keep the map current.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-950/50',
  },
  {
    icon: Activity,
    title: 'Live Exposure Monitoring',
    desc: 'Real-time dashboards track your exposure score as remediations land. Know your security posture at every moment.',
    color: 'text-yellow-400',
    bg: 'bg-yellow-950/50',
  },
]

const STEPS = [
  { num: '01', title: 'Discover', desc: 'Connect your environment. ThreatSight automatically enumerates your full attack surface across cloud, on-prem, and SaaS.' },
  { num: '02', title: 'Prioritize', desc: 'AI maps exposures to real-world attack scenarios, scoring each by exploitability, blast radius, and business impact.' },
  { num: '03', title: 'Remediate', desc: 'Assign tickets, get AI-generated fix guidance, and track progress. Integrates with Jira, ServiceNow, and Slack.' },
  { num: '04', title: 'Validate', desc: 'Re-scan on demand to verify remediations are effective. Close the loop and improve your posture score continuously.' },
]

function Navbar({ isAuthenticated }) {
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-dark-600/50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-brand-400" />
          </div>
          <span className="font-bold text-lg tracking-tight">ThreatSight<span className="text-brand-400">AI</span></span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g,'-')}`}
               className="text-sm text-dark-200 hover:text-white transition-colors">
              {l}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard"
              className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
              Open Dashboard <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm text-dark-200 hover:text-white transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link to="/login"
                className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium rounded-lg transition-colors">
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-dark-600/50 px-6 py-4 flex flex-col gap-4">
          {NAV_LINKS.map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(/ /g,'-')}`}
               className="text-sm text-dark-200"
               onClick={() => setOpen(false)}>
              {l}
            </a>
          ))}
          <Link to="/login" className="px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg text-center">
            Get Started Free
          </Link>
        </div>
      )}
    </nav>
  )
}

function HeroSection() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 2000)
    return () => clearInterval(t)
  }, [])

  const alerts = [
    { sev: 'CRITICAL', msg: 'CVE-2024-3094 — XZ Utils backdoor detected on 3 hosts', color: 'text-red-400', dot: 'bg-red-500' },
    { sev: 'HIGH',     msg: 'Exposed S3 bucket: prod-data-backup — public read ACL', color: 'text-orange-400', dot: 'bg-orange-500' },
    { sev: 'MEDIUM',   msg: 'TLS cert expiring in 7 days: api.internal.example.com', color: 'text-yellow-400', dot: 'bg-yellow-500' },
    { sev: 'INFO',     msg: 'New subdomain discovered: staging2.example.com', color: 'text-blue-400', dot: 'bg-blue-500' },
  ]

  return (
    <section className="relative min-h-screen flex items-center pt-20 grid-bg overflow-hidden">
      {/* Radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[800px] h-[800px] rounded-full bg-brand-500/5 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left: copy */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-950/60 border border-brand-800/50 text-brand-400 text-xs font-mono mb-6">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            CTEM Platform — Powered by AI
          </div>

          <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            Know Every<br />
            <span className="text-gradient">Exposure.</span><br />
            Fix What Matters.
          </h1>

          <p className="text-dark-200 text-lg leading-relaxed mb-8 max-w-xl">
            ThreatSight AI continuously maps your attack surface, prioritizes real risks using AI, and guides your team to remediation — in a fraction of the time.
          </p>

          <div className="flex flex-wrap gap-4 mb-10">
            <Link to="/login"
              className="px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-xl flex items-center gap-2 transition-all glow-green">
              Start Free Trial <ChevronRight className="w-5 h-5" />
            </Link>
            <a href="#how-it-works"
              className="px-6 py-3 bg-dark-700 hover:bg-dark-600 border border-dark-500 text-white font-semibold rounded-xl transition-all">
              See How It Works
            </a>
          </div>

          <div className="flex items-center gap-6 text-sm text-dark-300">
            {['No credit card required', 'SOC 2 Type II', 'GDPR compliant'].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-500" /> {t}
              </span>
            ))}
          </div>
        </div>

        {/* Right: live terminal card */}
        <div className="rounded-2xl border border-dark-500/60 bg-dark-800/80 backdrop-blur-sm overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-3 bg-dark-700/80 border-b border-dark-600/50">
            <span className="w-3 h-3 rounded-full bg-red-500" />
            <span className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="w-3 h-3 rounded-full bg-brand-500" />
            <span className="ml-2 text-xs text-dark-300 font-mono">threatsight — live feed</span>
            <span className="ml-auto w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          </div>
          <div className="p-4 font-mono text-xs space-y-1.5 min-h-[220px]">
            <p className="text-dark-300">$ threatsight scan --scope full --ai-triage</p>
            <p className="text-brand-400">✓ Attack surface enumeration complete — 1,247 assets</p>
            <p className="text-brand-400">✓ Vulnerability correlation engine running...</p>
            <p className="text-yellow-400">⚡ AI triage: 3 CRITICAL findings require immediate action</p>
            <p className="text-dark-200">─────────────────────────────────</p>
            {alerts.map((a, i) => (
              <div key={i} className={`flex items-start gap-2 ${tick % 4 === i ? 'opacity-100' : 'opacity-70'} transition-opacity duration-700`}>
                <span className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${a.dot}`} />
                <span className={`${a.color} font-bold mr-1`}>[{a.sev}]</span>
                <span className="text-dark-100">{a.msg}</span>
              </div>
            ))}
            <p className="text-dark-200">─────────────────────────────────</p>
            <p className="text-brand-300">→ Report generated. Remediation tickets auto-created.</p>
          </div>
          {/* Exposure score badge */}
          <div className="border-t border-dark-600/50 px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-dark-300">Exposure Score</span>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                <div className="w-[38%] h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full" />
              </div>
              <span className="text-sm font-bold text-brand-400">38 / 100</span>
              <span className="text-xs text-brand-600 bg-brand-950/60 px-2 py-0.5 rounded">▼ 12 pts</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StatsBar() {
  return (
    <section className="border-y border-dark-600/50 bg-dark-800/40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map(s => (
          <div key={s.label} className="text-center">
            <div className="text-3xl font-extrabold text-gradient mb-1">{s.value}</div>
            <div className="text-sm text-dark-300">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 max-w-7xl mx-auto px-6">
      <div className="text-center mb-16">
        <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest">Platform Capabilities</span>
        <h2 className="text-4xl font-extrabold mt-3 mb-4">Everything You Need for CTEM</h2>
        <p className="text-dark-200 max-w-2xl mx-auto">A unified platform covering all five stages of the Gartner CTEM framework — augmented with AI at every step.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map(f => (
          <div key={f.title}
               className="p-6 rounded-2xl border border-dark-500/50 bg-dark-800/50 hover:border-dark-400/70 transition-all group">
            <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
              <f.icon className={`w-6 h-6 ${f.color}`} />
            </div>
            <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-dark-200 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-dark-800/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest">How It Works</span>
          <h2 className="text-4xl font-extrabold mt-3 mb-4">The CTEM Cycle, Automated</h2>
          <p className="text-dark-200 max-w-xl mx-auto">Four continuous phases. AI handles the heavy lifting so your team focuses on decisions, not data.</p>
        </div>
        <div className="grid md:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-900 via-brand-500 to-brand-900" />
          {STEPS.map((s, i) => (
            <div key={s.num} className="relative text-center">
              <div className="w-16 h-16 rounded-2xl bg-dark-700 border-2 border-brand-600/50 flex items-center justify-center mx-auto mb-5 relative z-10">
                <span className="text-xl font-black text-brand-400 font-mono">{s.num}</span>
              </div>
              <h3 className="font-bold text-lg mb-2">{s.title}</h3>
              <p className="text-dark-200 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[400px] rounded-full bg-brand-500/8 blur-3xl" />
      </div>
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <div className="p-12 rounded-3xl border border-brand-800/50 bg-dark-800/60 backdrop-blur-sm">
          <h2 className="text-4xl font-extrabold mb-4">
            Ready to Close Your <span className="text-gradient">Exposure Gaps?</span>
          </h2>
          <p className="text-dark-200 text-lg mb-8">
            Start your free 14-day trial. No credit card. Full platform access. AI-powered from day one.
          </p>
          <Link to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl text-lg transition-all glow-green">
            Launch ThreatSight AI <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-dark-600/50 py-12">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-400" />
          <span className="font-bold">ThreatSight<span className="text-brand-400">AI</span></span>
        </div>
        <p className="text-dark-300 text-sm">© 2026 ThreatSight AI. All rights reserved.</p>
        <div className="flex gap-6 text-sm text-dark-300">
          {['Privacy', 'Security', 'Terms', 'Docs'].map(l => (
            <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default function LandingPage({ isAuthenticated }) {
  return (
    <div className="min-h-screen">
      <Navbar isAuthenticated={isAuthenticated} />
      <HeroSection />
      <StatsBar />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <Footer />
    </div>
  )
}
