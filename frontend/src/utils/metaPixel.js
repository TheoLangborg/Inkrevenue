import { META_PIXEL_ID, cookieDomainsFor, readConsent } from "./marketingConsent";

// Pixelns egna cookies på vår domän (webbläsar-id och klick-id från annonsen).
const META_COOKIES = ["_fbp", "_fbc"];

// Återkallat under det här besöket, med pixeln redan laddad.
let revoked = false;

/**
 * Laddar Metas pixel. Anropas bara av CookieConsent, efter "Godkänn" och på
 * en av våra egna sidor.
 *
 * Metas standardsnutt med två tillägg, och utan dess <noscript>-bild, som
 * skickar en sidvisning utan att fråga.
 */
export function loadMetaPixel() {
  if (typeof window === "undefined" || !META_PIXEL_ID) return;

  if (window.fbq) {
    if (revoked) {
      window.fbq("consent", "grant");
      revoked = false;
    }
    return;
  }

  const fbq = function () {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  };

  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Sidvisningarna skickar CookieConsent själv, bara på våra egna sidor.
  // Annars skickar pixeln en vid varje adressbyte i appen, även till studiosidorna.
  fbq.disablePushState = true;
  window.fbq = fbq;

  // Inga automatiska händelser: annars läser pixeln knapptryck och sidans innehåll.
  fbq("set", "autoConfig", false, META_PIXEL_ID);
  fbq("init", META_PIXEL_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

export function trackMetaPageView() {
  window.fbq?.("track", "PageView");
}

/**
 * En standardhändelse, t.ex. "Lead". Skickas bara om pixeln är laddad och
 * besökaren fortfarande har godkänt. Händelserna står uppräknade i policyn.
 */
export function trackMetaEvent(name, params) {
  if (typeof window === "undefined" || !window.fbq || readConsent() !== "granted") return;

  window.fbq("track", name, params);
}

/** Återkallat samtycke: inget mer skickas, och pixelns cookies tas bort. */
export function revokeMetaPixel() {
  if (typeof window === "undefined") return;

  if (window.fbq) {
    window.fbq("consent", "revoke");
    revoked = true;
  }

  for (const name of META_COOKIES) {
    document.cookie = `${name}=; Max-Age=0; path=/`;

    for (const domain of cookieDomainsFor(window.location.hostname)) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
    }
  }
}
