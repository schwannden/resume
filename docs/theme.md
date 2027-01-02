# Theme System Guidelines

> Complete guide for implementing and maintaining the dark/light theme system in the Schwannden Kuo resume website.

## Overview

This project implements a comprehensive accessibility theme system using `next-themes` with custom CSS properties, supporting light/dark/system modes and font size adjustment. All theme switching is handled client-side with localStorage persistence.

## Architecture

### Theme Provider Setup

```typescript
// src/components/providers/theme-provider.tsx
import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children, ...props }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
```

### Root Layout Integration

```typescript
// src/app/layout.tsx - CRITICAL: suppressHydrationWarning required
<html lang="en" suppressHydrationWarning>
  <body>
    <ThemeProvider>
      {children}
    </ThemeProvider>
  </body>
</html>
```

## CSS Custom Properties

### Theme Variables (src/app/globals.css)

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --warning: 41 96% 36%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;
  --primary: 217.2 91.2% 59.8%;
  --warning: 45 93% 56%;
  --muted-foreground: 215 20.2% 65.1%;
  --accent: 217.2 32.6% 17.5%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
}
```

## Theme-Aware Class Usage

### ✅ CORRECT - Use semantic CSS custom properties:

```typescript
// Backgrounds
className = "bg-background" // Main page background
className = "bg-card" // Card/section backgrounds
className = "bg-popover" // Dropdown/popup backgrounds

// Text Colors
className = "text-foreground" // Primary text (page titles)
className = "text-card-foreground" // Text within cards
className = "text-muted-foreground" // Secondary/muted text
className = "text-popover-foreground" // Text in dropdowns
className = "text-warning" // Amber accent (award icon)

// Borders & Interactive
className = "border-border" // General borders
className = "border-input" // Form input borders
className = "hover:bg-accent" // Hover states
```

### ❌ WRONG - Never use hardcoded colors:

```typescript
// These break dark theme:
className = "bg-white" // Always white
className = "bg-slate-50" // Fixed gray
className = "text-gray-900" // Hardcoded gray
className = "border-gray-300" // Fixed border color
className = "hover:bg-gray-50" // Fixed hover
```

## Implementation Checklist

### For New Pages/Components:

1. **Main Backgrounds**: Use `bg-background` instead of gradients or fixed colors
2. **Card Backgrounds**: Use `bg-card` for content containers
3. **Primary Headings**: Use `text-foreground` for main page titles
4. **Card Content**: Use `text-card-foreground` for headings within cards
5. **Secondary Text**: Use `text-muted-foreground` for descriptions/metadata
6. **Interactive Elements**: Use `border-input` and `hover:bg-accent`

### Theme Usage Hook:

```typescript
import { useTheme } from "next-themes"

function MyComponent() {
  const { theme, setTheme } = useTheme()

  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      Toggle Theme
    </button>
  )
}
```

## Font Size System

### CSS Implementation:

```css
.font-size-large {
  --text-base: 1.25rem; /* 1rem * 1.25 */
  --text-lg: 1.40625rem; /* 1.125rem * 1.25 */
}

.font-size-large .text-base {
  font-size: var(--text-base);
}
.font-size-large p {
  font-size: var(--text-base);
}
```

### Usage Hook:

```typescript
import { useFontSize } from "@/hooks/use-font-size"

function MyComponent() {
  const { fontSize, setFontSize } = useFontSize()
  // fontSize: "normal" | "large" | "extra-large"
  // setFontSize automatically applies classes and persists to localStorage
}
```

## Accessibility UI Component

### Dropdown Pattern:

```typescript
// src/components/ui/accessibility-config.tsx
// Uses clean dropdown instead of slide-out panel
// Features theme toggle (Light/Dark/System) and font size controls
// Includes click-outside-to-close and proper ARIA labels
```

## Common Pitfalls

### 🚨 Critical Issues to Avoid:

1. **Missing suppressHydrationWarning**: Causes hydration mismatches
2. **Server-side localStorage**: Always check `typeof window !== "undefined"`
3. **Hardcoded colors**: Breaks theme switching completely
4. **Missing theme provider**: Components won't receive theme context
5. **Gradients**: Replace `bg-gradient-*` with solid `bg-background`

### 🔧 Migration Pattern:

```typescript
// OLD (hardcoded)
<div className="bg-white text-gray-900 border-gray-300">

// NEW (theme-aware)
<div className="bg-card text-card-foreground border-input">
```

## Testing Guidelines

1. **Theme Toggle**: Test light/dark/system modes work instantly
2. **Font Size**: Verify all 3 levels affect site-wide text
3. **Persistence**: Refresh page to confirm settings persist
4. **Build**: Ensure `npm run build` succeeds with no errors
5. **Pages**: Check all pages (main, speaking, contributions) support themes

## Best Practices

- Always use semantic color names over descriptive ones
- Test theme switching during development
- Maintain visual hierarchy in both light and dark modes
- Keep dropdown/popup backgrounds solid (avoid transparency)
- Use consistent hover states across all interactive elements
- Prioritize accessibility over visual complexity

## Accent colour decisions

The 2027-01-01 UI audit follow-up (`auto-008`) reviewed the remaining hard-coded accent classes against this guide. Only accents that map to the semantic palette were migrated; purely decorative accents that render the same in both themes stay raw palette classes so the visual design does not change. Contrast ratios are computed against the white light card (`#ffffff`) and the dark background (`#020817`).

| Class and usage                                                                                                         | Decision                                                             | Rationale                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bg-blue-600 text-white hover:bg-blue-700` CTA links (home, speaking, contributions, 404)                               | Migrated to `bg-primary text-primary-foreground hover:bg-primary/95` | Matches the Button default variant. Text contrast is 5.17:1 in light and 5.44:1 in dark; the hover tint stays at 4.53:1 light and 5.00:1 dark (`hover:bg-primary/90` would drop light-theme hover contrast to 4.15:1).                                                                                                                                                                              |
| `bg-gray-900 text-white hover:bg-gray-800` full-mode GitHub button                                                      | Migrated to `bg-foreground text-background hover:bg-foreground/90`   | Keeps the dark button in light mode and inverts it to a light button on the dark background. The button surface was 1.13:1 against the dark background; the semantic pair gives 20.01:1 light and 19.12:1 dark text contrast (16.14:1 and 15.38:1 on hover).                                                                                                                                        |
| `text-yellow-600` award icon (speaking)                                                                                 | Migrated to `text-warning` with the new `--warning` token            | No existing semantic token carried the amber accent. The token keeps the amber hue in both palettes and raises icon contrast from 2.94:1 to 3.60:1 on light cards and from 6.81:1 to 12.18:1 on the dark background.                                                                                                                                                                                |
| `border-*-500` accent bars (experience, talks, projects, education, volunteer) and the `bg-blue-500` publication bullet | Kept as raw decorative palette classes                               | These 4px bars and dots are decorative and carry no information; every item is labelled by its heading and text. They render identically in both themes. The semantic `destructive` token becomes a dark red in dark mode (about 1.8:1 on the dark background), no semantic tokens exist for the other hues, and collapsing them to one token would remove the colour coding and change the design. |
| Badge pastel colours (`bg-*-100 text-*-800`)                                                                            | Unchanged in this pass                                               | Light pills with dark text stay readable in both themes; a badge token pass is separate work.                                                                                                                                                                                                                                                                                                       |
