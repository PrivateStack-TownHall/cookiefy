# Design System Strategy: The Artisanal Batch

## 1. Overview & Creative North Star: "The Digital Pâtisserie"
This design system moves away from the sterile, rigid grids of traditional e-commerce to embrace a philosophy we call **"The Digital Pâtisserie."** 

Our goal is to evoke the sensory experience of a premium bakery: warmth, tactile richness, and an inviting softness. We achieve this through **Organic Editorialism**—a layout strategy that prioritizes breathing room, intentional asymmetry, and "delicious" layering. By breaking the standard "box-on-box" template, we create a signature experience that feels as handcrafted as the cookies themselves. Every interaction should feel smooth, doughy, and premium.

---

## 2. Color & Surface Philosophy
We don't just use colors; we use flavors. The palette is anchored in rich chocolates and creams, accented by "frosting" tones.

### The "No-Line" Rule
To maintain a high-end editorial feel, **1px solid borders are strictly prohibited** for sectioning or containment. Boundaries must be defined through background color shifts or tonal transitions.
*   **Implementation:** Use `surface_container_low` for the main body and transition to `surface_container` for product carousels. This creates a "dipped" effect that feels more organic than a hard line.

### Surface Hierarchy & Nesting
Think of the UI as a series of physical layers—like parchment paper on a baking sheet.
*   **Lowest Tier (`surface_container_lowest`):** Reserved for high-priority floating elements or "hero" product shots.
*   **Highest Tier (`surface_container_highest`):** Used for deep-set elements like search bars or footer backgrounds to create a sense of groundedness.
*   **The "Glass & Gradient" Rule:** Main CTAs or promotional banners should utilize subtle gradients (e.g., transitioning from `primary` to `primary_container`). For floating navigation bars, use **Glassmorphism**: `surface` color at 80% opacity with a `20px` backdrop blur.

---

## 3. Typography: The Editorial Voice
Our typography pairing balances the "rounded" friendliness of the brand with the "sharp" authority of a premium boutique.

*   **Display & Headlines (`Plus Jakarta Sans`):** This is our "bold" personality. Use `display-lg` for hero statements with a tight letter-spacing (-0.02em). The rounded nature of Jakarta mirrors the shape of a cookie while maintaining a modern, tech-forward edge.
*   **Body & Titles (`Be Vietnam Pro`):** A clean, highly legible geometric sans. We use `body-lg` for product descriptions to ensure the "premium" feel is felt through readability.
*   **Hierarchy Note:** Use `tertiary` (Soft Pink) for high-impact sub-headlines to add a playful "pop" against the darker `on_surface` text.

---

## 4. Elevation & Depth: Tonal Layering
Traditional dropshadows are too "digital." We utilize **Ambient Shadows** and **Tonal Stacking** to create a soft, inviting depth.

*   **The Layering Principle:** Instead of a shadow, place a `surface_container_low` card onto a `surface` background. The subtle shift in hex code is enough to signal importance without adding visual "noise."
*   **Ambient Shadows:** For "Buy Now" buttons or featured product cards, use a diffused shadow.
    *   *Shadow Color:* `on_surface` at 6% opacity.
    *   *Blur:* `32px`.
    *   *Offset:* `Y: 8px`.
*   **The "Ghost Border" Fallback:** If accessibility requires a border (e.g., in high-contrast modes), use the `outline_variant` token at **15% opacity**. It should be felt, not seen.

---

## 5. Components: Soft & Tactile

### Buttons (The "Doughy" Interaction)
*   **Primary:** Fully rounded (`rounded-full`). Background: `primary_container`. Text: `on_primary_container`. On hover, scale the button by 1.05x to create a "squishy" physical feedback.
*   **Tertiary:** No background. Use `title-sm` typography in `primary` color with a subtle `primary_fixed` underline that expands on hover.

### Product Cards
*   **Layout:** No borders. Use `surface_container_low` for the card background. 
*   **Product Image:** Should always "break" the container. Use intentional asymmetry by positioning the cookie image slightly overlapping the top-left edge of the card.
*   **Forbidden:** No horizontal divider lines. Use `1.5rem` (Spacing `md`) of vertical whitespace to separate the product name from the price.

### Chips & Badges (New, Bestseller)
*   Use `tertiary_container` for "New" and `accent` (Soft Yellow) for "Bestseller."
*   Typography should be `label-sm` in all caps with `0.05em` letter spacing for a "seal of quality" look.

### Input Fields
*   Background: `surface_container_highest`. 
*   Shape: `rounded-md` (1.5rem).
*   Active State: No high-contrast border. Instead, shift the background to `surface_container_lowest` and add a soft ambient shadow.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical layouts for Hero sections. Place text on the left and allow product imagery to bleed off the right edge of the screen.
*   **Do** use the `xl` (3rem) corner radius for high-level containers to emphasize the "soft/warm" mood.
*   **Do** treat white space as an ingredient. Let the product breathe.

### Don't:
*   **Don't** use 100% black (#000000). Always use `on_surface` (#2E1505) to keep the "Dark Chocolate" warmth.
*   **Don't** use sharp 90-degree angles. If a corner exists, it must be at least `sm` (0.5rem) rounded.
*   **Don't** use standard "Grey" for shadows. Use a tinted version of the background color to maintain the "creamy" aesthetic.
*   **Don't** use dividers. If you feel the need for a line, use a background color shift instead.

---

## 7. Signature Brand Elements
*   **The "Crumb" Texture:** Use a very subtle, low-opacity grain overlay (2-3%) on `surface` backgrounds to mimic the texture of fine flour or cookie crumbs.
*   **Micro-animations:** All transitions (hover, page load) should use a `cubic-bezier(0.34, 1.56, 0.64, 1)` easing. This "back-bounce" effect makes the UI feel springy and fresh, like a perfectly baked cookie.