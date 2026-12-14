/**
 * ============================================================================
 * FIELD NOTES — Contemporary Travel & Photography Journal
 * Vanilla JavaScript Core Engine
 * ============================================================================
 * Features:
 *  - Dynamic, intentional masonry layout rendering
 *  - Reactive category filtering (All, Architecture, Nature, Street)
 *  - Accessible WCAG 2.1 AA compliant lightbox modal
 *  - Next/Previous navigation within active filtered dataset
 *  - Keyboard shortcuts (ArrowLeft, ArrowRight, Escape, Focus Trap)
 *  - Accessible announcements (aria-live) & focus restoration
 *  - Image loading states & fallback handling
 * ============================================================================
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Curated Archival Photography Catalog
     High-resolution, permanent Unsplash editorial URLs with rich field notes.
     -------------------------------------------------------------------------- */
  const GALLERY_DATA = [
    {
      id: 1,
      title: "Brutalist Monolith",
      category: "architecture",
      categoryLabel: "Architecture",
      location: "Barbican Estate, London, UK",
      coords: "51.5200° N, 0.0935° W",
      camera: "Leica M10-R • 28mm Elmarit • f/4.0",
      date: "Autumn Folio",
      alt: "Geometric textured concrete facade and stark balcony lines of the brutalist Barbican Estate in London",
      src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-tall",
      note: "Raw bush-hammered concrete fluting casting sharp geometric shadows across the autumnal Barbican podium. An uncompromising study of post-war structural honesty."
    },
    {
      id: 2,
      title: "Alpine Mist & Pine",
      category: "nature",
      categoryLabel: "Nature",
      location: "Val di Funes, South Tyrol, Italy",
      coords: "46.6432° N, 11.7169° E",
      camera: "Hasselblad X1D II • 45mm • f/5.6",
      date: "Dawn Dispatch",
      alt: "Dense spruce forest engulfed in low-hanging mountain fog below jagged limestone alpine peaks",
      src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-wide",
      note: "A low cloud shelf rolling silently through the spruce canopy at first light. The limestone towers of the Odle group stand invisible behind a veil of moisture."
    },
    {
      id: 3,
      title: "Neon Rain Sanctuary",
      category: "street",
      categoryLabel: "Street",
      location: "Kabukicho, Shinjuku, Tokyo",
      coords: "35.6938° N, 139.7034° E",
      camera: "Fujifilm X-Pro3 • 35mm f/1.4 R",
      date: "01:20 Midnight",
      alt: "Wet city asphalt reflecting neon kanji signs and passing silhouettes holding clear umbrellas in Tokyo",
      src: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-portrait",
      note: "Midnight drizzle transforming Tokyo asphalt into reflective black lacquer. Magenta and amber signs illuminate solitary commuters navigating the alleyways."
    },
    {
      id: 4,
      title: "The Ochre Colonnade",
      category: "architecture",
      categoryLabel: "Architecture",
      location: "Plaza de España, Seville, Spain",
      coords: "37.3772° N, 5.9869° W",
      camera: "Sony A7R V • 24-70mm GM II • f/8",
      date: "Golden Hour",
      alt: "Sunlit mudéjar brick arches and curved renaissance colonnade casting parabolic shadows in Seville",
      src: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-landscape",
      note: "Warm Andalusian daylight baking Renaissance brickwork, casting rhythmic parabolic shadows along the semicircular gallery."
    },
    {
      id: 5,
      title: "Glacial Highlands Solitude",
      category: "nature",
      categoryLabel: "Nature",
      location: "Glen Coe, Scottish Highlands",
      coords: "56.6826° N, 4.9859° W",
      camera: "Nikon Z8 • 70-200mm f/2.8 • f/4",
      date: "Expedition 03",
      alt: "Expansive green mountain pass in Glen Coe with dramatic sweeping cloud shadows over ancient ridges",
      src: "https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-square",
      note: "An ancient glacial amphitheater cloaked in heather and peat, where water trickles through basalt fissures into the river valley."
    },
    {
      id: 6,
      title: "Morning Roman Trattoria",
      category: "street",
      categoryLabel: "Street",
      location: "Trastevere, Rome, Italy",
      coords: "41.8893° N, 12.4704° E",
      camera: "Leica Q2 • 28mm Summilux • f/2.0",
      date: "07:15 AM",
      alt: "Wicker bistro chairs and marble tables set outside an ivy-draped Roman cobblestone street corner",
      src: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-tall",
      note: "Cobblestone alleys still damp from the morning municipal wash. Dark roast espresso aroma wafts through wooden shutters as the city stirs."
    },
    {
      id: 7,
      title: "Cantilever & Horizon",
      category: "architecture",
      categoryLabel: "Architecture",
      location: "Maritime Pavilion, Oslo, Norway",
      coords: "59.9038° N, 10.6974° E",
      camera: "Canon EOS R5 • 16-35mm • f/11",
      date: "Midday Study",
      alt: "Striking geometric glass and white steel cantilever jutting dramatically toward the Nordic fjord water",
      src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-portrait",
      note: "Precision structural glass reflecting the pale maritime sky. Heavy zinc-clad trusses engineered to hover effortlessly above the harbor surface."
    },
    {
      id: 8,
      title: "Canopy of Amber Light",
      category: "nature",
      categoryLabel: "Nature",
      location: "Black Forest, Baden-Württemberg",
      coords: "48.5132° N, 8.2165° E",
      camera: "Fujifilm GFX 100S • 63mm • f/4",
      date: "Late October",
      alt: "Golden morning sunbeams piercing through tall autumn beech and fir trees onto a mossy forest floor",
      src: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-wide",
      note: "Crepuscular rays striking damp loam and moss carpets. Ephemeral geometric vectors traced by condensation suspended in autumn air."
    },
    {
      id: 9,
      title: "The Solitary Cyclist",
      category: "street",
      categoryLabel: "Street",
      location: "Prinsengracht Canal, Amsterdam",
      coords: "52.3752° N, 4.8839° E",
      camera: "Olympus OM-1 • 17mm f/1.2 PRO",
      date: "Dusk Transition",
      alt: "Silhouette of a cyclist crossing an arched stone canal bridge flanked by historic brick townhouses",
      src: "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-landscape",
      note: "The hollow chime of bicycle bells echoing off 17th-century brick facades as dusk settles over the rippling canal water."
    },
    {
      id: 10,
      title: "Sculptural Concrete Spiral",
      category: "architecture",
      categoryLabel: "Architecture",
      location: "Modern Art Atrium, Rome, Italy",
      coords: "41.9281° N, 12.4667° E",
      camera: "Hasselblad 907X • 38mm • f/8",
      date: "Form & Void",
      alt: "Sweeping black and white ribbon spiral staircase curving through a bright museum atrium",
      src: "https://images.unsplash.com/photo-1541888946425-d0fbb1861593?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-square",
      note: "Fluid ribbons of architectural concrete suspended in light, defying the perceived weight of mineral mass with continuous curvature."
    },
    {
      id: 11,
      title: "Basalt Coast Surge",
      category: "nature",
      categoryLabel: "Nature",
      location: "Reynisfjara Beach, Vík, Iceland",
      coords: "63.4047° N, 19.0494° W",
      camera: "Sony A1 • 24mm GM • f/6.3",
      date: "Winter Solstice",
      alt: "Violent white ocean foam crashing against jet-black basalt sea stacks and dark volcanic sand",
      src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-tall",
      note: "North Atlantic swells pulverizing volcanic black sand into icy sea spray. A stark study in monochrome scale and primordial forces."
    },
    {
      id: 12,
      title: "Alleyway Lantern Glow",
      category: "street",
      categoryLabel: "Street",
      location: "Omoide Yokocho, Tokyo, Japan",
      coords: "35.6926° N, 139.6998° E",
      camera: "Leica MP • 35mm Summicron • Portra 400",
      date: "23:45 Night",
      alt: "Narrow Tokyo alley with red paper chochin lanterns glowing in evening haze between tiny eatery stalls",
      src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85",
      aspect: "aspect-wide",
      note: "Charcoal smoke from yakitori grills drifting past crimson paper lanterns into the late autumn night. An intimate glimpse into Tokyo's culinary soul."
    }
  ];

  /* --------------------------------------------------------------------------
     2. Application State
     -------------------------------------------------------------------------- */
  const state = {
    currentCategory: 'all',
    activeItems: [...GALLERY_DATA],
    currentIndex: -1,
    lastFocusedElement: null
  };

  /* --------------------------------------------------------------------------
     3. DOM Element References
     -------------------------------------------------------------------------- */
  const elements = {
    galleryGrid: document.getElementById('gallery-grid'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    statusText: document.getElementById('gallery-status-text'),
    srStatus: document.getElementById('gallery-sr-status'),
    liveTime: document.getElementById('live-time'),
    backToTopBtn: document.getElementById('back-to-top-btn'),

    // Lightbox Dialog Elements
    lightbox: document.getElementById('editorial-lightbox'),
    lightboxBackdrop: document.getElementById('lightbox-backdrop'),
    lightboxModal: document.getElementById('lightbox-modal'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),
    lightboxFrame: document.getElementById('lightbox-frame'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxSpinner: document.getElementById('lightbox-spinner'),
    
    // Lightbox Metadata Elements
    lightboxIndex: document.getElementById('lightbox-plate-index'),
    lightboxCategory: document.getElementById('lightbox-plate-category'),
    lightboxTitle: document.getElementById('lightbox-plate-title'),
    lightboxNote: document.getElementById('lightbox-plate-note'),
    lightboxLocation: document.getElementById('lightbox-plate-location'),
    lightboxCoords: document.getElementById('lightbox-plate-coords'),
    lightboxCamera: document.getElementById('lightbox-plate-camera'),
    lightboxDate: document.getElementById('lightbox-plate-date')
  };

  /* --------------------------------------------------------------------------
     4. Initialise Gallery Grid
     -------------------------------------------------------------------------- */
  function renderGallery() {
    if (!elements.galleryGrid) return;

    elements.galleryGrid.innerHTML = '';

    GALLERY_DATA.forEach((item, index) => {
      const plateNumber = String(index + 1).padStart(2, '0');

      const card = document.createElement('article');
      card.className = `gallery-card ${item.aspect}`;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('data-id', item.id);
      card.setAttribute('data-category', item.category);
      card.setAttribute('aria-label', `Plate ${plateNumber}: ${item.title}, ${item.categoryLabel}. Click or press Enter to inspect full view.`);

      card.innerHTML = `
        <div class="card-plate-header">
          <span class="card-plate-no">PLATE ${plateNumber}</span>
          <span class="card-category-badge">${item.categoryLabel}</span>
        </div>
        <div class="card-media-wrapper">
          <img 
            class="card-image" 
            src="${item.src}" 
            alt="${item.alt}" 
            loading="lazy" 
            decoding="async">
          <div class="card-hover-overlay" aria-hidden="true">
            <span class="overlay-inspect-btn">
              <span>INSPECT PLATE</span>
              <span>&nearr;</span>
            </span>
            <span class="overlay-coords">${item.coords}</span>
          </div>
        </div>
        <div class="card-details">
          <h3 class="card-title">${item.title}</h3>
          <p class="card-location">
            <span class="card-location-icon" aria-hidden="true">&#9679;</span>
            <span>${item.location}</span>
          </p>
          <div class="card-camera-strip">${item.camera}</div>
        </div>
      `;

      // Handle image errors gracefully with an elegant SVG placeholder
      const img = card.querySelector('.card-image');
      img.addEventListener('error', function () {
        handleImageError(img, item.title);
      });

      // Click to open lightbox
      card.addEventListener('click', () => {
        openLightboxById(item.id);
      });

      // Keyboard accessible triggering (Enter or Space)
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightboxById(item.id);
        }
      });

      elements.galleryGrid.appendChild(card);
    });

    updateFilterCounts();
  }

  /**
   * Graceful image error fallback using an inline SVG illustration
   */
  function handleImageError(imageElement, title) {
    const encodedTitle = encodeURIComponent(title || "Plate Archival Record");
    imageElement.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='100%25' height='100%25' fill='%23EDE7DC'/%3E%3Crect x='40' y='40' width='720' height='520' fill='none' stroke='%23CFC5B6' stroke-width='2' stroke-dasharray='6 6'/%3E%3Ctext x='50%25' y='48%25' text-anchor='middle' font-family='serif' font-size='24' fill='%23191715'%3EFIELD NOTES ARCHIVE%3C/text%3E%3Ctext x='50%25' y='55%25' text-anchor='middle' font-family='monospace' font-size='14' fill='%237E786E'%3E${encodedTitle} — Archival Plate Offline%3C/text%3E%3C/svg%3E`;
  }

  /**
   * Calculates and updates the badge numbers on each filter button
   */
  function updateFilterCounts() {
    const counts = {
      all: GALLERY_DATA.length,
      architecture: 0,
      nature: 0,
      street: 0
    };

    GALLERY_DATA.forEach(item => {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    const countAll = document.getElementById('count-all');
    const countArch = document.getElementById('count-architecture');
    const countNature = document.getElementById('count-nature');
    const countStreet = document.getElementById('count-street');

    if (countAll) countAll.textContent = counts.all;
    if (countArch) countArch.textContent = counts.architecture;
    if (countNature) countNature.textContent = counts.nature;
    if (countStreet) countStreet.textContent = counts.street;
  }

  /* --------------------------------------------------------------------------
     5. Category Filtering Logic
     -------------------------------------------------------------------------- */
  function setCategory(category) {
    state.currentCategory = category;

    // 1. Update filter tab button states
    elements.filterButtons.forEach(btn => {
      const isSelected = btn.getAttribute('data-category') === category;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    // 2. Filter data items
    if (category === 'all') {
      state.activeItems = [...GALLERY_DATA];
    } else {
      state.activeItems = GALLERY_DATA.filter(item => item.category === category);
    }

    // 3. Smooth card visibility toggle
    const cards = elements.galleryGrid.querySelectorAll('.gallery-card');
    cards.forEach(card => {
      const cardCategory = card.getAttribute('data-category');
      const matches = category === 'all' || cardCategory === category;

      if (matches) {
        card.classList.remove('is-hidden');
        // Trigger small reflow for smooth fade-in
        setTimeout(() => card.classList.remove('fade-out'), 10);
      } else {
        card.classList.add('fade-out');
        setTimeout(() => card.classList.add('is-hidden'), 200);
      }
    });

    // 4. Update status indicator & screen reader announcements
    const count = state.activeItems.length;
    const catLabel = category === 'all' ? 'catalogued' : category;
    const statusMsg = `Displaying ${count} of ${GALLERY_DATA.length} ${catLabel} plates`;
    
    if (elements.statusText) {
      elements.statusText.textContent = statusMsg;
    }
    if (elements.srStatus) {
      elements.srStatus.textContent = `Filtered to ${count} ${catLabel} photographs`;
    }
  }

  /* --------------------------------------------------------------------------
     6. Accessible Lightbox Dialog Logic
     -------------------------------------------------------------------------- */

  /**
   * Opens the lightbox by the unique ID of the photograph.
   * Senior engineering touch: Ensures navigation works within current filtered set!
   */
  function openLightboxById(plateId) {
    // If the plate is not currently in the active filtered set, reset to 'all' so it is visible
    let itemIndex = state.activeItems.findIndex(item => item.id === plateId);
    
    if (itemIndex === -1) {
      setCategory('all');
      itemIndex = state.activeItems.findIndex(item => item.id === plateId);
    }

    if (itemIndex === -1) return;

    // Cache the currently focused element for focus restoration upon close
    state.lastFocusedElement = document.activeElement;
    state.currentIndex = itemIndex;

    // Lock page background scrolling
    document.body.classList.add('modal-open');

    // Reveal the dialog
    elements.lightbox.classList.add('active');
    elements.lightbox.setAttribute('aria-hidden', 'false');

    // Populate contents
    updateLightboxContent(state.activeItems[state.currentIndex]);

    // Trap focus inside dialog: set focus to close button
    setTimeout(() => {
      if (elements.lightboxCloseBtn) {
        elements.lightboxCloseBtn.focus();
      }
    }, 100);
  }

  /**
   * Updates image source, title, index, specs, and curatorial note
   */
  function updateLightboxContent(item) {
    if (!item) return;

    // Signal visual loading transition
    if (elements.lightboxFrame) {
      elements.lightboxFrame.classList.add('transitioning');
    }
    if (elements.lightboxSpinner) {
      elements.lightboxSpinner.classList.add('visible');
    }

    // Dynamic index label based on current active collection
    const currentNumber = String(state.currentIndex + 1).padStart(2, '0');
    const totalCount = String(state.activeItems.length).padStart(2, '0');
    
    if (elements.lightboxIndex) {
      elements.lightboxIndex.textContent = `PLATE ${currentNumber} OF ${totalCount}`;
    }
    if (elements.lightboxCategory) {
      elements.lightboxCategory.textContent = item.categoryLabel.toUpperCase();
    }
    if (elements.lightboxTitle) {
      elements.lightboxTitle.textContent = item.title;
    }
    if (elements.lightboxNote) {
      elements.lightboxNote.textContent = item.note;
    }
    if (elements.lightboxLocation) {
      elements.lightboxLocation.textContent = item.location;
    }
    if (elements.lightboxCoords) {
      elements.lightboxCoords.textContent = item.coords;
    }
    if (elements.lightboxCamera) {
      elements.lightboxCamera.textContent = item.camera;
    }
    if (elements.lightboxDate) {
      elements.lightboxDate.textContent = item.date;
    }

    // Preload image & swap cleanly
    const tempImg = new Image();
    tempImg.src = item.src;
    
    tempImg.onload = function () {
      elements.lightboxImage.src = item.src;
      elements.lightboxImage.alt = item.alt;
      if (elements.lightboxFrame) {
        elements.lightboxFrame.classList.remove('transitioning');
      }
      if (elements.lightboxSpinner) {
        elements.lightboxSpinner.classList.remove('visible');
      }
    };

    tempImg.onerror = function () {
      handleImageError(elements.lightboxImage, item.title);
      if (elements.lightboxFrame) {
        elements.lightboxFrame.classList.remove('transitioning');
      }
      if (elements.lightboxSpinner) {
        elements.lightboxSpinner.classList.remove('visible');
      }
    };
  }

  /**
   * Advances or rewinds the lightbox by direction (-1 or +1)
   */
  function navigateLightbox(direction) {
    if (state.activeItems.length === 0 || state.currentIndex === -1) return;

    // Wrap around smoothly
    state.currentIndex = (state.currentIndex + direction + state.activeItems.length) % state.activeItems.length;
    updateLightboxContent(state.activeItems[state.currentIndex]);
  }

  /**
   * Closes the lightbox dialog and restores focus
   */
  function closeLightbox() {
    if (!elements.lightbox.classList.contains('active')) return;

    elements.lightbox.classList.remove('active');
    elements.lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    // Clear index
    state.currentIndex = -1;

    // Restore focus to triggering plate card
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /**
   * Manages keyboard focus trap within the modal dialog
   */
  function trapFocus(e) {
    if (!elements.lightbox.classList.contains('active')) return;

    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(elements.lightboxModal.querySelectorAll(focusableSelectors))
      .filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null);

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
     7. Event Listeners Setup
     -------------------------------------------------------------------------- */
  function initEventListeners() {
    // Category filter button listeners
    elements.filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-category');
        setCategory(category);
      });
    });

    // Lightbox Close interactions
    if (elements.lightboxCloseBtn) {
      elements.lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    if (elements.lightboxBackdrop) {
      elements.lightboxBackdrop.addEventListener('click', closeLightbox);
    }

    // Lightbox Navigation interactions
    if (elements.lightboxPrevBtn) {
      elements.lightboxPrevBtn.addEventListener('click', () => navigateLightbox(-1));
    }

    if (elements.lightboxNextBtn) {
      elements.lightboxNextBtn.addEventListener('click', () => navigateLightbox(1));
    }

    // Global Keyboard Listeners
    document.addEventListener('keydown', (e) => {
      // Only process when lightbox is open
      if (elements.lightbox.classList.contains('active')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateLightbox(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateLightbox(1);
        } else if (e.key === 'Tab') {
          trapFocus(e);
        }
      }
    });

    // Back to top button
    if (elements.backToTopBtn) {
      elements.backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Live clock update
    updateLiveClock();
    setInterval(updateLiveClock, 30000);
  }

  /**
   * Header live UTC time display
   */
  function updateLiveClock() {
    if (!elements.liveTime) return;
    const now = new Date();
    const hours = String(now.getUTCHours()).padStart(2, '0');
    const minutes = String(now.getUTCMinutes()).padStart(2, '0');
    elements.liveTime.textContent = `${hours}:${minutes} UTC`;
  }

  /* --------------------------------------------------------------------------
     8. Application Bootstrapper
     -------------------------------------------------------------------------- */
  function init() {
    renderGallery();
    initEventListeners();
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
