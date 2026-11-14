import { GhostInkPage } from "./GhostInkPage";
import rkLounge800 from "../../assets/royalkave/studio-lounge-800.webp";
import rkLounge1200 from "../../assets/royalkave/studio-lounge-1200.webp";
import rkLounge1600 from "../../assets/royalkave/studio-lounge-1600.webp";
import rkLounge2400 from "../../assets/royalkave/studio-lounge-2400.webp";
import rkFloor480 from "../../assets/royalkave/studio-floor-480.webp";
import rkFloor640 from "../../assets/royalkave/studio-floor-640.webp";
import rkFloor960 from "../../assets/royalkave/studio-floor-960.webp";
import rkFloor1440 from "../../assets/royalkave/studio-floor-1440.webp";
import rkBust480 from "../../assets/royalkave/studio-bust-480.webp";
import rkBust640 from "../../assets/royalkave/studio-bust-640.webp";
import rkBust960 from "../../assets/royalkave/studio-bust-960.webp";
import rkBust1440 from "../../assets/royalkave/studio-bust-1440.webp";
import rkChair800 from "../../assets/royalkave/studio-chair-800.webp";
import rkChair1200 from "../../assets/royalkave/studio-chair-1200.webp";
import rkChair1600 from "../../assets/royalkave/studio-chair-1600.webp";
import rkChair2400 from "../../assets/royalkave/studio-chair-2400.webp";

// Studio page registry — maps studio slug → { page | theme, cardTheme }.
// Studios NOT listed here use the standard StudioProfilePage and default card styling.
//
// page:      a studio's own page component (rendered with { slug }) — wins over theme
// theme:     passed to ThemedStudioPage — controls the full studio page look
// photos:    ThemedStudioPage only — photos of the premises in the "Studion" section.
//            Four in the order wide, tall, tall, wide make the mosaic (.ts-studio).
//            Built with sharp from the studio's originals (no EXIF/GPS).
// cardTheme: passed to PublicStudioCard — controls catalog card gradient + badge colors
//
// All theme fields are optional; missing fields fall back on DEFAULT_THEME in ThemedStudioPage.jsx.
//
// ⚠️ Every `page` is one more copy of the studio page. Changes meant for ALL studio
// pages must go into StudioProfilePage, ThemedStudioPage and each `page` component.
//
// To add a new customer:
//   1. Add an entry below with their slug
//   2. Set theme colors/fonts to match their website
//   3. Set cardTheme.gradient to match their brand color for the catalog card.
//      Keep it light (about 4 % at the top, 36 % at the bottom): the photo must
//      stay visible (user, 2026-10-04; the old 55–92 % made photos near-black).

export const studioRegistry = {
  // Kontot är dolt i CRM:et tills vidare — GhostInkPage visar då samma fel som
  // för vilken dold studio som helst.
  "ghost-ink": {
    page: GhostInkPage,
    cardTheme: {
      // Light near-black tint over the photo, sand badge — the beige/black brand
      gradient: "linear-gradient(180deg, rgba(17,17,17,0.04) 0%, rgba(17,17,17,0.36) 100%)",
      badgeBg: "#C8B8A3",
      badgeText: "#111111",
      ctaBg: "#111111",
      ctaText: "#F7F5F1",
    },
  },
  royalkave: {
    theme: {
      bg: "#ffffff",
      bgAlt: "#f2f2f2",
      bgDark: "#0d0d0d",
      text: "#111111",
      textLight: "#ffffff",
      textMuted: "#555555",
      accent: "#111111",
      accentText: "#ffffff",
      heroOverlay:
        "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)",
      fontHeading: "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif",
      fontBody: "'Inter', 'Helvetica Neue', Arial, sans-serif",
      // Märkets typsnitt (design-system/royalkave): närmaste fria släkting till
      // logotypens Didone. Används än så länge bara av rubriken "Studion";
      // övriga rubriker står kvar i Barlow Condensed.
      fontDisplay: "'Playfair Display', 'Didot', 'Bodoni MT', Georgia, serif",
      googleFonts:
        "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Inter:wght@400;500&family=Playfair+Display:wght@900&display=swap",
      headingTransform: "uppercase",
      headingWeight: 900,
      borderRadius: 999,
    },
    // Royal Kaves egna foton av lokalen (användaren 2026-11-14).
    photos: [
      {
        shape: "wide",
        src: rkLounge1200,
        srcSet: `${rkLounge800} 800w, ${rkLounge1200} 1200w, ${rkLounge1600} 1600w, ${rkLounge2400} 2400w`,
        width: 2400,
        height: 1800,
        altKey: "royalkave.photoLoungeAlt",
      },
      {
        shape: "tall",
        src: rkFloor640,
        srcSet: `${rkFloor480} 480w, ${rkFloor640} 640w, ${rkFloor960} 960w, ${rkFloor1440} 1440w`,
        width: 1440,
        height: 1920,
        position: "50% 45%",
        altKey: "royalkave.photoFloorAlt",
      },
      {
        shape: "tall",
        src: rkBust640,
        srcSet: `${rkBust480} 480w, ${rkBust640} 640w, ${rkBust960} 960w, ${rkBust1440} 1440w`,
        width: 1440,
        height: 1920,
        // Huvudet högt upp i bilden: beskärningen får ta av sockeln, inte blommorna.
        position: "50% 25%",
        altKey: "royalkave.photoBustAlt",
      },
      {
        shape: "wide",
        src: rkChair1200,
        srcSet: `${rkChair800} 800w, ${rkChair1200} 1200w, ${rkChair1600} 1600w, ${rkChair2400} 2400w`,
        width: 2400,
        height: 1800,
        altKey: "royalkave.photoChairAlt",
      },
    ],
    cardTheme: {
      // Light black tint to match their monochrome brand
      gradient: "linear-gradient(180deg, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0.36) 100%)",
      badgeBg: "#111111",
      badgeText: "#ffffff",
      ctaBg: "#111111",
      ctaText: "#ffffff",
    },
  },
};
