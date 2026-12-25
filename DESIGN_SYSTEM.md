# Jooya AI — Design System

## 1. Overview

Jooya AI is a bilingual AI-powered recruitment platform.

The design system defines the visual language, reusable UI components, layout conventions, and interaction patterns used throughout the application.

The goal is to maintain a consistent, accessible, responsive, and reusable interface across all pages.

### Core Principles

- Consistency across the entire application.
- Reuse existing UI components whenever possible.
- Support Persian (RTL) and English (LTR).
- Support light and dark themes.
- Prefer semantic design tokens over hardcoded values.
- Keep UI components reusable and focused.
- Avoid introducing unnecessary visual variations.

---

## 2. Technology and UI Foundation

The active UI foundation verified in `package.json` and component source is:

- React
- Next.js
- TypeScript
- Tailwind CSS
- Base UI
- shadcn/ui styling conventions
- class-variance-authority (CVA)
- Lucide React icons

React Query is installed and its provider is mounted, but no React Query data
hooks were found in `src/`; it is not currently the application's data-fetching
pattern. Redux Toolkit is not installed. See `ARCHITECTURE.md` for the broader
installed-versus-active technology inventory.

Important:

- Inspect existing components before introducing new ones.
- Do not assume that a component or dependency exists.
- Follow the implementation already present in the codebase.
- Do not replace Base UI primitives with another component library without approval.

---

## 3. Color System

All primary UI colors must use the existing CSS variables defined in:

`src/app/globals.css`

Do not introduce arbitrary color values when an existing semantic token is available.
The light-theme values below match `:root` in that file; `.dark` overrides the
semantic tokens for dark theme. The stylesheet is the source of truth.

### Light Theme

| Token              | Current Value               |
| ------------------ | --------------------------- |
| Background         | `oklch(0.985 0.006 285)`    |
| Foreground         | `oklch(0.22 0.04 285)`      |
| Card               | `oklch(1 0 0)`              |
| Card Foreground    | `oklch(0.2 0.04 285)`       |
| Primary            | `oklch(0.54 0.22 282)`      |
| Primary Foreground | `oklch(0.99 0.005 285)`     |
| Secondary          | `oklch(0.96 0.02 280)`      |
| Muted              | `oklch(0.965 0.012 282)`    |
| Muted Foreground   | `oklch(0.5 0.04 282)`       |
| Accent             | `oklch(0.95 0.035 280)`     |
| Border             | `oklch(0.92 0.02 282)`      |
| Input              | `oklch(0.91 0.02 282)`      |
| Ring               | `oklch(0.62 0.17 282)`      |
| Destructive        | `oklch(0.577 0.245 27.325)` |

### Dark Theme

The `.dark` class defines a separate set of semantic color tokens. Exact dark
theme values are not tabulated here; read `.dark` in `src/app/globals.css` for
the current values.

Always use semantic Tailwind classes such as:

- `bg-background`
- `text-foreground`
- `bg-card`
- `text-card-foreground`
- `bg-primary`
- `text-primary-foreground`
- `bg-secondary`
- `text-muted-foreground`
- `border-border`
- `border-input`
- `ring-ring`
- `text-destructive`

Do not hardcode light-theme colors into components.

### Brand Gradient

Jooya uses a blue-to-violet brand gradient.

Existing CSS variables:

- `--brand-from`
- `--brand-to`

Existing utility classes:

- `bg-brand-gradient`
- `text-brand-gradient`
- `bg-brand-soft`

Reuse these utilities when a brand gradient is appropriate.

Do not create additional gradient definitions without a clear reason.

---

## 4. Typography

### Font Families

Persian:

- Vazirmatn

English:

- Geist Sans

Monospace:

- Geist Mono

Vazirmatn imports and locale-specific font rules are defined in
`src/app/globals.css`. Geist Sans and Geist Mono are imported in
`src/app/[locale]/layout.tsx`.

### Typography Rules

- Use the existing font configuration.
- Use semantic heading hierarchy.
- Keep body text readable.
- Use `text-muted-foreground` for secondary information.
- Avoid introducing additional font families.
- Maintain consistent typography across similar components.

### Existing Typography Patterns

Examples found in the codebase:

- Page titles: `text-2xl font-bold sm:text-3xl`
- Card titles: `text-base font-medium`
- Body text: `text-sm`
- Supporting descriptions: `text-sm leading-7 text-muted-foreground`
- Small labels: `text-xs`

These are existing patterns, not mandatory values for every component.

---

## 5. Spacing and Layout

Use Tailwind spacing utilities and follow existing component conventions.

Examples of existing patterns:

- `gap-2`
- `gap-3`
- `gap-4`
- `p-4`
- `p-5`
- `p-6`
- `sm:p-6`
- `lg:p-8`

### Layout Rules

- Prefer Flexbox and Grid for layouts.
- Use responsive spacing utilities.
- Avoid unnecessary fixed widths.
- Use `min-w-0` where needed to prevent overflow.
- Use `w-full` for fluid layouts.
- Prefer logical CSS properties for RTL compatibility.

### Public Page Container

The global container width is configured in:

`src/app/globals.css`

Current maximum width:

`72rem`

### Dashboard Content

The dashboard currently uses:

`max-w-5xl`

with responsive padding:

- Mobile: `p-4`
- Small screens: `sm:p-6`
- Large screens: `lg:p-8`

Preserve these existing layout conventions unless a feature requires a justified change.

---

## 6. Border Radius and Surfaces

The global radius variable is:

`--radius: 0.875rem`

Use existing radius utilities and component conventions.

Existing patterns include:

- `rounded-lg`
- `rounded-xl`
- `rounded-2xl`
- `rounded-full`

### Surface Component

Location:

`src/components/shared/Surface.tsx`

The existing `Surface` component provides:

- Rounded corners
- Border
- Card background
- Internal padding
- Subtle shadow
- Hover shadow transition

Reuse `Surface` for suitable content containers before creating another generic surface component.

### Card Component

Location:

`src/components/ui/card.tsx`

Available exports:

- Card
- CardHeader
- CardFooter
- CardTitle
- CardAction
- CardDescription
- CardContent

Use these components for structured card layouts.

---

## 7. Existing Reusable UI Components

Location:

`src/components/ui/`

### Button

File: `button.tsx`

Available variants:

- default
- outline
- secondary
- ghost
- destructive
- link

Available sizes:

- default
- xs
- sm
- lg
- icon
- icon-xs
- icon-sm
- icon-lg

Also supports:

- `isLoading`

Reuse the existing Button component instead of creating custom button implementations.

### Input

File: `input.tsx`

Provides a reusable styled input with:

- Consistent border
- Focus states
- Disabled states
- Invalid states
- Theme-aware styling

### Textarea

File: `textarea.tsx`

Provides a reusable multiline input with existing focus and disabled states.

### Badge

File: `badge.tsx`

Available variants:

- default
- secondary
- destructive
- outline
- ghost
- link

### Dialog

File: `dialog.tsx`

Available exports include:

- Dialog
- DialogTrigger
- DialogContent
- DialogHeader
- DialogFooter
- DialogTitle
- DialogDescription
- DialogClose

### Sheet

File: `sheet.tsx`

Provides a drawer-style interface based on the existing Base UI dialog primitive.

Supports:

- top
- right
- bottom
- left

### Dropdown Menu

File: `dropdown-menu.tsx`

Provides reusable dropdown menu primitives and item variants.

### Additional Components

Also available:

- Avatar
- Label

Always inspect the component source before assuming available props or variants.

---

## 8. Shared Components

Location:

`src/components/shared/`

Important existing components:

### Brand

`Brand.tsx`

Shared brand identity component.

### Surface

`Surface.tsx`

Reusable surface container.

### PageTitle

`Surface.tsx`

Shared page title with optional subtitle and action.

### IconTile

`Surface.tsx`

Reusable icon container with primary-tinted background.

### ProgressRing

`Surface.tsx`

Circular progress visualization.

### RelativeDate

`RelativeDate.tsx`

Relative date display.

### Mascot

`Mascot.tsx`

Shared brand mascot.

Prefer reusing these components when their responsibilities match the required UI.

---

## 9. Application Layout Patterns

### Public Pages

Existing shared layout components:

- `src/components/layout/Header.tsx`
- `src/components/layout/Footer.tsx`
- `src/components/layout/SiteChrome.tsx`
- `src/components/layout/LangSwitch.tsx`
- `src/components/layout/ThemeToggle.tsx`

Use existing shared layout components rather than recreating navigation or theme controls.

### Dashboard Pages

Main dashboard components:

- `src/components/dashboard/DashboardShell.tsx`
- `src/components/dashboard/PageLoading.tsx`
- `src/components/dashboard/AgentSectionNavigation.tsx`
- `src/components/dashboard/ApplicationCoachCard.tsx`
- `src/components/dashboard/EmployerAgentsWorkspace.tsx`
- `src/components/dashboard/AgentsGrid.tsx`

The dashboard has separate areas for:

- Job seekers
- Employers

Maintain the existing dashboard navigation and layout patterns.

These are notable reusable components, not an exhaustive inventory; see
`ARCHITECTURE.md` for current component filenames.

### Authentication Pages

Existing components:

- `src/components/auth/AuthShell.tsx`
- `src/components/auth/LoginForm.tsx`
- `src/components/auth/SignupForm.tsx`

Reuse the authentication shell and existing form conventions.

---

## 10. Responsive Design

The application uses Tailwind responsive utilities.

Existing examples include:

- `sm:`
- `md:`
- `lg:`

Rules:

- Design mobile-first.
- Prevent horizontal overflow.
- Ensure forms remain usable on small screens.
- Make dashboard navigation responsive.
- Use appropriate stacking behavior on smaller screens.
- Preserve readable typography and touch-friendly controls.
- Do not introduce new breakpoints without checking existing conventions.

---

## 11. Internationalization and RTL/LTR

Jooya supports:

- Persian (`fa`)
- English (`en`)

Locale configuration:

`src/i18n/routing.ts`

Default locale:

`fa`

Locale prefix:

`always`

### Important Rules

- Always support both RTL and LTR.
- Do not hardcode user-facing text.
- Use the existing `next-intl` setup.
- Use logical CSS properties where possible.
- Avoid unnecessary `left` and `right` assumptions.
- Test layouts in both directions.
- Keep icons and directional elements appropriate for the active locale.

Examples of logical positioning:

- `ms-*`
- `me-*`
- `ps-*`
- `pe-*`
- `start-*`
- `end-*`

Do not assume that a layout working in English will automatically work in Persian.

---

## 12. Motion and Interactions

Existing motion utilities are defined in:

`src/app/globals.css`

Available utilities include:

- `animate-float`
- `animate-float-slow`
- `fade-up`
- `hover-lift`
- `scroll-reveal`

Rules:

- Use animation purposefully.
- Avoid excessive motion.
- Respect `prefers-reduced-motion`.
- Keep hover and focus states consistent.
- Do not add animation dependencies without approval.

---

## 13. Accessibility

Every new UI component should consider:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Appropriate labels
- Accessible button names
- Sufficient color contrast
- Correct ARIA attributes when necessary
- Reduced-motion preferences

Do not use clickable `div` elements when a semantic button or link is appropriate.

---

## 14. UI Development Rules for AI Agents

Before implementing any UI:

1. Read this document.
2. Inspect existing components.
3. Identify reusable components.
4. Check similar pages for existing patterns.
5. Reuse existing tokens and styles.
6. Avoid creating duplicate components.
7. Support Persian and English layouts.
8. Check light and dark themes.
9. Check responsive behavior.
10. Verify loading, empty, error, and success states.

### Forbidden Without Approval

- Replacing the existing design system.
- Introducing another UI component library.
- Changing global color tokens.
- Changing global typography.
- Creating duplicate shared components.
- Adding new dependencies.
- Rewriting existing shared layouts.

If an existing component cannot satisfy a requirement, explain the limitation and propose the smallest appropriate extension.

---

## 15. Source of Truth

When making UI decisions, use the following priority:

1. Existing implementation in the codebase.
2. Existing reusable UI components.
3. This DESIGN_SYSTEM.md documentation.
4. Existing page patterns.
5. New implementation only when necessary.

If documentation conflicts with actual code, inspect the implementation and report the inconsistency instead of silently changing either one.

The goal is to extend Jooya AI's existing visual language, not create a different one.

### Verification Scope

Token values, documented shared component exports, and layout widths in this
guide were checked against the current source. Per-route visual consistency,
contrast, and accessibility behavior have not been exhaustively audited; layout
examples are conventions, not guarantees that every page follows them.
