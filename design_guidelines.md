# SaveStreak Design Guidelines

## Design Approach
**Hybrid System**: Financial dashboard foundation (Mint-inspired) enhanced with playful gamification elements (Duolingo-style). Balance professional financial management with engaging game mechanics.

**Key References:**
- Mint: Clean data visualization, card-based layouts, clear financial metrics
- Duolingo: Achievement badges, streak tracking, progress bars, celebratory micro-interactions
- Robinhood: Modern fintech aesthetics, streamlined transactions

## Core Design Elements

### Typography
**Font Stack:** 'Poppins' for headings, 'Inter' for body text (via Google Fonts CDN)

- **Headings:** Poppins Bold (text-2xl to text-4xl)
- **Subheadings:** Poppins SemiBold (text-lg to text-xl)
- **Body Text:** Inter Regular (text-base)
- **Data/Numbers:** Inter Medium (text-lg, tabular-nums for alignment)
- **Badges/Labels:** Poppins Medium (text-sm, uppercase tracking-wide)

### Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16 (e.g., p-4, gap-6, mb-8)

- **Container:** max-w-7xl mx-auto px-4
- **Card Padding:** p-6 on desktop, p-4 on mobile
- **Section Spacing:** mb-8 between major sections
- **Grid Gaps:** gap-4 for tight grids, gap-6 for spacious layouts

### Component Library

**Dashboard Layout:**
- Sidebar navigation (fixed, w-64 on desktop, hidden on mobile with hamburger toggle)
- Main content area (ml-64 on desktop, full-width mobile)
- Top bar with user profile, notifications, current streak counter

**Cards:**
- Rounded corners (rounded-xl)
- Subtle shadow (shadow-md, hover:shadow-lg transition)
- White background with border (border border-gray-200)
- Card header with icon + title + action button pattern

**Transaction List:**
- List items with left border accent (border-l-4) color-coded by category
- Row layout: Category icon | Description + Note | Amount | Date
- Alternating subtle background (bg-gray-50/bg-white pattern)
- Filter chips above list (pill-shaped, bg-gray-100)

**Data Visualization:**
- Progress bars: Full-width with rounded-full, gradient fills using brand colors
- Donut charts for expense categories (using Chart.js via CDN)
- Line graphs for spending trends over time
- Percentage indicators with color coding (green for under budget, red for over)

**Gamification Elements:**
- Achievement badges: Circular icons (w-16 h-16) with gold gradient border when earned, grayscale when locked
- Streak counter: Large number display with fire emoji 🔥, animated pulse on increment
- Leaderboard: Ranked list with position medal icons (🥇🥈🥉), user avatar, username, score
- Progress rings: Circular progress indicators around piggy bank balance

**Forms:**
- Transaction entry: Multi-step form with amount → category → mandatory note
- Input fields: Rounded (rounded-lg), border-2, focus:ring-2 focus:border-[#3498DB]
- Category selector: Grid of icon buttons (3 columns mobile, 4-5 desktop)
- Submit button: Full-width on mobile, auto-width on desktop

**Navigation:**
- Bottom tab bar on mobile (fixed bottom) with 4 main sections: Dashboard, Transactions, Piggy Bank, Leaderboard
- Sidebar on desktop with same sections plus Settings
- Icons from Heroicons (outline style for inactive, solid for active states)

**Buttons:**
- Primary CTA: bg-[#2ECC71] text-white, px-6 py-3, rounded-lg, font-medium
- Secondary: bg-[#3498DB] text-white
- Tertiary: border-2 border-gray-300 text-gray-700
- Icon buttons: p-2, hover:bg-gray-100 rounded-lg transition

**Modals/Overlays:**
- Centered modal (max-w-md) with backdrop blur
- AI insights panel: Slide-in from right on desktop, bottom sheet on mobile
- Reward celebration: Full-screen overlay with confetti animation (use canvas-confetti via CDN)

### Animations
**Minimal, Purposeful Motion:**
- Card hover lift: transform translate-y-[-2px] transition-transform
- Transaction add: Slide-in from top with fade (200ms duration)
- Achievement unlock: Scale pulse + gold shimmer effect (500ms)
- Piggy bank deposit: Coin drop animation into piggy icon
- NO scroll-triggered animations, NO page transitions

### Responsive Behavior
**Breakpoints:**
- Mobile-first: Base styles for mobile (< 768px)
- Tablet: md: (768px+) - 2 column grids where appropriate
- Desktop: lg: (1024px+) - Sidebar navigation, 3-4 column grids

**Mobile Optimizations:**
- Stack all cards vertically
- Bottom navigation replaces sidebar
- Swipe gestures for transaction deletion
- Collapsed AI insights (tap to expand)

## Color Usage Guidelines
**Provided Palette (strict adherence):**
- **Success Green (#2ECC71):** Primary CTA buttons, positive trends, savings achievements, progress bars for goals met
- **Trust Blue (#3498DB):** Secondary actions, informational highlights, AI insights panel, links
- **Reward Gold (#F39C12):** Achievement badges, streak counter, top leaderboard positions, premium features
- **Clean White (#F8F9FA):** Page background, card backgrounds
- **Professional Dark (#2C3E50):** Primary text, headings, data labels
- **Warning Red (#E74C3C):** Over-budget alerts, spending warnings, delete actions

**Application:**
- Dashboard background: #F8F9FA
- Card backgrounds: White with subtle gray borders
- Category color coding: Use tints of brand colors (green for savings, blue for bills, gold for rewards, red for impulse spending)

## Images
**No hero images** - This is a dashboard application focused on data and functionality. Visual interest comes from data visualization, iconography, and gamification graphics rather than photography.

**Icon Usage:** Heroicons throughout for consistency - payment cards, category symbols, achievement icons, navigation items.