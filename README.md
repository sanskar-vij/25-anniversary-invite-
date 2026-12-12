# 25th Anniversary Digital Invitation – Travel Together

An interactive, vintage-travel themed 5-page digital invitation built with React, TypeScript, Tailwind CSS, and Framer Motion, bundled into a single self-contained HTML file for easy sharing or static hosting.

## Features

- **5 Interactive Pages**:
  1. **Tap to Enter** (`CoverPage`) – Animated sun glow, dotted route reveal, and responsive entrance transition.
  2. **Anniversary Cover** (`AnniversaryPage`) – Interactive moving `FilmStrip` reel with play/pause control and clickable memory frames.
  3. **Invitation** (`InvitationPage`) – Perforated parchment card, 3D flippable postcard, interactive spinning compass, and calendar (`.ics`) / Google Maps actions with toast feedback.
  4. **Our Journey** (`JourneyPage`) – Animated winding road map with clickable pins, stop labels, and Polaroid photos opening the shared `MemoryLightbox` (keyboard navigation + persistent favorite hearts).
  5. **RSVP** (`RsvpPage`) – Attendance toggle, guest count, optional blessing/song wish note saved in `localStorage`, keepsake confirmation view, and replayable confetti burst.
- **Background Music**: Looped MP3 soundtrack (`src/assets/dekha-ek-khwab.mp3`) with smooth fade-in/fade-out, mute toggle, and automatic pause when the tab is hidden.
- **Compressed Single-File Output**: `vite.config.ts` optimizes images as WebP, strips license comments, gzips CSS/JS, and packs media assets losslessly into `dist/index.html`.

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript type check (tsc --noEmit)
npm run build      # Build single-file production bundle to dist/index.html
npm run preview    # Preview the production build locally
```

## Notes

- Event details and journey stops can be customized in `src/data.ts`.
- Display typography loads Google Fonts (`Cinzel`, `Cormorant Garamond`, `Great Vibes`, `Playfair Display`, `Roboto Condensed`) defined in `index.html`, with system serif/sans fallbacks when offline.
# 25-anniversary-invite-
