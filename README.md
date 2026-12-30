# CardCraft — Digital Business Card Maker

A modern, zero-dependency **Digital Business Card Maker** built with vanilla **HTML**, **CSS**, and **JavaScript**. Create, customize, preview, flip, print, and export professional digital business cards completely offline—no backend or build tools required.

## Features

- **Live Preview** — Instant updates as you edit your name, job title, company, bio/tagline, contact details, and social links.
- **Profile Photo / Logo Upload** — Upload a PNG, JPG, or WebP image (up to 4 MB) with automatic initials avatar fallback and one-click removal.
- **4 Card Templates** — Switch between **Minimal**, **Gradient**, **Dark Glass**, and **Split** layouts.
- **Theme Customization** — Choose from accent color presets or a custom color picker, select typography (**Modern Sans**, **Editorial Serif**, or **Tech Mono**), adjust corner radius (**Sharp**, **Rounded**, **Soft**), and toggle avatar/accent pattern visibility.
- **3D Front & Back Flip** — Click the card or use the **Show Back** button to preview both sides.
- **Offline Exports & Actions**
  - **Export PNG** — Generates a crisp 1050×600 PNG directly via HTML5 Canvas (no external libraries).
  - **Save vCard (`.vcf`)** — Downloads a standard vCard 3.0 contact file ready for phones and email clients.
  - **Copy Contact** — Copies a formatted contact summary to your clipboard.
  - **Print** — Print-friendly layout (`@media print`) sized to a standard **3.5" × 2"** business card.
- **Auto-Save** — Persists your card details and design settings in `localStorage`, plus **Load Sample** and **Reset** controls.

## Project Structure

```text
├── index.html   # App layout, tabbed editor, live preview, and export controls
├── style.css    # Responsive UI, 4 card templates, 3D flip animation, and print styles
├── script.js    # Live preview logic, photo upload, Canvas PNG export, vCard export, and localStorage
└── README.md    # Project documentation
```

## Getting Started

1. Clone or download this repository.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Open `index.html` in any modern web browser.

No installation, npm packages, or internet connection required.

## Usage

1. Use the **Details** tab to upload a photo/logo and enter your personal and contact information.
2. Open the **Design** tab to pick a template, accent color, font style, corner radius, and visual toggles.
3. Add handles or URLs in the **Social** tab (empty fields are automatically hidden on the card).
4. Click the preview card (or **Show Back**) to inspect the back side.
5. Export your card as a **PNG**, **vCard (`.vcf`)**, **copied text**, or **print** it directly.

## Technologies Used

- HTML5 (Semantic markup & Canvas API)
- CSS3 (Custom properties, Grid/Flexbox, 3D transforms, `@media print`)
- Vanilla JavaScript (ES6+, FileReader API, Clipboard API, `localStorage`)
