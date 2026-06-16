import React, { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import {
  AlertTriangle, Shield, Globe, CheckCircle, TrendingDown
} from 'lucide-react'

const exposureTrend = [
  { day: 'Jun 10', score: 72 }, { day: 'Jun 11', score: 65 }, { day: 'Jun 12', score: 61 },
  { day: 'Jun 13', score: 55 }, { day: 'Jun 14', score: 49 }, { day: 'Jun 15', score: 42 },
  { day: 'Jun 16', score: 38 },
]

const sevData = [
  { name: 'Critical', count: 3,  fill: '#ef4444' },
  { name: 'High',     count: 11, fill: '#f97316' },
  { name: 'Medium',   count: 34, fill: '#eab308' },
  { name: 'Low',      count: 87, fill: '#3b82f6' },
  { name: 'Info',     count: 42, fill: '#6b7280' },
]

const recentFindings = [
  { id: 'CVE-2024-3094',  title: 'XZ Utils Backdoor',       asset: 'prod-linux-03',              sev: 'CRITICAL', score: 10.0, status: 'open' },
  { id: 'CVE-2024-21762', title: 'Fortinet Auth Bypass',    asset: 'fw-edge-01',                 sev: 'CRITICAL', score: 9.8,  status: 'open' },
  { id: 'MISC-S3-001',    title: 'Public S3 Bucket ACL',    asset: 'prod-data-backup',           sev: 'HIGH',     score: 8.1,  status: 'in-progress' },
  { id: 'CVE-2023-44487', title: 'HTTP/2 Rapid Reset',      asset: 'api-gateway',                sev: 'HIGH',     score: 7.5,  status: 'in-progress' },
  { id: 'MISC-TLS-002',   title: 'Expiring Certificate',    asset: 'api.internal.example.com',  sev: 'MEDIUM',   score: 5.3,  status: 'open' },
]

const SEV_STYLES = {
  CRITICAL: 'bg-red-950/60 text-red-400 border border-red-800/40',
  HIGH:     'bg-orange-950/60 text-orange-400 border border-orange-800/40',
  MEDIUM:   'bg-yellow-950/60 text-yellow-400 border border-yellow-800/40',
  LOW:      'bg-blue-950/60 text-blue-400 border border-blue-800/40',
}

const STATUS_STYLES = {
  'open':        'text-red-400',
  'in-progress': 'text-yellow-400',
  'resolved':    'text-green-400',
}

function StatCard({ icon: Icon, label, value, sub, subColor = 'text-green-400' }) {
  return (
    <div className="p-5 rounded-2xl border border-dark-500/50 bg-dark-800/60">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-dark-700 flex items-center justify-center">
          <Icon className="w-5 h-5 text-brand-400" />
        </div>
        <span className={`text-xs font-medium ${subColor}`}>{sub}</span>
      </div>
      <div className="text-3xl font-extrabold mb-0.5">{value}</div>
      <div className="text-xs text-dark-300">{label}</div>
    </div>
  )
}

export default function OverviewTab() {
  const [animate, setAnimate] = useState(false)
  useEffect(() => { setAnimate(true) }, [])

  return (
    <div className={`space-y-6 ${animate ? 'fade-in-up' : 'opacity-0'}`}>
      <div>
        <h1 className="text-2xl font-bold">Security Overview</h1>
        <p className="text-dark-300 text-sm mt-0.5">Last scan: 4 minutes ago · 1,247 assets monitored</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Shield}        label="Exposure Score"    value="38"    sub="▼ 12 pts this week" />
        <StatCard icon={AlertTriangle} label="Open Findings"     value="177"   sub="3 critical" subColor="text-red-400" />
        <StatCard icon={Globe}         label="Assets Monitored"  value="1,247" sub="↑ 23 new" />
        <StatCard icon={CheckCircle}   label="Remediations (7d)" value="42"    sub="↑ 18%" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-2xl border border-dark-500/50 bg-dark-800/60">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Exposure Score Trend (7 days)</h3>
            <span className="text-xs text-brand-400 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5" /> Improving
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={exposureTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#15b374" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#15b374" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="day" tick={{ fill: '#6e7681', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6e7681', fontSize: 11 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', fontSize: 12 }} labelStyle={{ color: '#b1bac4' }} />
              <Area type="monotone" dataKey="score" stroke="#15b374" strokeWidth={2} fill="url(#gScore)" dot={{ fill: '#15b374', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="p-5 rounded-2xl border border-dark-500/50 bg-dark-800/60">
          <h3 className="font-semibold text-sm mb-4">Findings by Severity</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={sevData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <XAxis type="number" tick={{ fill: '#6e7681', fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#b1bac4', fontSize: 11 }} width={55} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', fontSize: 12 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {sevData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-dark-500/50 bg-dark-800/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-600/50 flex items-center justify-between">
          <h3 className="font-semibold text-sm">Top Findings</h3>
          <span className="text-xs text-dark-300">Sorted by AI risk score</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-dark-300 border-b border-dark-600/30">
                <th className="text-left px-5 py-3 font-medium">ID</th>
                <th className="text-left px-5 py-3 font-medium">Title</th>
                <th className="text-left px-5 py-3 font-medium">Asset</th>
                <th className="text-left px-5 py-3 font-medium">Severity</th>
                <th className="text-left px-5 py-3 font-medium">CVSS</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentFindings.map(f => (
                <tr key={f.id} className="border-b border-dark-700/30 hover:bg-dark-700/30 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-dark-200">{f.id}</td>
                  <td className="px-5 py-3 font-medium">{f.title}</td>
                  <td className="px-5 py-3 font-mono text-xs text-dark-200">{f.asset}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${SEV_STYLES[f.sev] || ''}`}>{f.sev}</span>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-bold">{f.score}</td>
                  <td className={`px-5 py-3 text-xs font-medium capitalize ${STATUS_STYLES[f.status] || ''}`}>{f.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
