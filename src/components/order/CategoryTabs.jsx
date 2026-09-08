import { useEffect, useState } from 'react';
import { MENU_CATEGORIES } from '../../data/menu.js';

const TABS = [
  ...MENU_CATEGORIES.map(c => ({ id: c.key, label: c.label })),
  { id: 'oxtails', label: 'Ships Nationwide' },
];

// UberEats pattern: a sticky row of category buttons that anchor-scroll to
// menu sections. The active tab follows scroll via IntersectionObserver.
export default function CategoryTabs() {
  const [active, setActive] = useState(TABS[0].id);

  useEffect(() => {
    const sections = TABS.map(t => document.getElementById(t.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;

    // The reading line sits just under the sticky header + tabs (88px
    // scroll-padding + 72px scroll-margin). The current section is the last
    // one whose top has crossed it; IO callbacks are the scroll trigger.
    const READING_LINE = 170;
    const io = new IntersectionObserver(
      () => {
        let current = TABS[0].id;
        for (const tab of TABS) {
          const el = document.getElementById(tab.id);
          if (el && el.getBoundingClientRect().top <= READING_LINE) current = tab.id;
        }
        setActive(current);
      },
      { rootMargin: '-160px 0px -55% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach(s => io.observe(s));
    return () => io.disconnect();
  }, []);

  const go = id => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView();
  };

  return (
    <nav className="order-tabs" aria-label="Menu sections">
      <div className="order-tabs__row">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`order-tabs__tab ${active === tab.id ? 'is-active' : ''}`}
            aria-current={active === tab.id || undefined}
            onClick={() => go(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
