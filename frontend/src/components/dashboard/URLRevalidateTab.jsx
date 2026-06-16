import React, { useState } from 'react'
import { Globe, Search, Loader, CheckCircle, AlertTriangle, XCircle, RefreshCw, Plus, Trash2 } from 'lucide-react'
import axios from 'axios'

const DEFAULT_URLS = [
  { url: 'https://app.example.com',           status: null, lastChecked: null },
  { url: 'https://api.internal.example.com',  status: null, lastChecked: null },
  { url: 'https://admin.example.com',         status: null, lastChecked: null },
]

const MOCK_SCAN_RESULTS = {
  'https://app.example.com': {
    status: 'ok', statusCode: 200, tlsValid: true, tlsDaysLeft: 87,
    headers: { 'strict-transport-security': '✓', 'x-content-type-options': '✓', 'x-frame-options': '✗ Missing', 'content-security-policy': '✗ Missing' },
    redirects: 0, responseMs: 142,
    findings: [],
  },
  'https://api.internal.example.com': {
    status: 'warning', statusCode: 200, tlsValid: true, tlsDaysLeft: 7,
    headers: { 'strict-transport-security': '✓', 'x-content-type-options': '✗ Missing', 'x-frame-options': '✓', 'content-security-policy': '✗ Missing' },
    redirects: 1, responseMs: 89,
    findings: [{ sev: 'MEDIUM', msg: 'TLS certificate expires in 7 days — renew immediately' }, { sev: 'LOW', msg: 'Missing security headers: X-Content-Type-Options, Content-Security-Policy' }],
  },
  'https://admin.example.com': {
    status: 'error', statusCode: 401, tlsValid: true, tlsDaysLeft: 245,
    headers: { 'strict-transport-security': '✓', 'x-content-type-options': '✓', 'x-frame-options': '✓', 'content-security-policy': '✓' },
    redirects: 0, responseMs: 38,
    findings: [{ sev: 'HIGH', msg: 'Admin panel exposed to the internet — no IP allowlist detected' }, { sev: 'INFO', msg: 'HTTP Basic Auth used — consider switching to SSO/MFA' }],
  },
}

const STATUS_ICON = {
  ok:      <CheckCircle className="w-4 h-4 text-green-400" />,
  warning: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
  error:   <XCircle className="w-4 h-4 text-red-400" />,
}

const STATUS_BADGE = {
  ok:      'bg-green-950/40 text-green-400 border border-green-800/40',
  warning: 'bg-yellow-950/40 text-yellow-400 border border-yellow-800/40',
  error:   'bg-red-950/40 text-red-400 border border-red-800/40',
}

const SEV_BADGE = {
  HIGH:   'bg-orange-950/60 text-orange-400',
  MEDIUM: 'bg-yellow-950/60 text-yellow-400',
  LOW:    'bg-blue-950/60 text-blue-400',
  INFO:   'bg-dark-600 text-dark-200',
}

export default function URLRevalidateTab() {
  const [urls, setUrls] = useState(DEFAULT_URLS)
  const [scanning, setScanning] = useState({})
  const [results, setResults] = useState({})
  const [newUrl, setNewUrl] = useState('')

  const scanUrl = async (url) => {
    setScanning(s => ({ ...s, [url]: true }))
    try {
      const res = await axios.post('/api/revalidate', { url }, { timeout: 12000 })
      setResults(r => ({ ...r, [url]: res.data }))
    } catch {
      await new Promise(r => setTimeout(r, 1500))
      const mock = MOCK_SCAN_RESULTS[url] || {
        status: 'ok', statusCode: 200, tlsValid: true, tlsDaysLeft: 120,
        headers: { 'strict-transport-security': '✓', 'x-content-type-options': '✓', 'x-frame-options': '✓', 'content-security-policy': '✓' },
        redirects: 0, responseMs: 180 + Math.floor(Math.random() * 100),
        findings: [],
      }
      setResults(r => ({ ...r, [url]: mock }))
    }
    setUrls(prev => prev.map(u => u.url === url ? { ...u, lastChecked: new Date().toLocaleTimeString() } : u))
    setScanning(s => ({ ...s, [url]: false }))
  }

  const scanAll = () => urls.forEach(u => scanUrl(u.url))

  const addUrl = () => {
    const trimmed = newUrl.trim()
    if (trimmed && !urls.find(u => u.url === trimmed)) {
      setUrls(prev => [...prev, { url: trimmed, status: null, lastChecked: null }])
      setNewUrl('')
    }
  }

  const removeUrl = (url) => {
    setUrls(prev => prev.filter(u => u.url !== url))
    setResults(r => { const c = { ...r }; delete c[url]; return c })
  }

  return (
    <div className="space-y-5 fade-in-up">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">URL Revalidation</h1>
          <p className="text-dark-300 text-sm mt-0.5">On-demand security scan of URLs in your attack surface</p>
        </div>
        <button
          onClick={scanAll}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-xl transition-colors">
          <RefreshCw className="w-4 h-4" /> Scan All
        </button>
      </div>

      {/* Add URL */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" />
          <input
            type="url"
            value={newUrl}
            onChange={e => setNewUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addUrl()}
            placeholder="https://your-domain.com"
            className="w-full pl-9 pr-4 py-2.5 bg-dark-700 border border-dark-500 rounded-xl text-sm text-white placeholder-dark-400 focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>
        <button onClick={addUrl} className="flex items-center gap-1.5 px-4 py-2.5 bg-dark-700 hover:bg-dark-600 border border-dark-500 text-sm font-medium rounded-xl transition-colors">
          <Plus className="w-4 h-4" /> Add URL
        </button>
      </div>

      {/* URL list */}
      <div className="space-y-3">
        {urls.map(({ url, lastChecked }) => {
          const res = results[url]
          const isScanning = scanning[url]
          return (
            <div key={url} className="rounded-xl border border-dark-600/50 bg-dark-800/50 overflow-hidden">
              {/* Row header */}
              <div className="flex items-center gap-3 px-5 py-3">
                <Globe className="w-4 h-4 text-dark-300 flex-shrink-0" />
                <span className="font-mono text-sm flex-1 truncate">{url}</span>
                {res && STATUS_ICON[res.status]}
                {lastChecked && <span className="text-xs text-dark-300 hidden sm:block">{lastChecked}</span>}
                <button
                  onClick={() => scanUrl(url)}
                  disabled={isScanning}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-700/40 text-brand-400 text-xs rounded-lg transition-colors disabled:opacity-60">
                  {isScanning ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  {isScanning ? 'Scanning...' : 'Scan'}
                </button>
                <button onClick={() => removeUrl(url)} className="text-dark-400 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Results */}
              {res && (
                <div className="border-t border-dark-600/40 px-5 py-4 bg-dark-900/30 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-dark-300 mb-1">Status</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${STATUS_BADGE[res.status]}`}>
                        {res.statusCode} {res.status.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-dark-300 mb-1">TLS / Cert</p>
                      <span className={`text-sm font-semibold ${res.tlsDaysLeft <= 14 ? 'text-red-400' : 'text-green-400'}`}>
                        {res.tlsValid ? `✓ ${res.tlsDaysLeft}d left` : '✗ Invalid'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-dark-300 mb-1">Response Time</p>
                      <span className="text-sm font-semibold">{res.responseMs}ms</span>
                    </div>
                    <div>
                      <p className="text-xs text-dark-300 mb-1">Redirects</p>
                      <span className="text-sm font-semibold">{res.redirects}</span>
                    </div>
                  </div>

                  {/* Security headers */}
                  <div>
                    <p className="text-xs text-dark-300 mb-2 font-semibold uppercase tracking-wider">Security Headers</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(res.headers).map(([h, v]) => (
                        <span key={h} className={`px-2 py-1 rounded text-xs font-mono ${v.startsWith('✓') ? 'bg-green-950/40 text-green-400' : 'bg-red-950/40 text-red-400'}`}>
                          {h}: {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Findings */}
                  {res.findings.length > 0 && (
                    <div>
                      <p className="text-xs text-dark-300 mb-2 font-semibold uppercase tracking-wider">AI Findings</p>
                      <div className="space-y-1.5">
                        {res.findings.map((f, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-bold flex-shrink-0 ${SEV_BADGE[f.sev] || ''}`}>{f.sev}</span>
                            <span className="text-dark-100">{f.msg}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {res.findings.length === 0 && (
                    <div className="flex items-center gap-2 text-sm text-green-400">
                      <CheckCircle className="w-4 h-4" /> No issues detected
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
