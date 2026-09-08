// ---- Menu Data ----
// Prices are per tray. Full tray feeds 30–40, half tray feeds 15–20 unless noted.
// photo: path under /media/menu — omit for the deliberate no-photo card variant.
// 'MP' = market price; MP items are quoted by phone, not added to the cart.

export const MENU = {
  beef: [
    {
      id: 'chuck-burnt-ends',
      name: 'Chuck Roast Burnt Ends',
      desc: 'Chuck roast smoked to melt-in-your-mouth perfection, cut into burnt end cubes and finished in our house sauce.',
      photo: '/media/menu/chuck-burnt-ends.jpg',
      full: 150,
      half: null,
    },
    {
      id: 'brisket-burnt-ends',
      name: 'Brisket Burnt Ends',
      desc: 'Whole brisket smoked overnight, then cut into caramelized burnt end cubes and finished in house sauce. Rich, smoky, and impossible to stop eating.',
      photo: '/media/menu/brisket-burnt-ends.jpg',
      full: 200,
      half: null,
    },
    {
      id: 'brisket',
      name: 'Brisket',
      desc: '17–18 lb whole brisket smoked overnight over hardwood. Bark for days. Sliced or chopped to order.',
      photo: '/media/menu/brisket.jpg',
      full: 235,
      half: null,
    },
    {
      id: 'ox-tails',
      name: 'Ox Tails',
      desc: 'Slow-smoked then braised until fall-off-the-bone tender. A DC classic, done the 202 way.',
      photo: '/media/menu/ox-tails.jpg',
      full: 185,
      half: 130,
    },
    {
      id: 'beef-ribs',
      name: 'Beef Ribs',
      desc: 'Dinosaur-sized beef short ribs smoked over oak for 10+ hours. Priced weekly by market. Call for a quote.',
      photo: '/media/menu/beef-ribs.jpg',
      full: 'MP',
      half: 'MP',
    },
    {
      id: 'smoked-burgers',
      name: 'Smoked Burgers',
      desc: 'Hand-pressed beef patties smoked low and slow before a hot finish. Served with all the fixings.',
      photo: '/media/menu/smoked-burgers.jpg',
      full: 130,
      half: 90,
    },
    {
      id: 'ribeyes',
      name: 'Ribeyes',
      desc: 'Thick-cut ribeyes seasoned with our Hill Rub and smoked to a perfect medium-rare finish.',
      photo: '/media/menu/ribeyes.jpg',
      full: 45,
      half: null,
      unit: 'per steak',
      serves: 'serves 1–2',
    },
  ],
  pork: [
    {
      id: 'pulled-pork',
      name: 'Pulled Pork',
      desc: 'Bone-in pork shoulder smoked for 14+ hours until it pulls apart with two fingers. Served with house vinegar sauce.',
      photo: '/media/menu/pulled-pork.jpg',
      full: 165,
      half: 100,
    },
    {
      id: 'pork-ribs',
      name: 'Pork Ribs',
      desc: 'St. Louis spare ribs rubbed and smoked until they hit that perfect bend test. Glazed to order.',
      photo: '/media/menu/pork-ribs.jpg',
      full: 150,
      half: 100,
    },
  ],
  chicken: [
    {
      id: 'wings',
      name: 'Wings',
      desc: 'Whole wings seasoned with our Hill Rub and smoked until the skin crisps up and the meat stays juicy.',
      photo: '/media/menu/wings.jpg',
      full: 150,
      half: 90,
    },
    {
      id: 'thighs',
      name: 'Thighs',
      desc: 'Bone-in, skin-on chicken thighs smoked low and slow. Consistently the most-requested cut we make.',
      photo: '/media/menu/thighs.jpg',
      full: 140,
      half: 90,
    },
    {
      id: 'drumsticks',
      name: 'Drumsticks',
      desc: 'Smoked drumsticks with a crispy seasoned skin. Great for crowds. Finger food done right.',
      photo: '/media/menu/drumsticks.jpg',
      full: 140,
      half: 90,
    },
  ],
  sides: [
    {
      id: 'smoked-salmon',
      name: 'Smoked Salmon',
      desc: 'Atlantic salmon cold-smoked over cherry wood. Silky, rich, and impossible not to double-dip.',
      photo: '/media/menu/smoked-salmon.jpg',
      full: 330,
      half: 200,
    },
    {
      id: 'half-smokes',
      name: 'Half Smokes',
      desc: "DC's own. Beef and pork half-smoke sausages smoked until the casing snaps. A Capitol Hill tradition.",
      photo: '/media/menu/half-smokes.jpg',
      full: 130,
      half: 90,
    },
    {
      id: 'half-smoke-burnt-ends',
      name: 'Half Smoke Burnt Ends',
      desc: 'Half smokes re-cut into burnt end bites and finished low and slow in our smoky glaze. A 202 original.',
      photo: '/media/menu/half-smoke-burnt-ends.jpg',
      full: 135,
      half: 90,
    },
    {
      id: 'lamb-chops',
      name: 'Lamb Chops',
      desc: 'Frenched lamb chops (rack of 8 bones) seasoned with herbs and smoked. Priced weekly by market. Call for a quote.',
      photo: '/media/menu/lamb-chops.jpg',
      full: 'MP',
      half: 'MP',
    },
    {
      id: 'collard-greens',
      name: 'Collard Greens',
      desc: 'Slow-braised Southern-style collard greens with smoked turkey neck, apple cider vinegar, and brown sugar.',
      photo: '/media/menu/collard-greens.jpg',
      full: 150,
      half: 125,
    },
    {
      id: 'mac-cheese',
      name: 'Mac and Cheese',
      desc: 'Three-cheese baked mac topped with smoked brisket bits and a golden breadcrumb crust.',
      photo: '/media/menu/mac-cheese.jpg',
      full: 175,
      half: 145,
    },
    {
      id: 'mashed-potatoes',
      name: 'Mashed Potatoes',
      desc: 'Buttery, creamy mashed potatoes made with real butter and cream. Simple, perfect, crowd-pleasing.',
      photo: '/media/menu/mashed-potatoes.jpg',
      full: 130,
      half: 100,
    },
    {
      id: 'kickin-coleslaw',
      name: "Kickin' Coleslaw",
      desc: 'Creamy vinegar slaw with jalapeño, celery seed, and a kick of heat. The essential BBQ counterpart.',
      photo: '/media/menu/kickin-coleslaw.jpg',
      full: 120,
      half: 85,
    },
    {
      id: 'seafood-salad',
      name: 'Seafood Salad',
      desc: 'Fresh mixed seafood salad with shrimp, crab, and more, tossed in a light, herbed dressing.',
      photo: '/media/menu/seafood-salad.jpg',
      full: 250,
      half: null,
    },
  ],
};

export const MENU_CATEGORIES = [
  { key: 'beef',    label: 'Beef' },
  { key: 'pork',    label: 'Pork' },
  { key: 'chicken', label: 'Chicken' },
  { key: 'sides',   label: 'Sides & More' },
];

export const SERVES = { full: 'feeds 30–40', half: 'feeds 15–20' };
export const PLAN_RULE = 'Plan a half pound per person.';

// The content law: no naked prices. Use these helpers everywhere a dollar figure renders.
export function depositOf(amount) {
  return Math.round(amount * 50) / 100;
}
export function fmtUSD(n) {
  return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}

// ---- Events ----
// startsAt/endsAt are ISO strings, America/New_York. Events partition into
// upcoming/past automatically by date — nothing is ever moved by hand.
export const ALL_EVENTS = [
  {
    id: 'right-proper-may-16',
    badge: 'Pop-up',
    title: '202BBQ × Right Proper',
    startsAt: '2026-05-16T13:00:00-04:00',
    endsAt: '2026-05-16T18:00:00-04:00',
    dateLabel: 'Saturday, May 16 · 1–6pm',
    location: 'Right Proper Brewing · 920 Girard St. NE, Washington, DC 20017',
    desc: "Kicked off the collab at Right Proper Brewing. Craft beer plus smoked meats, outside from 1–6pm.",
    cta: 'https://rightproperbrewing.com',
    ctaLabel: 'Visit Right Proper',
    collab: 'right-proper',
  },
  {
    id: 'right-proper-may-30',
    badge: 'Pop-up',
    title: '202BBQ × Right Proper',
    startsAt: '2026-05-30T13:00:00-04:00',
    endsAt: '2026-05-30T18:00:00-04:00',
    dateLabel: 'Saturday, May 30 · 1–6pm',
    location: 'Right Proper Brewing · 920 Girard St. NE, Washington, DC 20017',
    desc: 'Round two at Right Proper. More smoked meats, more craft beer, better weather.',
    cta: 'https://rightproperbrewing.com',
    ctaLabel: 'Visit Right Proper',
    collab: 'right-proper',
  },
  {
    id: 'right-proper-jun-6',
    badge: 'Pop-up',
    title: '202BBQ × Right Proper',
    startsAt: '2026-06-06T13:00:00-04:00',
    endsAt: '2026-06-06T18:00:00-04:00',
    dateLabel: 'Saturday, June 6 · 1–6pm',
    location: 'Right Proper Brewing · 920 Girard St. NE, Washington, DC 20017',
    desc: 'Summer date at Right Proper, 1–6pm. Follow @202_bbq for the rest of the season.',
    cta: 'https://rightproperbrewing.com',
    ctaLabel: 'Visit Right Proper',
    collab: 'right-proper',
  },
  {
    id: 'bbq-battle-2026',
    badge: 'Competition',
    title: '34th Annual Giant BBQ Battle',
    startsAt: '2026-06-27T11:00:00-04:00',
    endsAt: '2026-06-28T19:00:00-04:00',
    dateLabel: 'June 27–28, 2026',
    location: 'Pennsylvania Ave NW · Washington, DC',
    desc: "We competed at DC's biggest BBQ event on Historic Pennsylvania Avenue: two days, the country's best pitmasters, 100+ food samples, live music.",
    cta: 'https://bbqindc.com/',
    ctaLabel: 'About the Battle',
  },
  {
    id: 'annies-ace-demo',
    badge: 'Live Demo',
    title: "Live Fire Demo at Annie's Ace Hardware",
    startsAt: '2026-04-26T10:00:00-04:00',
    endsAt: '2026-04-26T14:00:00-04:00',
    dateLabel: 'Sunday, April 26 · 10am–2pm',
    location: "Annie's Ace Hardware · 3405 8th St NE, Washington, DC 20017",
    desc: 'We fired up the Big Green Egg and smoked three whole chickens. Free samples, pitmaster Q&A, and a great turnout.',
    cta: 'https://www.instagram.com/202_bbq',
    ctaLabel: 'See the Recap',
  },
  {
    id: 'dupont-market',
    badge: 'Farmers Market',
    title: 'Dupont Circle Farmers Market',
    recurring: 'Saturdays · 8:30am–1:30pm',
    dateLabel: 'Saturdays · 8:30am–1:30pm',
    location: '20th St NW & Massachusetts Ave NW, Washington, DC',
    desc: 'Find the 202BBQ stand most Saturdays. Trays, samples, and whatever came off the smoker that morning.',
    cta: 'https://www.instagram.com/202_bbq',
    ctaLabel: 'Confirm This Week',
  },
];

export function partitionEvents(now = new Date()) {
  const upcoming = [];
  const past = [];
  for (const e of ALL_EVENTS) {
    if (e.recurring) { upcoming.push(e); continue; }
    const end = new Date(e.endsAt || e.startsAt);
    (end >= now ? upcoming : past).push(e);
  }
  upcoming.sort((a, b) => new Date(a.startsAt || 0) - new Date(b.startsAt || 0));
  past.sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
  return { upcoming, past };
}

// ---- Nationwide shipping ----
export const SHIPPING_PRODUCTS = [
  {
    id: 'oxtail-softballs',
    name: 'Oxtail Softballs',
    desc: "202BBQ's famous oxtail softballs, slow-smoked until fall-off-the-bone tender, then packed into softball-sized portions. Vacuum-sealed and shipped frozen right to your door. Reheat in under 20 minutes.",
    flavors: ['Candy Red', 'Caribbean', 'Honey Garlic', 'Lemon Pepper'],
    packs: [
      { id: '5-pack',  label: '5-Pack',  price: 100, serves: 'feeds 5–8',   stripeLink: 'https://buy.stripe.com/5kQcN47g3eViggtcrT7IY03' },
      { id: '10-pack', label: '10-Pack', price: 190, serves: 'feeds 10–16', tag: 'Best Value', stripeLink: 'https://buy.stripe.com/3cIbJ06bZ28w3tH63v7IY02' },
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote: "Matt catered our grand opening for 70+ guests and it was an absolute hit. Guests raved about the brisket and coleslaw, and many went back for seconds. 100% recommend for catering!",
    author: 'Jerod L.',
    location: 'Washington, DC',
    stars: 5,
  },
  {
    quote: "THE best barbecue you will ever have in DC. The brisket, ribs, and smoked meats rival the best BBQ spots from Kansas City or Austin.",
    author: 'Beau W.',
    location: 'Washington, DC',
    stars: 5,
  },
  {
    quote: "Ordered the smoked salmon and it was moist and delicious.",
    author: 'Ashley C.',
    location: 'Washington, DC',
    stars: 5,
  },
  {
    quote: "Matt puts his heart and soul into producing the most amazing smoked meats! Brisket, smoked pork butt, and chicken legs are my faves. Highly recommend!",
    author: 'Stevan S.',
    location: 'Washington, DC',
    stars: 4,
  },
  {
    quote: "I ordered an entire 17lb brisket and it was literally the most juicy and tender brisket I have ever had in my life! Highly recommend!",
    author: 'Sam F.',
    location: 'Washington, DC',
    stars: 5,
  },
];

export const FAQS = [
  {
    q: 'When can I place an order?',
    a: 'Orders are open Monday through Thursday each week. Everything is smoked fresh overnight Friday so your order is ready Saturday and Sunday. The order window closes Thursday night.',
  },
  {
    q: "What's the difference between a Full Tray and Half Tray?",
    a: 'A Full Tray feeds about 30–40 people. A Half Tray feeds 15–20. Plan a half pound per person. If you are unsure about quantity, call us at 202-734-5621 and we will help you plan.',
  },
  {
    q: 'How does the deposit work?',
    a: 'Tray orders take a 50% deposit online to lock in your order. The remaining half is settled at pickup or delivery — cash, card, or however works for you. Oxtail Softball shipping orders are paid in full when you order.',
  },
  {
    q: 'Do you deliver, or is it pickup only?',
    a: 'Both. Pickup is in DC (address confirmed with your order), and we deliver throughout the DMV (DC, Maryland & Virginia) for a fee based on your location. Oxtail Softballs ship nationwide, frozen, in an insulated box.',
  },
  {
    q: "What does 'Market Price' mean?",
    a: 'Beef Ribs and Lamb Chops are priced by the week based on what we source. Call 202-734-5621 and we will quote you before anything is finalized.',
  },
  {
    q: 'Is my order confirmed when I pay the deposit?',
    a: 'Yes — once your deposit is in, that smoker space is yours. We will still call or text to confirm your pickup or delivery window for the weekend.',
  },
  {
    q: 'Can I find you anywhere besides ordering online?',
    a: 'Yes. We do popups and farmers markets around DC — check the Events page. Follow @202_bbq on Instagram for live location announcements.',
  },
];

export const PHONE = '202-734-5621';
export const PHONE_HREF = 'tel:+12027345621';
export const INSTAGRAM = 'https://www.instagram.com/202_bbq';
