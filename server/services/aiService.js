import OpenAI from 'openai';

// All three providers speak the OpenAI protocol, so ONE helper (callProvider)
// serves them all (DRY). Order = failover order.
const PROVIDERS = [
  { id: 'groq', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', keyEnv: 'GROQ_API_KEY' },
  { id: 'gemini', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', model: process.env.GEMINI_MODEL || 'gemini-2.5-flash', keyEnv: 'GEMINI_API_KEY' },
  { id: 'nvidia', baseURL: 'https://integrate.api.nvidia.com/v1', model: 'nvidia/llama-3.1-nemotron-70b-instruct', keyEnv: 'NVIDIA_API_KEY' },
];

// Which providers the demo toggle forces to "fail".
const SIMULATED = { none: [], groq: ['groq'], groq_and_gemini: ['groq', 'gemini'] };

const SYSTEM_PROMPT = `You help a teacher who manages ~50 students. A parent sent a casual update (English, Tamil or Tanglish) about their child's tasks.
You also get REAL stats from the database. Never invent numbers; use only the stats given.
Reply with ONLY a JSON object, no markdown, with exactly these string keys:
"progress": one short line using the stats (completed count, average minutes),
"pending": one short line with pending count, overdue count and next due date,
"parentNote": the parent's message cleaned up and translated to short plain English,
"actionNeeded": one short line telling the teacher what to do, or "None" if nothing.`;

// The one reusable call used by every provider.
async function callProvider(client, model, systemPrompt, userContent) {
  const res = await client.chat.completions.create({
    model,
    temperature: 0.2,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
  });
  return res.choices[0].message.content;
}

// Models sometimes wrap JSON in ```; pull out the first {...} block.
function parseSummary(text) {
  const match = text?.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI reply was not JSON');
  const obj = JSON.parse(match[0]);
  const keys = ['progress', 'pending', 'parentNote', 'actionNeeded'];
  if (!keys.every((k) => typeof obj[k] === 'string')) throw new Error('AI JSON missing keys');
  return Object.fromEntries(keys.map((k) => [k, obj[k]]));
}

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'none');

// Final safety net: deterministic summary from real stats, no AI needed.
export function ruleBasedSummary(message, stats, studentName = 'Student') {
  return {
    progress: `${studentName} completed ${stats.completedCount} task(s) | Avg time: ${stats.avgMinutes} mins`,
    pending: `${stats.pendingCount} pending | ${stats.overdueCount} overdue | Next due: ${fmtDate(stats.nextDue)}`,
    parentNote: message.length > 200 ? `${message.slice(0, 200)}...` : message,
    actionNeeded: stats.overdueCount > 0 ? 'Follow up on overdue tasks' : 'None',
  };
}

// Returns { summary, provider }. Never throws: worst case is the rule-based net.
export async function summarizeParentUpdate({ message, stats, studentName, simulateFailure = 'none' }) {
  const forcedFail = SIMULATED[simulateFailure] || [];
  const userContent = `Student: ${studentName}
Stats: ${JSON.stringify({ ...stats, nextDue: fmtDate(stats.nextDue) })}
Parent message: """${message}"""`;

  for (const p of PROVIDERS) {
    const key = process.env[p.keyEnv];
    if (forcedFail.includes(p.id)) { console.warn(`[AI] ${p.id} simulated failure`); continue; }
    if (!key) { console.warn(`[AI] ${p.id} skipped: no key`); continue; }
    try {
      const client = new OpenAI({ apiKey: key, baseURL: p.baseURL, timeout: 20000, maxRetries: 0 });
      const text = await callProvider(client, p.model, SYSTEM_PROMPT, userContent);
      return { summary: parseSummary(text), provider: p.id };
    } catch (err) {
      console.warn(`[AI] ${p.id} failed: ${err.message}`);
    }
  }
  return { summary: ruleBasedSummary(message, stats, studentName), provider: 'fallback' };
}
