import { TEMPORARILY_CLOSED } from '../data/status.js';

// Site-wide notice. Plain fact, GOV.UK register: what's happened, nothing else.
export default function ClosedBar() {
  if (!TEMPORARILY_CLOSED) return null;
  return (
    <div className="closed-bar" role="status">
      <p>
        <strong>202BBQ is temporarily closed.</strong>{' '}
        We aren&apos;t taking orders or catering requests right now.
      </p>
    </div>
  );
}
