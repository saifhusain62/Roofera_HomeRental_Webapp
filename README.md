# Roofera — property dashboard (frontend)

React 18 + Vite, Framer Motion for animation, Lenis for smooth scrolling, lucide-react icons.

```bash
npm install
npm run dev      # http://localhost:5173 → opens /overview
npm run build    # production build in dist/
```

## Structure

```
src/
  App.jsx                    routes + page transitions
  components/
    Header.jsx               sticky nav with animated "roof" indicator
    SmoothScroll.jsx         Lenis setup (respects reduced motion)
    buildings/               isometric SVG buildings (Cedar Court, Harbor Lofts, Maple Row, The Alder)
    ui/motion.jsx            Reveal, CountUp and Bar helpers
  sections/                  Overview blocks: Hero, UnitCard, NeedsToday, RentChart, RentFlow, LeasesEnding, Repairs, EmptyHomes
  lib/data.js                all demo numbers in one place
  styles/index.css           design tokens + all styles
```

The Overview page is complete. The other nav items (Portfolio, Leasing, Residents, Money, Repairs, Documents, Reports) route to a placeholder page for now.

All building art is drawn in SVG (`src/components/buildings`). Each building exports its floor anchor points, which the hero uses to draw the connector lines to the unit card.
