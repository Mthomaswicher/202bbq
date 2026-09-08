// Deposit step. By the time this runs the order request is already in the
// inbox via Formspree — this file only turns a subtotal into a Stripe URL
// for the 50% deposit.
//
// Preferred path: the Cloudflare worker (VITE_DEPOSIT_WORKER) creates a
// checkout session for the exact deposit amount. Fallback: the legacy fixed
// $20 Stripe payment link (VITE_STRIPE_DEPOSIT_LINK). The UI must say which
// one it is using — the legacy link charges a flat hold, not the real deposit.

const PENDING_KEY = '202bbq.pendingDeposit';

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

// Resolves { url, mode, orderRef } where mode is 'worker' | 'legacy' | 'none'.
// Never throws. 'none' means no payment path is configured at all — the UI
// must fail loudly with the phone number.
export async function createDepositSession({ subtotal, orderRef = newOrderRef(), email = '' }) {
  const worker = import.meta.env.VITE_DEPOSIT_WORKER;
  if (worker) {
    try {
      const res = await fetch(worker, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtotal, orderRef, email }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.url) return { url: data.url, mode: 'worker', orderRef };
      }
    } catch { /* fall through to the legacy link */ }
  }
  const legacy = import.meta.env.VITE_STRIPE_DEPOSIT_LINK;
  if (legacy) return { url: legacy, mode: 'legacy', orderRef };
  return { url: '', mode: 'none', orderRef };
}
