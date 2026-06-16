import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'
import fetch from 'node-fetch'
import { checkTLS } from './utils/tls.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }))
app.use(express.json())

// OpenAI client (gracefully handles missing key)
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o'

// ─────────────────────────────────────────────────
// Health check
// ─────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', ai: !!openai, timestamp: new Date().toISOString() })
})

// ─────────────────────────────────────────────────
// POST /api/chat
// Body: { message: string, history: [{role, content}] }
// ─────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body
  if (!message) return res.status(400).json({ error: 'message required' })

  const systemPrompt = `You are an expert cybersecurity AI assistant for ThreatSight AI, a CTEM (Continuous Threat Exposure Management) platform.
You help security teams understand vulnerabilities, prioritize risks, and remediate threats.
You are knowledgeable about CVEs, CVSS scoring, EPSS, attack surface management, cloud security, and compliance frameworks (NIST, CIS, SOC2, ISO 27001).
Always be concise, actionable, and technically accurate. Format responses with markdown when helpful.
The current organization exposure score is 38/100 (improving). There are 3 critical findings open.`

  if (!openai) {
    return res.json({
      reply: "⚠️ AI chat requires an OpenAI API key. Add `OPENAI_API_KEY=sk-...` to `backend/.env` and restart the server. The rest of the platform (triage, reports, URL scan) works with rich mock data in the meantime.",
    })
  }

  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ]

    const completion = await openai.chat.completions.create({ model: MODEL, messages, max_tokens: 800 })
    res.json({ reply: completion.choices[0].message.content })
  } catch (err) {
    console.error('Chat error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─────────────────────────────────────────────────
// POST /api/triage
// Body: { vulnId, title, asset, cvss }
// ─────────────────────────────────────────────────
app.post('/api/triage', async (req, res) => {
  const { vulnId, title, asset, cvss } = req.body
  if (!vulnId) return res.status(400).json({ error: 'vulnId required' })

  if (!openai) {
    return res.status(503).json({ error: 'AI not configured — add OPENAI_API_KEY to backend/.env' })
  }

  try {
    const prompt = `You are a senior security analyst. Provide a structured triage for the following vulnerability.

Vulnerability ID: ${vulnId}
Title: ${title}
Affected Assets: ${asset}
CVSS Score: ${cvss || 'N/A'}

Respond ONLY with valid JSON in this exact format:
{
  "summary": "2-3 sentence plain-English explanation of what this vulnerability is and how it is exploited",
  "impact": "Description of the business/technical impact in this specific environment",
  "steps": ["step 1", "step 2", "step 3", "..."],
  "owner": "Which team should own this (e.g. Platform Team, Cloud Ops)",
  "eta": "Estimated remediation time (e.g. 2 hours, 1 day)"
}`

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 1000,
    })

    const data = JSON.parse(completion.choices[0].message.content)
    res.json(data)
  } catch (err) {
    console.error('Triage error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─────────────────────────────────────────────────
// POST /api/report
// Body: { type: 'executive' | 'technical' | 'compliance' | 'remediation' }
// ─────────────────────────────────────────────────
app.post('/api/report', async (req, res) => {
  const { type = 'executive' } = req.body

  const REPORT_PROMPTS = {
    executive: `Write a 1-2 page executive security summary for the board. Include: current exposure score (38/100, down 12 pts), top 3 risks with business impact, remediation trend (42 fixes this week), and 4 strategic recommendations. Use markdown with headers and a findings table.`,
    technical: `Write a technical security findings report. Include a structured list of the top 10 vulnerabilities with: CVE ID, title, affected assets, CVSS score, EPSS score, severity, status, and remediation steps. Use markdown tables.`,
    compliance: `Write a compliance posture report mapping findings to NIST CSF and CIS Controls. Assess gaps, rate maturity per domain, and recommend remediation priorities. Use markdown.`,
    remediation: `Write a remediation tracking report showing: open findings (177), in-progress (14), resolved this week (42), SLA compliance rate, and overdue items. Include trends and team performance. Use markdown.`,
  }

  if (!openai) {
    return res.status(503).json({ error: 'AI not configured — add OPENAI_API_KEY to backend/.env' })
  }

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: 'You are a senior cybersecurity analyst writing reports for ThreatSight AI. Today is ' + new Date().toDateString() + '. Be specific, professional, and data-driven.' },
        { role: 'user', content: REPORT_PROMPTS[type] || REPORT_PROMPTS.executive },
      ],
      max_tokens: 2000,
    })
    res.json({ report: completion.choices[0].message.content })
  } catch (err) {
    console.error('Report error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ─────────────────────────────────────────────────
// POST /api/revalidate
// Body: { url: string }
// ─────────────────────────────────────────────────
app.post('/api/revalidate', async (req, res) => {
  const { url } = req.body
  if (!url) return res.status(400).json({ error: 'url required' })

  try {
    const parsed = new URL(url)
    const startMs = Date.now()

    // Attempt real fetch
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      timeout: 8000,
      headers: { 'User-Agent': 'ThreatSight-Scanner/1.0' },
    })

    const responseMs = Date.now() - startMs
    const headers = Object.fromEntries(response.headers.entries())

    // Check security headers
    const secHeaders = {
      'strict-transport-security': response.headers.get('strict-transport-security') ? '✓ Present' : '✗ Missing',
      'x-content-type-options':    response.headers.get('x-content-type-options')    ? '✓ Present' : '✗ Missing',
      'x-frame-options':           response.headers.get('x-frame-options')           ? '✓ Present' : '✗ Missing',
      'content-security-policy':   response.headers.get('content-security-policy')   ? '✓ Present' : '✗ Missing',
    }

    // TLS info (basic)
    const tlsValid = parsed.protocol === 'https:'
    const tlsDaysLeft = await checkTLS(parsed.hostname).catch(() => 90)

    // AI findings (if available)
    const findings = []
    if (tlsDaysLeft <= 14) findings.push({ sev: 'MEDIUM', msg: `TLS certificate expires in ${tlsDaysLeft} days` })
    Object.entries(secHeaders).forEach(([h, v]) => {
      if (v.startsWith('✗')) findings.push({ sev: 'LOW', msg: `Missing security header: ${h}` })
    })

    const status = findings.some(f => f.sev === 'HIGH') ? 'error'
      : findings.length > 0 ? 'warning'
      : 'ok'

    res.json({
      status,
      statusCode: response.status,
      tlsValid,
      tlsDaysLeft,
      headers: secHeaders,
      redirects: response.redirected ? 1 : 0,
      responseMs,
      findings,
    })
  } catch (err) {
    console.error('Revalidate error:', err.message)
    // Return a partial result on fetch failure
    res.json({
      status: 'error',
      statusCode: 0,
      tlsValid: url.startsWith('https://'),
      tlsDaysLeft: null,
      headers: {},
      redirects: 0,
      responseMs: null,
      findings: [{ sev: 'HIGH', msg: `Could not reach URL: ${err.message}` }],
    })
  }
})

app.listen(PORT, () => {
  console.log(`\n🛡️  ThreatSight AI Backend running on http://localhost:${PORT}`)
  console.log(`   AI features: ${openai ? '✓ OpenAI connected' : '⚠ No API key — using mock data'}`)
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`)
})
