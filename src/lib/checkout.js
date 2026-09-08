// Checkout helpers. By the time the deposit step runs, the order request is
// already in the inbox via Formspree; createDepositSession only turns a
// subtotal into a Stripe URL for the 50% deposit.
//
// Preferred path: the Cloudflare worker (VITE_DEPOSIT_WORKER) creates a
// checkout session for the exact deposit amount. The worker call is capped at
// 10 seconds; on timeout, network failure, or a bad response we fall back to
// the legacy fixed $20 Stripe payment link (VITE_STRIPE_DEPOSIT_LINK). The
// returned mode says which path won. The UI must present 'legacy' as a $20
// hold, never as the real deposit.

const PENDING_KEY = '202bbq.pendingDeposit';
const SUBMITTED_KEY = '202bbq.submittedOrder';
const WORKER_TIMEOUT_MS = 10000;

export function newOrderRef() {
  return '202-' + Date.now().toString(36);
}

// What we stash before redirecting to Stripe, so a ?deposit=cancel return
// can retry without re-entering the whole flow.
export function savePendingDeposit(data) {
  try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(data)); } catch { /* private mode */ }
}

export function readPendingDeposit() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingDeposit() {
  try { sessionStorage.removeItem(PENDING_KEY); } catch { /* private mode */ }
}

// The Formspree POST must go out exactly once per order. After a successful
// submit we stash the orderRef; a second Confirm for the same order reuses it
// and skips straight to the deposit phase instead of re-POSTing.
export function saveSubmittedOrder(orderRef) {
  try { sessionStorage.setItem(SUBMITTED_KEY, orderRef); } catch { /* private mode */ }
}

export function readSubmittedOrder() {
  try { return sessionStorage.getItem(SUBMITTED_KEY) || null; } catch { return null; }
}

export function clearSubmittedOrder() {
  try { sessionStorage.removeItem(SUBMITTED_KEY); } catch { /* private mode */ }
}

// The concrete dates behind the bare "Saturday" / "Sunday" choices, in
// America/New_York. Business rule: orders run Monday through Thursday for the
// coming Friday-through-Sunday delivery window. From Friday the imminent
// window is already on the smoker, so Friday and Saturday point at the
// following weekend. Sunday's next Saturday already is the following
// weekend, so it needs no shift.
// Returns { Friday: { date: 'September 11', year: 2026 }, Saturday: {...}, Sunday: {...} }.
export function upcomingWeekendDates(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short',
  }).formatToParts(now);
  const get = type => parts.find(p => p.type === type)?.value;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  let toSat = (6 - dow + 7) % 7;
  if (dow === 5 || dow === 6) toSat += 7;
  const DAY_MS = 86400000;
  const sat = new Date(Date.UTC(+get('year'), +get('month') - 1, +get('day')) + toSat * DAY_MS);
  const fri = new Date(sat.getTime() - DAY_MS);
  const sun = new Date(sat.getTime() + DAY_MS);
  const fmt = d => d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' });
  return {
    Friday: { date: fmt(fri), year: fri.getUTCFullYear() },
    Saturday: { date: fmt(sat), year: sat.getUTCFullYear() },
    Sunday: { date: fmt(sun), year: sun.getUTCFullYear() },
  };
}

// Resolves { url, mode, orderRef } where mode is 'worker' | 'legacy' | 'none'.
// Never throws. 'none' means no payment path is configured at all, and the
// UI must fail loudly with the phone number.
export async function createDepositSession({ subtotal, orderRef = newOrderRef(), email = '' }) {
  const worker = import.meta.env.VITE_DEPOSIT_WORKER;
  if (worker) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), WORKER_TIMEOUT_MS);
    try {
      const res = await fetch(worker, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtotal, orderRef, email }),
        signal: ctrl.signal,
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.url) return { url: data.url, mode: 'worker', orderRef };
      }
    } catch {
      /* timeout or network failure; fall through to the legacy link */
    } finally {
      clearTimeout(timer);
    }
  }
  const legacy = import.meta.env.VITE_STRIPE_DEPOSIT_LINK;
  if (legacy) return { url: legacy, mode: 'legacy', orderRef };
  return { url: '', mode: 'none', orderRef };
}
