# FIELD NOTES &mdash; Contemporary Travel & Photography Journal

> **Internship Assignment: Interactive Image Gallery**  
> Built strictly with **Vanilla HTML5, CSS3, and JavaScript** &mdash; No frameworks, no external libraries, no build steps.

---

## 1. Visual Concept: "FIELD NOTES"

**FIELD NOTES** rejects the cookie-cutter, interchangeable thumbnail grids seen across generic templates. Instead, it draws inspiration from high-end tactile print publications such as *Kinfolk*, *Cereal*, and *Aperture* monographs:

- **Warm Archival Paper Palette:** Grounded in an unbleached parchment tone (`#F7F4EE`), crisp vellum card surfaces (`#FFFDF9`), and deep carbon sumi ink (`#191715`).
- **Restrained Accents:** Archival wax seal terracotta (`#C24D2C`), botanical pine (`#2A4837`), and aged brass ochre (`#BF8738`).
- **Editorial Typography:** Oversized display serif titles (*Playfair Display*), clean contemporary metadata (*Plus Jakarta Sans*), and monospaced catalog indices and coordinates (*Space Mono*).
- **Tactile Grain Texture:** Pure CSS-only inline SVG turbulence noise (`opacity: 0.035`) adding a subtle paper finish with **zero external image requests** and zero performance overhead.
- **Intentional Masonry Rhythm:** Dynamic CSS Grid with varied photographic aspect ratios (tall 3:4, wide 16:9, classic 3:2, and square 1:1), accompanied by an editorial essay pull-quote insert.

---

## 2. Assignment Requirements Checklist

| Requirement | Implementation Details |
| :--- | :--- |
| **Responsive Image Gallery** | Fluid mobile (<640px), tablet (640–1024px), and desktop (>1024px) CSS Grid layout with smooth scaling. |
| **Working Category Filters** | Interactive tabs for **All (12)**, **Architecture (4)**, **Nature (4)**, and **Street (4)** with active badges and dynamic counts. |
| **Accessible Lightbox Modal** | Opens on image click or keyboard `Enter`/`Space`; includes focus trap, focus restoration, and background scroll locking. |
| **Close Lightbox Methods** | Visible **Close [Esc]** button, backdrop click dismissal, or pressing the `Escape` key. |
| **Next / Previous Navigation** | Visible interactive arrows in the lightbox and global keyboard arrow keys (`←` and `→`). |
| **Context-Aware Navigation** | **Senior engineering detail:** Next/Previous navigation respects the **currently active filter** (e.g., cycling through Nature only when filtered to Nature). |
| **Selected Image Metadata** | Displays title, category pill, current index (e.g., `PLATE 02 OF 04`), location, GPS coordinates, equipment, and curatorial note. |
| **Transitions & Hover Effects** | Smooth card lift, image zoom (`scale(1.04)`), coordinate reveal, and darkroom fade/scale animations. |
| **Accessibility (WCAG 2.1 AA)** | `role="dialog"`, `aria-modal="true"`, `aria-live` polite status announcements, custom `:focus-visible` rings, and descriptive `alt` text. |

---

## 3. How to Run Locally

Because this project uses standard browser technologies with no build steps or dependencies, running it is instantaneous.

### Method A: Direct Browser Launch (Any Computer)
1. Navigate to the `field-notes-gallery` folder on your computer:
   ```
   c:\Users\kamal\Downloads\roombook-springboot-4.0.8-java17\field-notes-gallery\
   ```
2. Double-click **`index.html`** or right-click &rarr; **Open With** &rarr; **Google Chrome** / **Microsoft Edge** / **Firefox**.
3. The gallery will run immediately with all functionality active.

### Method B: In IntelliJ IDEA
1. Open **IntelliJ IDEA**.
2. Click **File** &rarr; **Open...** and select either the root workspace folder or the `field-notes-gallery` folder.
3. In the Project tool window, expand `field-notes-gallery` and double-click **`index.html`** to open it in the editor.
4. Hover near the top-right corner of the code editor window to see the built-in browser icons (Chrome, Edge, Firefox, or Built-in Preview), and click one.
5. Alternatively, right-click `index.html` in the file tree and choose **Open In** &rarr; **Browser** &rarr; **Chrome** (or default browser).
   - IntelliJ will automatically serve it via its built-in local HTTP web server (`http://localhost:63342/...`) with live reloading.

---

## 4. File Structure

```
field-notes-gallery/
├── index.html     # Semantic HTML5 document, accessibility labels, dialog markup
├── styles.css     # CSS custom properties, responsive masonry grid, lightbox styling
├── script.js      # Vanilla JS: dynamic rendering, filter state, keyboard navigation, lightbox
└── README.md      # Project documentation, running instructions, and customization guide
```

---

## 5. How to Customize or Add Your Own Photos

All images and plate records are defined in `script.js` in the `GALLERY_DATA` array. To replace an image with your own, edit the entry:

```javascript
{
  id: 1,
  title: "Your Photo Title",
  category: "architecture", // 'architecture', 'nature', or 'street'
  categoryLabel: "Architecture",
  location: "City, Country",
  coords: "40.7128° N, 74.0060° W",
  camera: "Your Camera • Lens • Aperture",
  date: "Capture Season / Date",
  alt: "Descriptive accessibility text for screen readers",
  src: "https://your-image-url.jpg", // or local path: "images/photo1.jpg"
  aspect: "aspect-tall", // 'aspect-tall', 'aspect-wide', 'aspect-landscape', or 'aspect-square'
  note: "Your personal reflection or field observation about this photograph."
}
```

If any image link ever fails to load, `script.js` automatically catches the error and injects an elegant archival SVG placeholder so the page never displays a broken icon.
