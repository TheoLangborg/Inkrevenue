// Studions tatuerare som de kommer från CRM:et (`studio.artistOptions`), tvättade
// en gång så att formulärets väljare och sektionen med portföljerna läser samma
// lista. CRM:et skickar bara aktiva artister och bara när studion slagit på att
// kunden får välja — en tom lista betyder att inget av det ska renderas.

export function cleanImageUrl(value) {
  const url = String(value || "").trim();
  return /^https?:\/\//i.test(url) ? url : "";
}

const cleanUrl = cleanImageUrl;

// Studions logga på "Ingen preferens": en ungefär fyrkantig logga fyller hela
// cirkeln (som en profilbild), en bred eller hög visas hel — annars klipps texten
// i den. Innan bilden laddat vet vi inte formatet; då gäller fyll.
export function getLogoFit(width, height) {
  if (!width || !height) return "fill";
  const ratio = width / height;
  return ratio >= 0.8 && ratio <= 1.25 ? "fill" : "contain";
}

// "YYYY-MM-DD" → lokal Date. `new Date("2026-12-01")` läses som UTC och blir
// 30 nov. kl. 19 i Kalifornien, så datumet byggs av delarna i stället.
function parseIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

// En gästtatuerare från CRM:et: `{ from, until }` med giltiga datum, annars
// bara märkningen utan period. En fast tatuerare (null) eller en äldre backend
// (inget fält) ger null.
function cleanGuest(guest) {
  if (!guest || typeof guest !== "object") return null;
  const from = parseIsoDate(guest.from) ? String(guest.from).trim() : "";
  const until = parseIsoDate(guest.until) ? String(guest.until).trim() : "";
  return from && until && from <= until ? { from, until } : { from: "", until: "" };
}

// Gästens period i kundens språk: "1–31 dec." / "Dec 1 – 31". Året visas bara
// när perioden går över ett årsskifte eller inte gäller i år.
export function formatGuestPeriod(guest, locale = "sv-SE", { now = new Date() } = {}) {
  const from = parseIsoDate(guest?.from);
  const until = parseIsoDate(guest?.until);
  if (!from || !until) return "";

  const showYear =
    from.getFullYear() !== until.getFullYear() || from.getFullYear() !== now.getFullYear();
  const format = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    ...(showYear ? { year: "numeric" } : {})
  });

  const text =
    typeof format.formatRange === "function"
      ? format.formatRange(from, until)
      : `${format.format(from)} – ${format.format(until)}`;

  // Formulärets kort är smala. "7–20 dec." bröts förr som "7–" / "20 dec.",
  // eller med "dec." ensam på en rad. Varje halva hålls nu ihop, och raden får
  // bara brytas efter strecket när båda halvorna är hela datum med månad
  // ("28 nov.–4 dec.", "28 dec. 2026 – 4 jan. 2027").
  const glued = text.replace(/\s+/g, NBSP);
  const parts = /^(.+?)(\s?)([–-])(\s?)(.+)$/u.exec(glued);
  if (!parts) return glued;

  const [, left, before, dash, after, right] = parts;
  const canBreak = /\p{L}/u.test(left) && /\p{L}/u.test(right);
  // Ordfogen behövs även före ett hårt mellanslag: efter ett tankstreck får
  // raden annars brytas trots det (Unicode-regeln LB12a).
  const join = canBreak ? (after ? " " : "") : `${WORD_JOINER}${after}`;
  return `${left}${before}${dash}${join}${right}`;
}

const NBSP = String.fromCharCode(0xa0);
const WORD_JOINER = String.fromCharCode(0x2060);

export function buildShowcaseArtists(artistOptions) {
  if (!Array.isArray(artistOptions)) return [];

  return artistOptions
    .map((option) => {
      const id = String(option?.id || "").trim();
      const name = String(option?.name || "").trim();
      if (!id || !name) return null;

      return {
        id,
        name,
        photoUrl: cleanUrl(option.photoUrl),
        // Unika: CRM:ets "Redigera URL:er manuellt" släpper igenom samma länk två
        // gånger, och kortet och portföljen nycklar sina bilder på URL:en.
        portfolioImageUrls: Array.isArray(option.portfolioImageUrls)
          ? [...new Set(option.portfolioImageUrls.map(cleanUrl).filter(Boolean))]
          : [],
        guest: cleanGuest(option.guest)
      };
    })
    .filter(Boolean);
}

// Sektionen på studiosidan finns för att kunden ska kunna SE vem hon väljer.
// Har ingen artist varken bild eller verk blir den en rad namn som formuläret
// redan visar — då hoppar vi över den.
export function shouldShowArtistShowcase(artists) {
  return (
    Array.isArray(artists) &&
    artists.some((artist) => artist.photoUrl || artist.portfolioImageUrls.length > 0)
  );
}

// Förnamnet till kortets knapp: "Boka hos Sam Lindqvist-Oksanen" bröts på två
// rader på mobil. Kortet står redan under hela namnet, och knappens
// aria-label bär det fulla namnet för skärmläsare.
export function getArtistFirstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "";
}

// Initialer när artisten saknar profilbild: "Nina Holm" → "NH", "Nina" → "NI".
export function getArtistInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}
