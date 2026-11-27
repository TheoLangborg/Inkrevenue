// ?typ= på studiosidan: studions egna knappar (till exempel på studions egen
// hemsida) väljer bokningstyp i formuläret och tar besökaren direkt dit.
//
//   /studio/royalkave?typ=konsultation  → Konsultation
//   /studio/royalkave?typ=tatuering     → Tatueringsbokning
//
// Engelska varianterna finns för studior med engelsk hemsida. Okänt värde =
// ingen parameter: formuläret börjar som vanligt och sidan scrollar inte.
const BOOKING_TYPE_BY_PARAM = new Map([
  ["konsultation", "consultation"],
  ["consultation", "consultation"],
  ["tatuering", "tattoo_session"],
  ["tattoo", "tattoo_session"]
]);

export function readBookingTypeParam(search = "") {
  const value = (new URLSearchParams(search).get("typ") || "").trim().toLowerCase();
  return BOOKING_TYPE_BY_PARAM.get(value) || null;
}

export function bookingTypeFromLocation() {
  if (typeof window === "undefined") return null;
  return readBookingTypeParam(window.location.search);
}

/**
 * Ska en ?typ=-länk scrolla ner till formuläret? Bara när besökaren faktiskt
 * klickade på länken. Vid omladdning eller bakåt ska besökaren stanna där hen
 * var. Till skillnad från biolänkarna gäller det varje klick, inte en gång per
 * flik: kunden kan trycka på studions konsultationsknapp, gå tillbaka och
 * sedan trycka på bokningsknappen.
 *
 * navigationType = PerformanceNavigationTiming.type ("navigate", "reload",
 * "back_forward"). Saknas det räknas besöket som ett klick.
 */
export function isBookingTypeLinkLanding({ search = "", navigationType = "" } = {}) {
  if (!readBookingTypeParam(search)) return false;
  return navigationType !== "reload" && navigationType !== "back_forward";
}
