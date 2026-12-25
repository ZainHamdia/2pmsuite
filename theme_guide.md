## App Theme – 2PM Suite

## Design Philosophy
Create a clean, premium, and professional SaaS design that embodies "executive leadership coaching meets modern clarity" — trustworthy, focused, insightful, and empowering.
Deep inspiration from BetterUp: spacious layouts, rounded elements, generous whitespace, dark navy and turquoise accents for authority and impact.
Support two modes:
- **Light mode** (default) – bright, approachable, high readability for long sessions. Primary accent is dark navy (#2D3154).
- **Dark mode** (toggle) – premium, focused, logo-optimized, turquoiseuces eye strain at night. Primary accent is turquoise (#18C3B8).

## Brand Personality
- Premium Professional: High-end, polished, executive-level coaching tool
- Trustworthy: Clear, insightful, reliable, no fluff
- Empowering: Focused on growth, leadership, team success
- Modern SaaS: Intuitive, fast, clean, minimal clutter
- Approachable Luxury: Exclusive feel without intimidation

## Color Palette

### Brand Colors
- PM Blue (navy, light mode primary, CTAs, active states): #2D3154
- PM Blue Hover: #1F2240
- PM Blue Muted: #E0E3F0
- PM Teal (turquoise, dark mode primary, gradients): #18C3B8
- PM Teal Hover: #14A89F
- PM Teal Muted: #CCFBF1

### Functional Colors (both modes)
- Success Green: #10B981
- Warning Orange: #F59E0B
- Error Red: #EF4444
- Info Blue: #3B82F6 (use sparingly)

### Light Mode (Default)
- Main Background: #F8FAFC (light gray-white)
- Surface / Cards: #FFFFFF
- Surface Hover / Selected: #F1F5F9
- Text Primary: #0F172A (dark slate)
- Text Secondary: #475569
- Text Muted: #94A3B8
- Borders / Dividers: #E2E8F0
- Primary Accent: #2D3154 (dark navy)

### Dark Mode
- Main Background: #0A0E14 (deep navy-black)
- Surface / Cards: #12161F
- Surface Hover / Selected: #1A1F2A
- Text Primary: #F1F5F9 (near-white)
- Text Secondary: #CBD5E1
- Text Muted: #94A3B8
- Borders / Dividers: #2D3748
- Primary Accent: #18C3B8 (turquoise)

### Gradients (both modes)
- Primary Button: linear-gradient(135deg, #2D3154 0%, #18C3B8 100%)
- Progress Bar: linear-gradient(to right, #18C3B8, #14A89F)

### Glass Morphism (light version)
- Glass Cards: rgba(255, 255, 255, 0.85) + backdrop-filter: blur(12px)

### Glass Morphism (dark version)
- Glass Cards: rgba(18, 22, 31, 0.85) + backdrop-filter: blur(16px)

## Typography

### Primary Font Stack (both modes)
- All Platforms: Inter, system-ui, -apple-system, sans-serif

### Font Hierarchy
- H1 (Main Headers): 32px–40px, Bold, Text Primary
- H2 (Sub-headers): 24px–28px, Bold, Text Primary
- H3 (Section titles): 20px, SemiBold, Text Primary
- Body Text: 16px, Regular/Medium, Text Primary
- Caption/Secondary: 14px, Regular, Text Secondary
- Button Text: 16px–18px, Bold, #FFFFFF on turquoise buttons

### Text Effects
- Subtle Shadow (headers, light mode): text-shadow: 0 1px 2px rgba(0,0,0,0.05)
- Glow on Focus (inputs, both modes): box-shadow: 0 0 0 3px rgba(24,195,184,0.2)

## UI Components

### Buttons
- Primary Button:
  - Background: #2D3154 (both modes)
  - Text: #FFFFFF, Bold
  - Shadow: 0 4px 12px rgba(24,195,184,0.25)
  - Hover: #18C3B8 + translateY(-1px)
  - Border radius: 12px–16px
  - Padding: 16px 32px

- Secondary Button:
  - Light mode: Transparent + 1px #E2E8F0 border + #0F172A text
  - Dark mode: Transparent + 1px #2D3748 border + #F1F5F9 text
  - Hover: light turquoise border #2D3154/30

### Cards
- Background: Surface color (#FFFFFF light / #12161F dark)
- Border Radius: 16px–24px
- Shadow: 0 10px 30px rgba(0,0,0,0.08) light / rgba(0,0,0,0.35) dark
- Hover: translateY(-2px) + enhanced shadow + soft turquoise border glow rgba(24,195,184,0.15)
- Selected: light turquoise tint #2D3154/05 (light) / #2D3154/15 (dark)

### Forms / Inputs
- Background: #FFFFFF (light) / #1A1F2A (dark)
- Border: 1px #E2E8F0 (light) / #2D3748 (dark)
- Border radius: 12px
- Text: Text Primary
- Focus: Border #2D3154 + glow shadow rgba(24,195,184,0.2)
- Placeholder: #94A3B8 (light) / #6B7280 (dark)

### Navigation (Left Sidebar)
- Background: #FFFFFF (light) / #0A0E14 (dark)
- Active Item: light turquoise background #2D3154/10 + turquoise left border 4px (both modes)
- Hover: #F1F5F9 (light) / #1A1F2A (dark)
- Icons: #475569 (inactive light) / #CBD5E1 (inactive dark) → #2D3154 active
- Width: 260–300px desktop, collapses to hamburger on mobile

## Visual Effects & Interactions

### Glow / Accent Effects
- Red Accents Hover: box-shadow 0 0 12px rgba(24,195,184,0.2)
- Progress Bars: Red gradient #2D3154 → #18C3B8 (both modes)

### Animations
- Hover: translateY(-2px) + shadow increase, 200ms ease
- Active: scale(0.98) for buttons
- Transitions: 200–300ms ease-in-out

## Layout & Spacing

### Premium Spacing Scale
- Component Margins: 32px–48px
- Card Padding: 24px–32px
- Button Padding: 16px vertical, 32px horizontal
- Section Spacing: 40px–64px

### Grid System
- Mobile: 24px margins, 16px gutters
- Tablet: 32px margins, 24px gutters
- Desktop: 48px margins, 32px gutters

## Imagery & Icons Style

### Icons
- Style: Lucide or Heroicons (stroke 2px)
- Active: #2D3154
- Inactive: #475569 (light) / #CBD5E1 (dark)

### Illustrations (if used)
- Style: Modern flat/minimal line art, soft colors (turquoise accents, grays, blues)
- Purpose: Onboarding, empty states, module headers

## User Experience Principles

### Premium Accessibility
- Color Contrast: WCAG AA+ in both modes
- Font Size: Min 16px body, large tap targets (48px+)
- Focus States: Clear turquoise outline + glow
- Keyboard Navigation: Full support

### Responsive Design
- Mobile First: Optimized for phones/tablets
- Touch-Friendly: Large buttons, swipeable carousels
- Desktop: Full sidebar + spacious content

### Mode Toggle
- Preference saved in localStorage or user profile
- Smooth transition (300ms fade) when switching modes

### Loading & States
- Skeleton Loaders: Light gray (light mode) / dark gray (dark mode) with shimmer
- Progress Indicators: Red gradient bars/rings
- Empty States: Soft illustration + encouraging text + turquoise CTA