# Design System Strategy: The Artisanal Digital Kitchen

## 1. Overview & Creative North Star
**Creative North Star: "The Sensory Confectioner"**

This design system moves away from the clinical, rigid structures of traditional e-commerce to embrace a philosophy of "Soft Editorialism." We are not just building a shop; we are creating a digital tactile experience that mimics the warmth of a high-end artisanal bakery.

The system breaks the "template" look through **Intentional Asymmetry** and **Tonal Depth**. Instead of standard grids, we utilize overlapping elements—such as a cookie image breaking the bounds of its container—to create a sense of organic movement. By pairing ultra-large `display-lg` typography with generous white space and soft, rounded corners, we achieve a balance between "playful/cozy" and "premium/bespoke."

---

## 2. Colors: The Tonal Palette
The color strategy is designed to be "edible." We use a palette of warm browns and creams to evoke the scent of baking, punctuated by soft accent pops.

### The "No-Line" Rule
**Strict Directive:** 1px solid borders are prohibited for sectioning. Boundaries must be defined solely through background color shifts or tonal transitions.
- Use `surface-container-low` (#fff1eb) to define a secondary content area against the main `surface` (#fff8f6).
- For product grids, allow the images and typography to breathe without the "prison" of a border.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the following hierarchy to define importance:
- **Level 1 (Base):** `surface` (#fff8f6) – The canvas.
- **Level 2 (Sectioning):** `surface-container-low` (#fff1eb) – For background shifts.
- **Level 3 (Interactive):** `surface-container-highest` (#ffdbc9) – For cards or call-outs that need to "pop."

### The "Glass & Gradient" Rule
To add "soul" to the UI, use subtle gradients for Hero sections and primary CTAs. 
- **Signature Gradient:** Transition from `primary` (#6f4627) to `primary-container` (#8b5e3c) at a 135-degree angle.
- **Glassmorphism:** Use `surface_variant` (#ffdbc9) at 60% opacity with a `24px` backdrop-blur for floating navigation bars or "Quick Add" modals to keep the interface feeling light and airy.

---

## 3. Typography: The Editorial Voice
Our typography pairing is designed to feel approachable yet authoritative.

*   **Display & Headlines (`Plus Jakarta Sans`):** The "Brand Voice." These should be set with tighter letter-spacing (-0.02em) to feel cohesive and punchy. Use `display-lg` for hero statements to create an editorial, magazine-like impact.
*   **Body & Titles (`Be Vietnam Pro`):** The "Functional Voice." This font offers high legibility for product descriptions and ingredients. 
*   **The Contrast Principle:** Always pair a `headline-lg` with a significantly smaller `body-md` to create a clear visual hierarchy that guides the eye naturally through the "delicious" storytelling.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are often too "dirty" for a food-focused brand. We use **Tonal Layering**.

*   **The Layering Principle:** Instead of a shadow, place a `surface-container-lowest` (#ffffff) card on a `surface-container` (#ffeae0) background. This creates a "soft lift" that feels premium and clean.
*   **Ambient Shadows:** When a floating state is required (e.g., a "Cart" drawer), use a shadow with a 40px blur and 6% opacity. The shadow color must be a tint of our dark chocolate: `on-surface` (#2e1505), never pure black.
*   **The Ghost Border:** If accessibility requires a stroke, use `outline-variant` (#d5c3b8) at 15% opacity. It should be felt, not seen.

---

## 5. Components: Soft & Purposeful

### Buttons
*   **Primary:** Rounded-full (pill-shaped), using the Signature Gradient (Primary to Primary-Container). White text (`on-primary`).
*   **Secondary:** `secondary-container` (#efe0cd) background with `on-secondary-container` (#6d6354) text. No border.
*   **Interaction:** On hover, buttons should scale slightly (1.02x) and the shadow should subtly deepen to mimic being "pressed" into soft dough.

### Cards & Lists
*   **The "No-Divider" Rule:** Never use horizontal lines to separate list items. Use 24px–32px of vertical padding or a subtle background shift (`surface-container-low`).
*   **Product Cards:** Use `rounded-xl` (3rem) for the top corners and a softer `rounded-md` (1.5rem) for the bottom to create a unique "bag-like" silhouette.

### Input Fields
*   **Style:** Background-filled using `surface-container-highest` (#ffdbc9) with a 0% opacity border that transitions to a 100% `primary` border only on focus. This keeps the form looking "clean" until the user needs it.

### Specialized Components
*   **The "Flavor Chip":** Use `tertiary-fixed` (#ffdf9b) for dietary tags (e.g., "Gluten Free"). These should have a "squircular" shape to feel friendly.
*   **Ingredient Glass-Modals:** Use high backdrop-blur cards to overlay nutritional info over product photography without obscuring the artisanal textures.

---

## 6. Brand Imagery: The Artisanal Standard
Imagery is 50% of this design system's success. 
*   **Macro Focus:** All hero imagery must include high-resolution macro shots showing texture (crumbs, melting chocolate, steam).
*   **Warm Lighting:** Use "Golden Hour" lighting—soft, directional light that creates long, gentle shadows. Avoid flat, studio "white-box" photography.
*   **Organic Composition:** Products should not be perfectly centered. Use the "Rule of Thirds" and allow crumbs or ingredients to scatter naturally across the `surface` backgrounds.

---

## 7. Do's and Don'ts

### Do
*   **DO** use `rounded-xl` (3rem) for large containers to emphasize the "soft" brand personality.
*   **DO** use micro-interactions for adding items to the cart—think "spring" physics (elastic easing) rather than linear transitions.
*   **DO** leave more white space than you think you need. "Premium" equals "Room to Breathe."

### Don't
*   **DON'T** use 100% black (#000000) anywhere. Use `on-background` (#2e1505) for the darkest elements.
*   **DON'T** use sharp corners. Every corner must have at least a `sm` (0.5rem) radius to maintain the "cozy" vibe.
*   **DON'T** use "Standard" easing. Use `cubic-bezier(0.34, 1.56, 0.64, 1)` for a playful, bouncy feel that matches the rounded UI.