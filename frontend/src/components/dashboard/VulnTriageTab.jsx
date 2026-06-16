import React, { useState } from 'react'
import { Brain, Loader, ChevronDown, ChevronUp, Zap, AlertTriangle, CheckCircle2, Copy } from 'lucide-react'
import axios from 'axios'

const VULNS = [
  { id: 'CVE-2024-3094',  title: 'XZ Utils Backdoor (liblzma)',     asset: 'prod-linux-03, prod-linux-07, build-server-01', sev: 'CRITICAL', cvss: 10.0, epss: 0.97, aiScore: 99 },
  { id: 'CVE-2024-21762', title: 'Fortinet FortiOS Auth Bypass',    asset: 'fw-edge-01',                                   sev: 'CRITICAL', cvss: 9.8,  epss: 0.94, aiScore: 97 },
  { id: 'MISC-S3-001',    title: 'Public Read ACL on S3 Bucket',    asset: 'prod-data-backup',                             sev: 'HIGH',     cvss: 8.1,  epss: null, aiScore: 85 },
  { id: 'CVE-2023-44487', title: 'HTTP/2 Rapid Reset (DoS)',        asset: 'api-gateway, nginx-proxy',                    sev: 'HIGH',     cvss: 7.5,  epss: 0.88, aiScore: 79 },
  { id: 'CVE-2024-27198', title: 'TeamCity Auth Bypass RCE',        asset: 'teamcity-internal',                           sev: 'HIGH',     cvss: 9.8,  epss: 0.89, aiScore: 76 },
  { id: 'MISC-TLS-002',   title: 'TLS Certificate Expiring (7d)',  asset: 'api.internal.example.com',                    sev: 'MEDIUM',   cvss: null, epss: null, aiScore: 55 },
]

const SEV_STYLES = {
  CRITICAL: 'bg-red-950/60 text-red-400 border border-red-800/40',
  HIGH:     'bg-orange-950/60 text-orange-400 border border-orange-800/40',
  MEDIUM:   'bg-yellow-950/60 text-yellow-400 border border-yellow-800/40',
}

const MOCK_TRIAGE = {
  'CVE-2024-3094': {
    summary: 'A malicious backdoor was discovered in the XZ Utils data compression library (liblzma), affecting versions 5.6.0–5.6.1. The backdoor allows an unauthenticated remote attacker to execute arbitrary code on affected systems by exploiting the SSH daemon.',
    impact: 'CRITICAL — All 3 affected hosts run sshd linked against the vulnerable liblzma. Exploitation grants root-level code execution without credentials. This is a supply-chain attack with nation-state attribution.',
    steps: [
      'Isolate affected hosts (prod-linux-03, prod-linux-07, build-server-01) immediately from the network.',
      'Downgrade xz-utils to version 5.4.6 or earlier: `apt install xz-utils=5.4.6-0.3`',
      'Verify the fix: `xz --version` should report ≤ 5.4.6',
      'Audit authorized_keys and ~/.ssh directories on all 3 hosts for unknown keys.',
      'Review systemd and sshd configs for tampering.',
      'Restart sshd after patching: `systemctl restart ssh`',
      'Run Yara rule detection: https://github.com/fr0gger/Awesome-GPT-Agents (xz-backdoor.yar)',
      'Rotate all SSH credentials that may have been exposed.',
    ],
    owner: 'Platform Team',
    eta: '2 hours',
  },
  'MISC-S3-001': {
    summary: 'An S3 bucket named prod-data-backup has a public-read Access Control List (ACL), making all objects in the bucket readable by anyone on the internet without authentication.',
    impact: 'HIGH — The bucket likely contains production database backups. Exposure risk includes PII, credentials, and proprietary data. Depending on content, this may trigger GDPR/CCPA breach notification obligations.',
    steps: [
      'In AWS Console, navigate to S3 → prod-data-backup → Permissions.',
      'Disable "Block Public Access" overrides are OFF — enable all 4 Block Public Access settings.',
      'Remove the public-read ACL: `aws s3api put-bucket-acl --bucket prod-data-backup --acl private`',
      'Enumerate what was exposed: `aws s3 ls s3://prod-data-backup --recursive`',
      'Enable S3 Server Access Logging to detect any unauthorized downloads during the exposure window.',
      'Assess content for PII — initiate breach notification process if required.',
      'Review IAM policies to ensure no other buckets have public ACLs.',
    ],
    owner: 'Cloud Ops Team',
    eta: '30 minutes',
  },
}

function VulnRow({ v }) {
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [triage, setTriage] = useState(null)
  const [copied, setCopied] = useState(false)

  const runTriage = async () => {
    setLoading(true)
    try {
      // Try real API first, fall back to mock
      const res = await axios.post('/api/triage', { vulnId: v.id, title: v.title, asset: v.asset, cvss: v.cvss }, { timeout: 8000 })
      setTriage(res.data)
    } catch {
      // Use mock data
      await new Promise(r => setTimeout(r, 1200))
      setTriage(MOCK_TRIAGE[v.id] || {
        summary: `AI analysis for ${v.title}: This vulnerability affects ${v.asset} and requires prompt attention based on CVSS score ${v.cvss}.`,
        impact: `${v.sev} impact. Exploitation could lead to unauthorized access or data exposure on the affected asset.`,
        steps: [
          'Apply the latest vendor security patch immediately.',
          'Review system logs for indicators of compromise.',
          'Notify the asset owner and track remediation.',
          'Verify fix with a rescan after patching.',
        ],
        owner: 'Security Team',
        eta: '4 hours',
      })
    }
    setLoading(false)
  }

  const copySteps = () => {
    if (!triage) return
    const text = triage.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="border border-dark-600/50 rounded-xl overflow-hidden mb-3">
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-dark-700/30 transition-colors"
        onClick={() => setExpanded(!expanded)}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${SEV_STYLES[v.sev] || ''}`}>{v.sev}</span>
            <span className="font-mono text-xs text-dark-300">{v.id}</span>
          </div>
          <p className="font-semibold text-sm mt-1">{v.title}</p>
          <p className="text-xs text-dark-300 truncate">{v.asset}</p>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-center hidden sm:block">
            <div className="text-xs text-dark-300">CVSS</div>
            <div className="font-mono font-bold text-sm">{v.cvss ?? '—'}</div>
          </div>
          <div className="text-center hidden sm:block">
            <div className="text-xs text-dark-300">EPSS</div>
            <div className="font-mono font-bold text-sm text-orange-400">{v.epss ? `${(v.epss * 100).toFixed(0)}%` : '—'}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-dark-300">AI Score</div>
            <div className={`font-mono font-bold text-sm ${v.aiScore >= 90 ? 'text-red-400' : v.aiScore >= 70 ? 'text-orange-400' : 'text-yellow-400'}`}>{v.aiScore}</div>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-dark-300" /> : <ChevronDown className="w-4 h-4 text-dark-300" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-dark-600/50 p-5 bg-dark-900/40">
          {!triage && !loading && (
            <button
              onClick={runTriage}
              className="flex items-center gap-2 px-4 py-2 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-600/40 text-brand-400 rounded-lg text-sm font-medium transition-colors">
              <Brain className="w-4 h-4" />
              Run AI Triage Analysis
            </button>
          )}
          {loading && (
            <div className="flex items-center gap-3 text-dark-300 text-sm">
              <Loader className="w-4 h-4 animate-spin text-brand-400" />
              AI analyzing CVE context, attack surface, and remediation paths...
            </div>
          )}
          {triage && (
            <div className="space-y-4 fade-in-up">
              <div>
                <p className="text-xs text-dark-300 mb-1 font-semibold uppercase tracking-wider">Summary</p>
                <p className="text-sm text-dark-100 leading-relaxed">{triage.summary}</p>
              </div>
              <div>
                <p className="text-xs text-dark-300 mb-1 font-semibold uppercase tracking-wider">Business Impact</p>
                <p className="text-sm text-orange-300 leading-relaxed">{triage.impact}</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-dark-300 font-semibold uppercase tracking-wider">AI-Generated Remediation Steps</p>
                  <button onClick={copySteps} className="flex items-center gap-1 text-xs text-dark-300 hover:text-white transition-colors">
                    {copied ? <><CheckCircle2 className="w-3.5 h-3.5 text-brand-400" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy steps</>}
                  </button>
                </div>
                <ol className="space-y-2">
                  {triage.steps.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-950/60 border border-brand-700/40 text-brand-400 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                      <span className="text-dark-100 font-mono text-xs leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex gap-6 pt-2 border-t border-dark-600/40">
                <div>
                  <span className="text-xs text-dark-300">Suggested Owner</span>
                  <p className="text-sm font-medium text-white">{triage.owner}</p>
                </div>
                <div>
                  <span className="text-xs text-dark-300">Est. Remediation Time</span>
                  <p className="text-sm font-medium text-brand-400">{triage.eta}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function VulnTriageTab() {
  return (
    <div className="space-y-5 fade-in-up">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vulnerability Triage</h1>
          <p className="text-dark-300 text-sm mt-0.5">AI-prioritized findings sorted by exploitability &amp; business impact</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-950/40 border border-brand-800/40 text-brand-400 text-xs">
          <Zap className="w-3.5 h-3.5" /> AI Triage Active
        </div>
      </div>

      <div className="p-4 rounded-xl bg-dark-800/40 border border-dark-600/40 text-sm text-dark-200 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
        <span>Click any row to expand details. Use <strong className="text-white">Run AI Triage Analysis</strong> to get contextual remediation steps powered by GPT-4.</span>
      </div>

      <div>
        {VULNS.map(v => <VulnRow key={v.id} v={v} />)}
      </div>
    </div>
  )
}
