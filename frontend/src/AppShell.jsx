import { LegalConsentProvider } from "./contexts/LegalConsentContext";
import { CookieConsent } from "./components/CookieConsent";
import { SiteFooter } from "./components/SiteFooter";
import { SiteOperatorNote } from "./components/SiteOperatorNote";
import { SiteHeader } from "./components/SiteHeader";
import { TestModeBadge } from "./components/TestModeBadge";
import { createDemoStudioPreview } from "./data/demoStudio";
import { FaqPage } from "./pages/FaqPage";
import { HomePage } from "./pages/HomePage";
import { LegalPage } from "./pages/LegalPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { StudioCrmPreviewPage } from "./pages/StudioCrmPreviewPage";
import { StudioProfilePage } from "./pages/StudioProfilePage";
import { StudiosDirectoryPage } from "./pages/StudiosDirectoryPage";
import { SlotOfferPage } from "./pages/SlotOfferPage";
import { PaymentLinkPage } from "./pages/PaymentLinkPage";
import { ReminderStopPage } from "./pages/ReminderStopPage";
import { TrialPage } from "./pages/TrialPage";
import { LANDING_PAGES, SeoLandingPage } from "./pages/SeoLandingPage";
import { studioRegistry } from "./pages/studios";
import { ThemedStudioPage } from "./pages/studios/ThemedStudioPage";
import { useSiteLocation } from "./utils/siteRouter";
import { useScrollReveal } from "./utils/useScrollReveal";
import { useStudioVisitTracking } from "./utils/useStudioVisitTracking";
import { useBookingFormAutoScroll } from "./utils/useBookingFormAutoScroll";
import { LanguageProvider } from "./i18n/LanguageContext";
import { splitLanguageFromPath } from "./i18n/config";

// ⚠️ En ny rutt måste också in på ett av två ställen, annars svarar Vercel med
// status 404 (sidan ritas ändå, men Google indexerar den inte):
//  - fast adress (/priser): ROUTES i prerender.mjs, som prerendrar den och
//    lägger den i sitemapen
//  - adress med variabel del (/tid/:token): rewrites i vercel.json → /app.html
//
// `metaPixel: true` = Ink Revenues egen sida för studioägare: Metas pixel får
// laddas där efter samtycke (CookieConsent). Aldrig på sidor som studiornas
// kunder besöker (katalogen, studiosidorna, länkarna i sms och mejl).
function getPageFromPath(pathname) {
  if (pathname === "/") {
    return {
      currentPath: pathname,
      element: <HomePage />,
      metaPixel: true
    };
  }

  if (pathname === "/studios") {
    return {
      currentPath: pathname,
      element: <StudiosDirectoryPage />
    };
  }

  if (pathname === "/faq") {
    return {
      currentPath: pathname,
      element: <FaqPage />,
      metaPixel: true
    };
  }

  // Fokuserad landningssida för trial-trafik (Instagram-bio m.m.) —
  // headern döljs så att sidans enda CTA inte konkurrerar med navigationen.
  if (pathname === "/testa-gratis") {
    return {
      currentPath: pathname,
      element: <TrialPage />,
      hideHeader: true,
      metaPixel: true
    };
  }

  // Landningssidor för sökord (bokningssystem, marknadsföring). Alla riktar
  // sig till studioägare; en landningssida för kunder ska inte ha metaPixel.
  if (LANDING_PAGES[pathname]) {
    return {
      currentPath: pathname,
      element: <SeoLandingPage path={pathname} />,
      metaPixel: true
    };
  }

  // Egna rutter, inte bara modalen: Googles OAuth-verifiering kräver att
  // integritetspolicyn går att öppna direkt på sin URL.
  if (pathname === "/integritetspolicy") {
    return {
      currentPath: pathname,
      element: <LegalPage document="privacy" />
    };
  }

  if (pathname === "/anvandarvillkor") {
    return {
      currentPath: pathname,
      element: <LegalPage document="terms" />
    };
  }

  if (pathname === "/studio-crm-preview") {
    return {
      currentPath: "/studios",
      element: <StudioCrmPreviewPage />
    };
  }

  // Erbjudande om en ledig tid, från SMS-länk. Header och footer döljs — den
  // som öppnar länken står med mobilen och ska bara svara ja eller nej, inte
  // navigera runt på sajten.
  const slotOfferMatch = pathname.match(/^\/tid\/([^/]+)$/);

  if (slotOfferMatch) {
    return {
      currentPath: pathname,
      element: <SlotOfferPage token={decodeURIComponent(slotOfferMatch[1])} />,
      hideHeader: true,
      hideFooter: true
    };
  }

  // Betallänk för en bokad tid, från mejl eller SMS. Samma upplägg som
  // erbjudandesidan: ingen header eller footer, sidans enda syfte är att betala.
  const paymentLinkMatch = pathname.match(/^\/betala\/([^/]+)$/);

  if (paymentLinkMatch) {
    return {
      currentPath: pathname,
      element: <PaymentLinkPage token={decodeURIComponent(paymentLinkMatch[1])} />,
      hideHeader: true,
      hideFooter: true
    };
  }

  // Länken i en påminnelse om ett avbrutet formulär. Samma ram som betallänken.
  const reminderStopMatch = pathname.match(/^\/paminnelser\/stopp\/([^/]+)$/);

  if (reminderStopMatch) {
    return {
      currentPath: pathname,
      element: <ReminderStopPage draftId={decodeURIComponent(reminderStopMatch[1])} />,
      hideHeader: true,
      hideFooter: true
    };
  }

  const studioPreviewMatch = pathname.match(/^\/studio-preview(?:\/([^/]+))?$/);

  if (studioPreviewMatch) {
    const submitSlug = studioPreviewMatch[1] ? decodeURIComponent(studioPreviewMatch[1]) : "";

    return {
      currentPath: "/studios",
      element: (
        <StudioProfilePage
          previewMode
          // Den här vägen är den avsiktliga end-to-end-testen: utan slug är
          // formuläret ändå dött, med slug ska det skapa ett riktigt lead.
          allowPreviewSubmit
          studioOverride={createDemoStudioPreview({ submitSlug })}
        />
      )
    };
  }

  const studioMatch = pathname.match(/^\/studio\/([^/]+)$/);

  if (studioMatch) {
    const slug = decodeURIComponent(studioMatch[1]);
    const entry = studioRegistry[slug];
    // En studio med egen sidkomponent (t.ex. GhostInkPage) går före temat.
    const CustomStudioPage = entry?.page;
    return {
      currentPath: pathname,
      // Slugen ligger på sidan så att besöksmätningen kan ske på ett ställe —
      // alla studiosidor nedan går genom den här rutten.
      studioSlug: slug,
      // Alla tre ligger i InkRevenues ram: sidhuvud och sidfot ritas nedan.
      element: CustomStudioPage
        ? <CustomStudioPage slug={slug} />
        : entry
          ? <ThemedStudioPage slug={slug} theme={entry.theme} photos={entry.photos} />
          : <StudioProfilePage slug={slug} />
    };
  }

  return {
    currentPath: pathname,
    element: <NotFoundPage />
  };
}

function AppContent({ page, routeKey }) {
  useScrollReveal();
  useStudioVisitTracking(page.studioSlug);
  useBookingFormAutoScroll(page.studioSlug);

  return (
    <div>
      {!page.hideHeader && <SiteHeader currentPath={page.currentPath} />}
      <main>{page.element}</main>
      {page.hideFooter ? <SiteOperatorNote /> : <SiteFooter />}
      <TestModeBadge />
      <CookieConsent active={Boolean(page.metaPixel)} routeKey={routeKey} />
    </div>
  );
}

export default function App() {
  const location = useSiteLocation();
  // Språket ligger som prefix i URL:en ("/en/studios"). Resten av appen ser
  // bara den språkfria sökvägen, så rutterna finns bara i en uppsättning.
  const { language, path } = splitLanguageFromPath(location.pathname);
  const page = getPageFromPath(path);

  return (
    <LanguageProvider language={language} path={path}>
      <LegalConsentProvider>
        <AppContent page={page} routeKey={location.pathname} />
      </LegalConsentProvider>
    </LanguageProvider>
  );
}
