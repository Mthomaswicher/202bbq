# 202BBQ Rebuild — Spec

Task: Rebuild 202barbecue.com as a multi-page BBQ ordering site that converts visitors into weekend tray orders, nationwide oxtail orders, and catering inquiries.

Context: 202BBQ, a DC small-batch BBQ catering company run by Matt. Trays are ordered Mon–Thu for weekend pickup/delivery Friday through Sunday in the DMV; Oxtail Softballs ship nationwide; popups and the Dupont farmers market run year-round. Many customers are older, so legibility and obvious paths are product requirements. Standalone site on GitHub Pages at 202barbecue.com.

Elements: Four pages. Home: cinematic food-video hero (Savor reference), social proof, events preview, Built in DC story, reviews, FAQ. Order: UberEats-pattern menu with sticky category tabs, item cards (photo where available, deliberate no-photo treatment otherwise), cart, one unified checkout flow. Catering: inquiry form, custom consistent dropdowns. Events: upcoming/past tabs. Shared: header, footer, cart drawer, toasts.

Behavior: Oxtail packs pay in full through existing Stripe payment links. Everything else: cart → order request → 50% deposit via the Cloudflare worker checkout session, with the deposit step in-viewport and explicitly marked as required — never below the fold looking finished. Events auto-sort into Past by date. All forms post to the existing Formspree endpoints with validation, loading, error, and success states. Review submission works.

Constraints: React 18 + Vite, GitHub Pages deploy, keep domain and existing Formspree/Stripe endpoints. WCAG 2.2 AA: contrast, visible focus, 44px touch targets, reduced-motion support. NNG heuristics throughout. Larger base type for the older audience. Keep the events section concept and the Built in DC section (copy reworked later). New distinctive font pairing; refuse the default AI aesthetic.
