import React, { useState } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import {
  Shield, LayoutDashboard, AlertTriangle, FileText,
  Globe, MessageSquare, LogOut, Menu, X, Bell,
  TrendingDown, TrendingUp, Activity
} from 'lucide-react'
import OverviewTab from '../components/dashboard/OverviewTab'
import VulnTriageTab from '../components/dashboard/VulnTriageTab'
import ReportsTab from '../components/dashboard/ReportsTab'
import URLRevalidateTab from '../components/dashboard/URLRevalidateTab'
import AIChatWidget from '../components/AIChatWidget'

const NAV = [
  { to: '/dashboard',           label: 'Overview',      icon: LayoutDashboard, end: true },
  { to: '/dashboard/vulns',     label: 'Vuln Triage',   icon: AlertTriangle },
  { to: '/dashboard/reports',   label: 'Reports',       icon: FileText },
  { to: '/dashboard/url-scan',  label: 'URL Scan',      icon: Globe },
]

export default function Dashboard({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 flex flex-col
        bg-dark-800 border-r border-dark-600/50
        transform transition-transform duration-200 lg:relative lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-dark-600/50">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-brand-400" />
          </div>
          <span className="font-bold">ThreatSight<span className="text-brand-400">AI</span></span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-950/60 text-brand-400 border border-brand-800/40'
                    : 'text-dark-200 hover:bg-dark-700 hover:text-white'
                }`
              }>
              <n.icon className="w-4 h-4 flex-shrink-0" />
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Exposure score mini */}
        <div className="px-4 pb-4">
          <div className="p-3 rounded-xl bg-dark-700/60 border border-dark-600/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-dark-300">Exposure Score</span>
              <span className="text-sm font-bold text-brand-400">38</span>
            </div>
            <div className="h-1.5 bg-dark-600 rounded-full">
              <div className="h-full w-[38%] bg-gradient-to-r from-brand-600 to-brand-400 rounded-full" />
            </div>
            <div className="flex items-center gap-1 mt-1.5">
              <TrendingDown className="w-3 h-3 text-brand-400" />
              <span className="text-xs text-brand-400">Down 12 pts this week</span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="px-3 pb-4 border-t border-dark-600/50 pt-4">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-dark-300 hover:text-red-400 hover:bg-red-950/20 transition-all w-full">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex items-center px-6 border-b border-dark-600/50 bg-dark-800/50 backdrop-blur-sm flex-shrink-0">
          <button className="lg:hidden mr-3 text-dark-300 hover:text-white" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-dark-300 hover:text-white rounded-lg hover:bg-dark-700 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
            </button>
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-bold">A</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route index element={<OverviewTab />} />
            <Route path="vulns" element={<VulnTriageTab />} />
            <Route path="reports" element={<ReportsTab />} />
            <Route path="url-scan" element={<URLRevalidateTab />} />
          </Routes>
        </main>
      </div>

      {/* Floating AI Chat */}
      <AIChatWidget />
    </div>
  )
}
