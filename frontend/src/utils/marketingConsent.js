/**
 * Samtycket till Metas pixel på Ink Revenues egna sidor för studioägare.
 *
 * Pixeln laddas bara efter "Godkänn" i rutan (LEK 9 kap. 28 §), och bara på
 * rutter med `metaPixel: true` i AppShell. Studiosidorna, katalogen och
 * länkarna i studiornas sms och mejl har det aldrig: besökarna där är
 * studiornas kunder, och för dem är studion personuppgiftsansvarig.
 *
 * ⚠️ Policytexten om pixeln står i legalContent.js ("Cookies och lagring i
 * webbläsaren"). Ändras vad pixeln skickar eller hur länge valet gäller ska
 * den ändras i samma veva.
 *
 * Ren logik utan DOM-beroenden i det som testas: marketingConsent.test.js
 * körs med `node --test`.
 */

// Pixelns id från Metas Events Manager. Tomt = ingen pixel, ingen ruta, ingen
// cookielänk i sidfoten och inga pixelstycken i policyn. Id:t är inte hemligt,
// det syns i sidans källkod.
// ⚠️ Fylls id:t i: sätt `updated` på integritetspolicyn i legalContent.js till
// samma dag, eftersom policyns text ändras med det.
export const META_PIXEL_ID = "1335537815386862";

export const CONSENT_STORAGE_KEY = "inkrevenue-marketing-consent";

// Valet gäller i 12 månader, sedan frågar rutan igen. Samma siffra står i policyn.
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

const CHOICES = new Set(["granted", "denied"]);

/** Det sparade valet: "granted", "denied" eller null (inget, trasigt eller för gammalt). */
export function parseConsent(raw, now) {
  if (!raw) return null;

  try {
    const { choice, at } = JSON.parse(raw);
    const savedAt = Date.parse(at);

    if (!CHOICES.has(choice) || Number.isNaN(savedAt)) return null;
    if (now - savedAt > CONSENT_MAX_AGE_MS) return null;

    return choice;
  } catch {
    return null;
  }
}

export function serializeConsent(choice, now) {
  return JSON.stringify({ choice, at: new Date(now).toISOString() });
}

/**
 * Domänerna en cookie kan ha satts på från `hostname`, så att den går att ta
 * bort: www.inkrevenue.se → www.inkrevenue.se och inkrevenue.se.
 */
export function cookieDomainsFor(hostname) {
  const parts = hostname.split(".");
  const domains = [];

  for (let index = 0; index < parts.length - 1; index += 1) {
    domains.push(parts.slice(index).join("."));
  }

  return domains;
}

function readCookie(cookieString, name) {
  for (const part of String(cookieString || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== name) continue;

    const value = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return "";
}

/**
 * Det /testa-gratis lägger till i länken till registreringen på
 * app.inkrevenue.se. Där meddelar CRM:et Meta att ett konto skapats
 * (tattoo-crm `metaConversionsService.js`). Bara efter "Godkänn": annars
 * ingenting, och då skickar CRM:et inget till Meta.
 *
 * fbc är pixelns klick-id-cookie. Saknas den men adressen har ett fbclid
 * byggs den i Metas format: fb.1.<tid i ms>.<fbclid>.
 *
 * ⚠️ Det CRM:et skickar till Meta står i policyn (legalContent.js).
 */
export function buildMetaSignupParams({ consent, cookieString, search, now }) {
  if (consent !== "granted") return {};

  const params = { meta_consent: "1" };
  const fbp = readCookie(cookieString, "_fbp");
  const fbc = readCookie(cookieString, "_fbc");
  const fbclid = new URLSearchParams(search || "").get("fbclid");

  if (fbp) params.fbp = fbp;
  if (fbc) {
    params.fbc = fbc;
  } else if (fbclid) {
    params.fbc = `fb.1.${now}.${fbclid}`;
  }

  return params;
}

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readConsent(now = Date.now()) {
  if (typeof window === "undefined") return null;

  try {
    return parseConsent(getStorage()?.getItem(CONSENT_STORAGE_KEY), now);
  } catch {
    return null;
  }
}

export function saveConsent(choice, now = Date.now()) {
  try {
    getStorage()?.setItem(CONSENT_STORAGE_KEY, serializeConsent(choice, now));
  } catch {
    // Privat läge utan lagring: valet gäller tills sidan laddas om.
  }
}
