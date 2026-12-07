import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js/pure";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { FormLegalLinks } from "./FormLegalLinks";
import { CustomSelect } from "./CustomSelect";
import { StudioImage } from "./StudioImage";
import {
  createPublicStudioLead,
  createStudioPaymentIntent,
  previewPublicStudioBooking,
  recordTryOnEvent
} from "../services/publicSiteApi";
import { useAbandonedFormDraft } from "../hooks/useAbandonedFormDraft";
import { getLeadSourceFromUrl, getTrackingPayload } from "../utils/tracking";
import {
  prepareLeadImageUpload,
  MAX_INSPIRATION_IMAGE_MB,
  MAX_INSPIRATION_IMAGES
} from "../utils/prepareLeadImageUpload";
import { canBookDirectly, resolveTimeStepNotice } from "../utils/leadFormBooking";
import { bookingTypeFromLocation } from "../utils/bookingTypeLink";
import {
  buildShowcaseArtists,
  cleanImageUrl,
  formatGuestPeriod,
  getArtistInitials,
  getLogoFit
} from "../utils/artistShowcase";
import { STUDIO_TIME_ZONE } from "../utils/campaignBanner";
import { useLanguage, useT } from "../i18n/LanguageContext";
import { CampaignBanner } from "./CampaignBanner";
import { LeadSentScreen } from "./LeadSentScreen";
import { ConsultationFirstModal } from "./ConsultationFirstModal";
import { AvatarTryOn } from "./AvatarTryOn";
import { TryOnLauncher } from "./TryOnLauncher";
import { ImageLightbox } from "./ImageLightbox";
import { hasTryOn } from "../utils/tryOn";
import { sv } from "../i18n/sv";
import { translateOptionLabel } from "../i18n/optionLabels";

// Sentinelvärde för "Annat" i stil-dropdownen. Väljs det byter formuläret till
// konsultation eftersom studion inte har en tidsberäkning för stilen.
const OTHER_STYLE_VALUE = "__other__";
const OTHER_PLACEMENT_VALUE = "__other_placement__";

// CRM:et märker varje fel som kommer ur inspirationsbilden med den här koden
// (createImageError i publicLeadUploadService). Koden — inte feltexten — är det
// som avgör om vi erbjuder kunden att skicka utan bilden.
const INSPIRATION_IMAGE_ERROR_CODE = "INSPIRATION_IMAGE_FAILED";

function isInspirationImageError(error) {
  return error?.code === INSPIRATION_IMAGE_ERROR_CODE;
}

/**
 * VIKTIGT om språk i det här formuläret:
 *
 * Etiketterna kunden läser översätts, men VÄRDENA som skickas till CRM:et är
 * alltid svenska. Backendens tidsberäkning (publicLeadBookingBotService) matchar
 * svenska nyckelord som delsträngar i stil- och storlekstexten — skickar vi
 * "Very small (up to 5 cm)" faller estimatet tyst tillbaka på fel tid.
 * Därför byggs värden alltid ur den svenska ordboken.
 */

// Reservlista om studion saknar konfigurerade modifierare/stilar, så att
// dropdownen aldrig blir tom.
function buildFallbackStyleOptions(tList) {
  const labels = tList("leadForm.fallbackStyles");
  return sv.leadForm.fallbackStyles.map((value, index) => ({
    label: labels[index] || value,
    value
  }));
}

// Bygger dropdown-alternativen från studions data. Föredrar styleOptions
// (modifierarnas labels från backend), faller tillbaka på studio.styles och
// därefter en reservlista.
function buildStyleOptions(studio, tList, language) {
  const fromModifiers = Array.isArray(studio?.styleOptions)
    ? studio.styleOptions
        .map((option) => {
          if (typeof option === "string") {
            const value = option.trim();
            return value ? { label: value, value } : null;
          }
          const value = String(option?.value || option?.label || "").trim();
          const label = String(option?.label || value).trim();
          if (!value) return null;
          // Etiketten översätts, värdet lämnas orört — se kommentaren överst.
          return {
            label: translateOptionLabel("style", option?.builtInKey, label || value, language),
            value
          };
        })
        .filter(Boolean)
    : [];

  if (fromModifiers.length > 0) return fromModifiers;

  const fromStyles = Array.isArray(studio?.styles)
    ? studio.styles
        .map((style) => String(style || "").trim())
        .filter(Boolean)
        .map((style) => ({ label: style, value: style }))
    : [];

  if (fromStyles.length > 0) return fromStyles;

  return buildFallbackStyleOptions(tList);
}

// Placeringar studion valt i sina bokningsregler. Saknas de får kunden skriva
// fritt som förut — ingen studio ska tvingas fylla i listan för att formuläret
// ska funka.
function buildPlacementOptions(studio, language) {
  const options = Array.isArray(studio?.placementOptions)
    ? studio.placementOptions
        .map((option) => {
          if (typeof option === "string") {
            const value = option.trim();
            return value ? { label: value, value } : null;
          }
          const value = String(option?.value || option?.label || "").trim();
          const label = String(option?.label || value).trim();
          if (!value) return null;
          // Etiketten översätts, värdet lämnas orört — se kommentaren överst.
          return {
            label: translateOptionLabel("placement", option?.builtInKey, label || value, language),
            value
          };
        })
        .filter(Boolean)
    : [];

  return options.length ? options : null;
}

const baseForm = {
  name: "",
  email: "",
  phone: "",
  bookingType: "tattoo_session",
  // "" = ingen preferens, studion fördelar som vanligt.
  preferredArtistId: "",
  tattooStyle: "",
  placement: "",
  size: "",
  budget: "",
  description: "",
  website: "",
  preferredSlots: [],
  requestedDurationMinutes: "",
  // Svaret på frågan om en konsultation först. null = inget svar ännu — frågan
  // har inget förval.
  wantsConsultationFirst: null
};

// ?typ= i adressen (studions egna knappar, se bookingTypeLink) väljer typen.
// Läses vid varje nollställning: formuläret nollställs också när studion
// laddats och efter en skickad förfrågan, och länkens val ska gälla även då.
function buildInitialForm() {
  return { ...baseForm, bookingType: bookingTypeFromLocation() || baseForm.bookingType };
}

// Gränsen i nivåtexten: "en timme", "2 timmar", "90 minuter". En prisregel,
// inte ett tidsestimat — formuläret lovar aldrig hur länge en tatuering tar.
function formatTierLimit(minutes, t) {
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return hours === 1 ? t("leadForm.tierLimitHour") : t("leadForm.tierLimitHours", { hours });
  }

  return t("leadForm.tierLimitMinutes", { minutes });
}

function createAvailabilityState(overrides = {}) {
  return { state: "idle", message: "", data: null, ...overrides };
}

function parseDateKey(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, amount) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return nextDate;
}

function getWeekStart(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function buildWeeks(availabilityData, { locale, weekdayLabels }) {
  const startDate = parseDateKey(availabilityData?.startDate);
  if (!startDate) return [];
  const availableDates = new Map(
    (availabilityData?.dates || []).map((d) => [d.date, d])
  );
  const daysToShow = Math.max(1, Number.parseInt(String(availabilityData?.days || ""), 10) || 1);
  const endDate = addDays(startDate, daysToShow - 1);
  const weeks = [];
  let weekCursor = getWeekStart(startDate);
  while (weekCursor <= endDate) {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekCursor, i);
      const key = formatDateKey(d);
      const entry = availableDates.get(key) || null;
      const inRange = d >= startDate && d <= endDate;
      days.push({
        key,
        date: key,
        dayNumber: d.getDate(),
        weekdayLabel: weekdayLabels[i],
        monthLabel: d.toLocaleDateString(locale, { day: "numeric", month: "short" }),
        inRange,
        slots: entry?.slots || [],
        isAvailable: inRange && (entry?.slots?.length || 0) > 0
      });
    }
    weeks.push({ key: formatDateKey(weekCursor), days });
    weekCursor = addDays(weekCursor, 7);
  }
  return weeks;
}

function buildSizeOptions(studio, t) {
  const thresholds = studio?.bookingFlow?.estimatorSummary?.sizeThresholds;
  if (!thresholds) return null;

  const { tinyMaxCentimeters, smallMaxCentimeters, mediumMaxCentimeters, largeMaxCentimeters } = thresholds;

  // Bygg storleks-tiers utifrån studions cm-trösklar (satta i bokningsreglerna).
  //
  // value = alltid den svenska texten. Backendens estimator matchar "mycket
  //   liten"/"mellanstor"/"extra stor" som delsträngar — översatta värden gör
  //   att tidsberäkningen tyst hamnar fel. Rör därför INTE sizeTiny m.fl. i
  //   i18n-filerna; det är de som bygger value.
  // label = kort namn ("Mycket liten"), det enda som får plats i den stängda
  //   väljaren i en tvåkolumnsrad.
  // meta = cm-intervallet, visas bredvid namnet i listan (desktop) och läggs
  //   till inom parentes i native <select> (mobil, där fältet är fullbrett).
  const options = [];
  const push = (key, cm, rangeKey) => {
    const vars = { cm };
    options.push({
      value: interpolateSwedish(key, vars),
      label: t(`leadForm.${key}Name`),
      meta: t(`leadForm.${rangeKey}`, vars),
      maxCm: rangeKey === "sizeRangeOver" ? Infinity : cm
    });
  };

  if (tinyMaxCentimeters > 0) {
    push("sizeTiny", tinyMaxCentimeters, "sizeRangeUpTo");
  }
  if (smallMaxCentimeters > 0 && smallMaxCentimeters > tinyMaxCentimeters) {
    push("sizeSmall", smallMaxCentimeters, "sizeRangeUpTo");
  }
  if (mediumMaxCentimeters > 0 && mediumMaxCentimeters > smallMaxCentimeters) {
    push("sizeMedium", mediumMaxCentimeters, "sizeRangeUpTo");
  }
  if (largeMaxCentimeters > 0 && largeMaxCentimeters > mediumMaxCentimeters) {
    push("sizeLarge", largeMaxCentimeters, "sizeRangeUpTo");
  }

  // Största tröskeln som finns blir undre gräns för "extra stor".
  const largestThreshold = [largeMaxCentimeters, mediumMaxCentimeters, smallMaxCentimeters, tinyMaxCentimeters]
    .find((cm) => cm > 0);

  if (largestThreshold) {
    push("sizeExtra", largestThreshold, "sizeRangeOver");
  } else {
    options.push({
      value: sv.leadForm.sizeExtraNoThreshold,
      label: t("leadForm.sizeExtraName"),
      meta: t("leadForm.sizeRangeNoThreshold")
    });
  }

  return options.length >= 2 ? options : null;
}

// Samma {{cm}}-interpolation som t(), men alltid mot den svenska ordboken —
// används för värden som måste förbli svenska oavsett gränssnittsspråk.
function interpolateSwedish(key, vars) {
  return String(sv.leadForm[key] || "").replace(/\{\{(\w+)\}\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

function hasEnoughDetailsForCalendar(formData) {
  if (formData.bookingType === "consultation") {
    return Boolean(String(formData.description || "").trim());
  }
  return Boolean(
    String(formData.tattooStyle || "").trim() &&
      String(formData.placement || "").trim() &&
      String(formData.size || "").trim() &&
      String(formData.description || "").trim()
  );
}

// Stil, placering och storlek göms när kunden byter till konsultation, men de
// ligger kvar i state så att ett byte tillbaka inte tömmer fälten. Allt som
// LÄMNAR formuläret måste därför läsa detaljerna härifrån — annars följer
// värden kunden övergav med i submit och tidsätter konsultationen efter en
// storlek som inte längre gäller.
function getLeadDetailFields(formData) {
  const isConsultation = formData.bookingType === "consultation";

  return {
    tattooStyle: isConsultation ? "" : formData.tattooStyle,
    placement: isConsultation ? "" : formData.placement,
    size: isConsultation ? "" : formData.size
  };
}

// Förhandsvisningen kostar ett anrop per körning och har ett eget tak per minut
// i backenden (punkt 9). Strukturerade fält byts med ett klick och ska kännas
// direkt; beskrivningen skrivs tecken för tecken och tål att vänta längre.
const PREVIEW_DEBOUNCE_MS = 300;
const DESCRIPTION_PREVIEW_DEBOUNCE_MS = 800;

const PREVIEW_PAYLOAD_FIELDS = [
  "bookingType",
  // Den valda tatueraren avgör vilka luckor som ritas (bara hens tider), så ett
  // byte måste hämta om kalendern.
  "preferredArtistId",
  "tattooStyle",
  "placement",
  "size",
  "budget",
  "description"
];

function sameLeadPreviewPayload(a, b) {
  return PREVIEW_PAYLOAD_FIELDS.every(
    (field) => String(a?.[field] ?? "") === String(b?.[field] ?? "")
  );
}

function clearRequestedTimeSelection(currentFormData, requestedDurationMinutes = "") {
  return {
    ...currentFormData,
    preferredSlots: [],
    requestedDurationMinutes: String(requestedDurationMinutes || "")
  };
}

function computeFieldError(name, formData, t) {
  const isConsultation = formData.bookingType === "consultation";
  switch (name) {
    case "tattooStyle":
      if (isConsultation) return "";
      return !formData.tattooStyle.trim() ? t("leadForm.errorStyle") : "";
    case "placement":
      if (isConsultation) return "";
      return !formData.placement.trim() ? t("leadForm.errorPlacement") : "";
    case "size":
      if (isConsultation) return "";
      return !formData.size.trim() ? t("leadForm.errorSize") : "";
    case "description":
      return !formData.description.trim()
        ? isConsultation
          ? t("leadForm.errorDescriptionConsultation")
          : t("leadForm.errorDescriptionTattoo")
        : "";
    case "name":
      return formData.name.trim().length < 2 ? t("leadForm.errorName") : "";
    case "email":
      if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        return t("leadForm.errorEmail");
      }
      return "";
    case "phone":
      // Telefon är obligatoriskt: studion måste kunna nå kunden även utan e-post.
      // Samma regel som servern (publicSiteService, normalizePublicLeadPayload).
      return formData.phone.replace(/\D+/g, "").length < 7 ? t("leadForm.errorPhone") : "";
    default:
      return "";
  }
}

const STEP_TATTOO_FIELDS = ["tattooStyle", "placement", "size", "description"];
const STEP_CONTACT_FIELDS = ["name", "email", "phone"];

// --- PaymentStep: Stripe-kortformulär, renderas inne i <Elements> ---
function PaymentStep({ amountSek, paymentIntentId, onConfirmed, onCancel, submitting }) {
  const t = useT();
  const stripe = useStripe();
  const elements = useElements();
  const [payError, setPayError] = useState("");
  const [paying, setPaying] = useState(false);

  async function handlePay() {
    if (!stripe || !elements || paying || submitting) return;
    setPaying(true);
    setPayError("");

    // Inget `return_url`, och det är avsiktligt: PaymentIntenten skapas med en
    // låst metodlista (BOOKING_PAYMENT_METHOD_TYPES i tattoo-crm:s
    // stripeConnectService.js) som bara innehåller kort, och kortets 3D Secure
    // körs i en modal — aldrig som en omdirigering. Öppnas listan för Klarna,
    // Swish eller något annat omdirigerande betalsätt kastar Stripe.js
    // "You must provide a return_url" rakt in i setPayError här nedanför, och
    // kunden kan inte betala alls. Då krävs `confirmParams: { return_url }`
    // OCH en returväg som läser `payment_intent` ur query-strängen och kör
    // registerPaidLead — bara det ena räcker inte.
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required"
    });

    if (error) {
      setPayError(error.message || t("leadForm.payFailed"));
      setPaying(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      try {
        await onConfirmed(paymentIntent.id);
      } catch {
        setPaying(false);
      }
    } else {
      setPayError(t("leadForm.payUnconfirmed"));
      setPaying(false);
    }
  }

  return (
    <div className="form-payment-step">
      <div className="form-payment-step-header">
        <strong>{t("leadForm.payHeading", { amount: amountSek })}</strong>
        <span>{t("leadForm.paySecure")}</span>
      </div>
      <PaymentElement />
      {payError ? <p className="form-payment-step-error">{payError}</p> : null}
      <div className="form-payment-step-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={paying || submitting}
        >
          {t("common.back")}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handlePay}
          disabled={!stripe || paying || submitting}
        >
          {paying || submitting
            ? t("leadForm.payProcessing")
            : t("leadForm.payButton", { amount: amountSek })}
        </button>
      </div>
    </div>
  );
}

export function StudioLeadFormEnhanced({
  studio,
  titleText = "",
  introText = "",
  successPreviewText = "",
  previewMode = false,
  // Sätts BARA av /studio-preview/<slug> på marknadssajten, som finns just för
  // att testa formuläret mot en riktig studio i CRM. Alla andra
  // förhandsvisningar ska vara läsbara, inte skarpa.
  allowPreviewSubmit = false,
  // "Boka hos …" i sektionen med tatuerarna (ArtistShowcase). `nonce` gör att
  // samma artist kan väljas igen efter att kunden bytt i formuläret.
  artistRequest = null,
  // Formuläret äger valet; sidan får veta det för att markera kortet som valt.
  onPreferredArtistChange = null,
  // Kunden kommer inte förbi första steget utan en bild. true gäller båda
  // bokningstyperna; en lista gäller bara de typerna, t.ex. ["tattoo_session"]
  // när en konsultation ska gå att boka utan bild. Spärren sitter bara här:
  // kan servern inte spara bilden finns "Skicka utan bild" kvar med flit,
  // annars sitter en kund som redan betalat depositionen fast.
  requireInspirationImage = false
}) {
  const { t, tList, locale, language } = useLanguage();
  const [formData, setFormData] = useState(() => buildInitialForm());
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [availability, setAvailability] = useState(() => createAvailabilityState());
  const [visibleWeekIndex, setVisibleWeekIndex] = useState(0);
  // Kundens bilder, färdigbehandlade i den ordning de valdes (högst
  // MAX_INSPIRATION_IMAGES). Varje post har ett eget id för listnyckeln.
  const [inspirationImages, setInspirationImages] = useState([]);
  // Bilden som visas i full storlek (ImageLightbox). Försvinner bilden ur listan
  // stängs vyn av sig själv.
  const [viewedImageId, setViewedImageId] = useState(null);
  const viewedImage = inspirationImages.find((image) => image.id === viewedImageId) || null;
  // null, eller { current, total } medan bilderna bearbetas en i taget.
  const [imageProcessing, setImageProcessing] = useState(null);
  // Ett meddelande per bild som inte gick att använda. Övriga bilder läggs till
  // ändå, så ett fel på en av fem kastar inte bort de fyra andra.
  const [imageErrors, setImageErrors] = useState([]);
  // Sätts när servern svarade att det var inspirationsbilden som fällde
  // inskickningen. Texten lovar att kunden kan försöka igen utan bild — och
  // steg 1, där bilden väljs, är oåtkomligt efter en betalning (Tillbaka-knappen
  // är dold). Utan den här knappen fanns ingen väg vidare alls.
  const [imageUploadRejected, setImageUploadRejected] = useState(false);
  // Kunden har försökt gå vidare utan bild när bilden krävs. En egen flagga i
  // stället för imageErrors: meddelandet ska försvinna när kunden byter till en
  // typ där bilden är valfri, medan ett fel från bearbetningen ska stå kvar.
  const [imageMissingShown, setImageMissingShown] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [consultationPromptOpen, setConsultationPromptOpen] = useState(false);
  const [touched, setTouched] = useState(new Set());
  // Sätts när kunden valde "Annat" i stil-dropdownen och vi därför bytte till
  // konsultation, så vi kan förklara varför för kunden.
  const [styleFellBackToConsultation, setStyleFellBackToConsultation] = useState(false);

  const styleOptions = useMemo(
    () => buildStyleOptions(studio, tList, language),
    [studio, tList, language]
  );
  // Stil-listan för dropdownen: studions stilar + ett "Annat" längst ner som
  // växlar till konsultation.
  const styleSelectOptions = useMemo(
    () => [
      ...styleOptions.map((option) => ({ label: option.label, value: option.value })),
      { label: t("leadForm.otherStyle"), value: OTHER_STYLE_VALUE, isOther: true }
    ],
    [styleOptions, t]
  );

  // Placeringar: dropdown när studion listat sina, annars fritext. "Annat" byter
  // till fritext utan att växla bokningstyp — placeringen påverkar bara ett
  // eventuellt tidspåslag, inte om tiden går att beräkna.
  const placementOptions = useMemo(
    () => buildPlacementOptions(studio, language),
    [studio, language]
  );
  const [showCustomPlacement, setShowCustomPlacement] = useState(false);
  const placementSelectOptions = useMemo(
    () =>
      placementOptions
        ? [
            ...placementOptions.map((option) => ({
              label: option.label,
              value: option.value
            })),
            { label: t("leadForm.otherPlacement"), value: OTHER_PLACEMENT_VALUE, isOther: true }
          ]
        : [],
    [placementOptions, t]
  );

  // Tom lista = studion har inte slagit på valet (eller saknar artister som tar
  // bokningar) — då renderas inget fält alls. Värdet som skickas är artistens id.
  const artistChoices = useMemo(() => buildShowcaseArtists(studio?.artistOptions), [studio]);
  // "Ingen preferens" = studion väljer, så kortet bär studions logga. Saknas den
  // blir det ikonen.
  const studioLogoUrl = cleanImageUrl(studio?.logoUrl);
  const [studioLogoFit, setStudioLogoFit] = useState("fill");
  // Läses både på onLoad och via ref: en bild som redan fanns i cachen kan ha
  // laddat innan React kopplade på onLoad.
  const measureStudioLogo = useCallback((img) => {
    if (img?.complete && img.naturalWidth) {
      setStudioLogoFit(getLogoFit(img.naturalWidth, img.naturalHeight));
    }
  }, []);

  function handlePlacementChange(event) {
    const { value } = event.target;
    if (value === OTHER_PLACEMENT_VALUE) {
      setShowCustomPlacement(true);
      setFormData((current) => ({ ...current, placement: "" }));
      return;
    }
    setShowCustomPlacement(false);
    setFormData((current) => ({ ...current, placement: value }));
  }

  // Stripe Connect state
  const [stripePromise, setStripePromise] = useState(null);
  const [paymentIntentClientSecret, setPaymentIntentClientSecret] = useState(null);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  const [paymentReady, setPaymentReady] = useState(false); // true after PaymentIntent created
  // Beloppet som FAKTISKT ligger på PaymentIntenten, enligt servern. Sidladdningens
  // siffra är en förutsägelse: ändrar studion sin deposition medan kunden fyller i
  // formuläret räknar servern om beloppet, och det är servern som bestämmer vad som
  // dras. Kortsteget och kvittensen ska säga samma sak som kortet debiteras.
  const [chargedAmountSek, setChargedAmountSek] = useState(null);
  // Kvittensen som ersätter formuläret efter skickad förfrågan (LeadSentScreen).
  // paid = { amountSek, studioName } när depositionen betalades i samma flöde.
  const [sentRequest, setSentRequest] = useState(null);
  // Sätts när Stripe-betalningen gått igenom men lead-POST:en misslyckades.
  // Kunden är då redan debiterad, så nästa försök MÅSTE gå med samma
  // paymentIntentId. Nollades det här (som tidigare) hamnade kunden tillbaka på
  // "Betala"-knappen, som skapar en NY PaymentIntent — och drar pengarna igen.
  // Backenden dedupar på paymentRecord.paymentIntentId, så ett omförsök med
  // samma id är ofarligt även om det första försöket hann skriva leadet.
  const [paidPaymentIntentId, setPaidPaymentIntentId] = useState(null);

  // Slugen avgör om det finns en studio att skicka TILL. previewMode avgör om
  // den här sidan FÅR skicka. CRM:ets live-preview renderas mot en riktig slug,
  // så utan den andra halvan kan studion som tittar på sin egen sida skapa ett
  // skarpt lead — och med Stripe Connect på hamna i ett riktigt kortformulär
  // mot sitt eget konto.
  const hasStudioSlug = Boolean(studio?.slug);
  const canSubmit = hasStudioSlug && (!previewMode || allowPreviewSubmit);
  // Kundens kryss i "påminn mig". Utkastet sparas ändå, eftersom betalningen
  // behöver det (se draftId vid createStudioPaymentIntent), men påminnelser
  // per mejl eller SMS kräver samtycke i förväg (MFL 19 §).
  const [reminderConsent, setReminderConsent] = useState(false);
  // Kundens kryss i "studion får skicka erbjudanden". Frivilligt och okryssat:
  // reklam per mejl eller sms kräver samtycke i förväg (MFL 19 §). CRM:et
  // sparar när samtycket gavs.
  const [offersConsent, setOffersConsent] = useState(false);
  const fileInputRef = useRef(null);
  const imageIdRef = useRef(0);
  // Storleken som provningen fyllde i senast (fillSizeFromTryOn).
  const tryOnSizeRef = useRef("");
  const previewRequestIdRef = useRef(0);
  // Punkt 9: förhandsvisningen har ett tak per minut, och varje anrop kör
  // bokningsreglerna hos studion. Skicka därför aldrig samma frågeställning två
  // gånger, och håll koll på om det finns ett tidigare svar att falla tillbaka på.
  const lastPreviewPayloadRef = useRef(null);
  const lastPreviewDataRef = useRef(null);
  const formTopRef = useRef(null);
  const bookingFlow = studio?.bookingFlow;
  // Kalendern hänger på slugen, inte på inskickningen: förhandsvisningen ska
  // visa tidssteget precis som kunden ser det — den ska bara inte kunna boka.
  const canShowCalendar = Boolean(hasStudioSlug && bookingFlow?.enabled);

  const steps = useMemo(() => {
    return [
      { id: "tattoo", label: t("leadForm.stepTattooLabel"), heading: t("leadForm.stepTattooHeading") },
      ...(canShowCalendar
        ? [{ id: "time", label: t("leadForm.stepTimeLabel"), heading: t("leadForm.stepTimeHeading") }]
        : []),
      { id: "contact", label: t("leadForm.stepContactLabel"), heading: t("leadForm.stepContactHeading") }
    ];
  }, [canShowCalendar, t]);

  // Ladda Stripe.js om studion har ett aktivt Connect-konto
  useEffect(() => {
    const pk = studio?.payment?.stripePublishableKey;
    const accountId = studio?.payment?.stripeConnectAccountId;
    if (pk && accountId && !stripePromise) {
      setStripePromise(loadStripe(pk, { stripeAccount: accountId }));
    }
  }, [studio?.payment?.stripePublishableKey, studio?.payment?.stripeConnectAccountId]);

  // needsPayment definieras längre ner — den beror på requiresTimeSelection.

  const bookingTypeForPrepayment = formData.bookingType || "tattoo_session";

  // Vad DEN HÄR bokningstypen kostar i förskott.
  //
  // Studion väljer sort (deposition ELLER bokningsavgift), omfattning
  // (tatuering / konsultation / båda) och kan sätta ett eget belopp för
  // konsultationen. Servern räknar ut resultatet med samma funktion som
  // bokningen och betalvägen använder (resolveCustomerPrepaymentSek) och skickar
  // det per bokningstyp. Formuläret ska ALDRIG härleda det ur flaggorna själv —
  // det var precis så konsultationen kunde debiteras en deposition som bokningen
  // sedan sa "krävs inte" om.
  const prepayment = useMemo(() => {
    const payment = studio?.payment;
    if (!payment) return { kind: null, amountSek: 0 };

    const fromServer = payment.prepaymentByBookingType?.[bookingTypeForPrepayment];
    if (fromServer) {
      return { kind: fromServer.kind || null, amountSek: fromServer.amountSek || 0 };
    }

    // Fallback för en backend som ännu inte skickar kartan (repona deployas var
    // för sig). Speglar det gamla beteendet plus typregeln: depositionen gällde
    // aldrig konsultationer.
    if (payment.depositRequired && bookingTypeForPrepayment !== "consultation") {
      return { kind: "deposit", amountSek: payment.depositAmountSek || 0 };
    }
    if (payment.bookingFeeEnabled) {
      return { kind: "booking_fee", amountSek: payment.bookingFeeAmountSek || 0 };
    }
    return { kind: null, amountSek: 0 };
  }, [studio?.payment, bookingTypeForPrepayment]);

  function getPaymentAmount() {
    return prepayment.amountSek || 0;
  }

  // Finns det en PaymentIntent gäller dess belopp. Före den finns är förutsägelsen
  // det enda vi har — och det är också den knappen som SKAPAR intenten.
  function getChargedAmount() {
    return typeof chargedAmountSek === "number" ? chargedAmountSek : getPaymentAmount();
  }

  const hasEnoughDetails = useMemo(() => hasEnoughDetailsForCalendar(formData), [formData]);
  // Krävs bilden för den bokningstyp kunden har valt just nu?
  const imageRequired =
    requireInspirationImage === true ||
    (Array.isArray(requireInspirationImage) &&
      requireInspirationImage.includes(formData.bookingType));
  // Under bearbetningen är bilden på väg — "Bearbetar bilden..." står redan
  // ovanför knappen. Ett fel från bearbetningen säger mer än "bifoga en bild",
  // så det går före.
  const showImageMissing =
    imageRequired &&
    imageMissingShown &&
    !inspirationImages.length &&
    !imageProcessing &&
    !imageErrors.length;
  const draftPayload = useMemo(
    () => ({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      bookingType: formData.bookingType,
      preferredArtistId: formData.preferredArtistId,
      ...getLeadDetailFields(formData),
      budget: formData.budget,
      description: formData.description,
      preferredSlots: formData.preferredSlots,
      preferredStartTime: formData.preferredSlots?.[0]?.startTime || "",
      preferredEndTime: formData.preferredSlots?.[0]?.endTime || "",
      requestedDurationMinutes: formData.requestedDurationMinutes,
      wantsConsultationFirst: formData.wantsConsultationFirst,
      // Betyder "har fått informationen" (FormLegalLinks vid knappen), inte ett
      // samtycke. Behandlingen bygger på att kunden själv begär en bokning.
      privacyConsent: true,
      marketingConsent: false,
      reminderConsent,
      website: formData.website
    }),
    [formData, reminderConsent]
  );
  const { draftId, clearDraft } = useAbandonedFormDraft({
    type: "studio_lead",
    studioSlug: studio?.slug || "",
    payload: draftPayload,
    enabled: canSubmit
  });
  const isCheckingAvailability = Boolean(
    canShowCalendar && hasEnoughDetails && availability.state === "loading"
  );
  const weekdayLabels = useMemo(() => tList("leadForm.weekdays"), [tList]);
  const weeks = useMemo(
    () => buildWeeks(availability.data, { locale, weekdayLabels }),
    [availability.data, locale, weekdayLabels]
  );
  const visibleWeek = useMemo(
    () => weeks[visibleWeekIndex] || null,
    [weeks, visibleWeekIndex]
  );
  const hasAvailableSlots = useMemo(
    () => weeks.some((w) => w.days.some((d) => d.slots.length > 0)),
    [weeks]
  );
  // Läs eligibility ur svaret, inte ur availability.state. Med "success" i
  // villkoret slocknade grinden vid varje omhämtning: knappen gick från "Gå
  // till betalning" till "Skicka förfrågan" och rutan skrev "du betalar inget
  // nu" trots vald tid — och den kunden slapp ifrån depositionen.
  //
  // "stale" är undantaget (granskning 4 punkt 2) — se canBookDirectly för hela
  // motiveringen: luckorna som står kvar efter ett misslyckat omhämtningsförsök
  // är dimensionerade av det GAMLA estimatet, medan inskicket bär den nya
  // beskrivningen. Grinden bor i utils för att gå att köra som test.
  const requiresTimeSelection = canBookDirectly({
    canShowCalendar,
    hasEnoughDetails,
    availabilityState: availability.state,
    eligibleForDirectBooking: availability.data?.eligibleForDirectBooking,
    hasSlots: hasAvailableSlots
  });
  // Granskning 4 punkt 3: vilken förklaring tidssteget ska visa. Utan den här
  // blev steget helt tomt så fort kalendern saknade luckor. Logiken ligger i
  // utils för att gå att köra som test.
  const timeStepNotice = resolveTimeStepNotice({
    availabilityState: availability.state,
    hasSlots: hasAvailableSlots,
    eligibleForDirectBooking: availability.data?.eligibleForDirectBooking
  });

  // Punkt 12: ta bara betalt när en tid faktiskt bokas. Backenden skapar bara en
  // bokning när bokningsreglerna landar i ready_to_schedule OCH förfrågan bär ett
  // tidsfönster (publicLeadBookingBotService.js). Går ingen direktbokning —
  // manuell granskning, avstängt bokningsflöde eller ingen vald tid — tas ingen
  // betalning: förfrågan landar som en vanlig lead och studion begär
  // depositionen när de bekräftar tiden.
  const prepaymentConfigured = Boolean(prepayment.kind);
  const willBookDirectly = Boolean(
    requiresTimeSelection && (formData.preferredSlots?.length || 0) > 0
  );
  const needsPayment = Boolean(
    studio?.payment?.stripeConnectReady && prepaymentConfigured && willBookDirectly
  );

  // Betallänken: studion bokar tiden själv och kunden betalar via en länk.
  // Betalrutan säger då att länken kommer, med båda nivåerna om studion har
  // två. Allt ur serverns svar (buildPublicPaymentInfo) — formuläret räknar
  // inga belopp själv.
  const paymentLinkMode = Boolean(studio?.payment?.paymentLinkEnabled) && !needsPayment;
  const prepaymentTiers =
    bookingTypeForPrepayment === "tattoo_session" ? studio?.payment?.prepaymentTiers || null : null;
  const consultationIsFree =
    paymentLinkMode &&
    bookingTypeForPrepayment === "consultation" &&
    !prepaymentConfigured &&
    Boolean(studio?.payment?.prepaymentByBookingType?.tattoo_session?.kind);
  const consultationFirstMinutes =
    formData.bookingType === "tattoo_session" ? Number(studio?.consultationFirst?.minutes) || 0 : 0;
  // Av- och ombokningsreglerna för den valda bokningstypen, på formulärets språk.
  // Texten byggs av servern (bookingPolicy.js i CRM:et) — här visas den bara.
  const bookingPolicyLines = useMemo(() => {
    const lines = studio?.bookingPolicy?.byBookingType?.[bookingTypeForPrepayment];
    const forLanguage = lines?.[language] || lines?.sv;
    return Array.isArray(forLanguage) ? forLanguage : [];
  }, [studio?.bookingPolicy, bookingTypeForPrepayment, language]);

  useEffect(() => {
    previewRequestIdRef.current += 1;
    lastPreviewPayloadRef.current = null;
    lastPreviewDataRef.current = null;
    setFormData(buildInitialForm());
    setStatus({ state: "idle", message: "" });
    setAvailability(createAvailabilityState());
    setVisibleWeekIndex(0);
    setInspirationImages([]);
    setImageErrors([]);
    setCurrentStep(0);
    setTouched(new Set());
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [studio?.slug]);

  useEffect(() => {
    previewRequestIdRef.current += 1;
    if (!canShowCalendar) {
      lastPreviewPayloadRef.current = null;
      lastPreviewDataRef.current = null;
      setAvailability(createAvailabilityState());
      setVisibleWeekIndex(0);
      return;
    }
    if (!hasEnoughDetails) {
      lastPreviewPayloadRef.current = null;
      lastPreviewDataRef.current = null;
      setAvailability(createAvailabilityState());
      setVisibleWeekIndex(0);
      setFormData((current) => clearRequestedTimeSelection(current));
      return;
    }

    const payload = {
      bookingType: formData.bookingType,
      preferredArtistId: formData.preferredArtistId,
      ...getLeadDetailFields(formData),
      budget: formData.budget,
      description: formData.description
    };
    const previousPayload = lastPreviewPayloadRef.current;

    // Samma frågeställning som sist ger samma svar. Effekten körs om på fler
    // saker än vad estimatet faktiskt beror på (t.ex. språkbyte), och varje
    // överflödigt anrop äter av taket per minut.
    if (previousPayload && sameLeadPreviewPayload(previousPayload, payload)) {
      // Ingen ny hämtning behövs — men körningen som satte "loading" är redan
      // avlivad av sin egen cleanup, så det finns varken timer eller anrop kvar
      // som kan ta oss ur det läget. Ändrar kunden ett fält och ångrar sig innan
      // debouncen löpt ut hamnar vi här, och utan återställningen fastnar
      // formuläret i "Kontrollerar tillgänglighet…" med "Nästa" utgråad för
      // gott. Refen pekar bara på en payload vars svar faktiskt användes (se
      // cleanupen), så lastPreviewDataRef hör ihop med just den här payloaden.
      setAvailability((current) =>
        current.state === "loading"
          ? createAvailabilityState({ state: "success", data: lastPreviewDataRef.current })
          : current
      );
      return;
    }

    // Ändras BARA beskrivningen skriver kunden — vänta längre. Ändras ett
    // strukturerat fält (typ, storlek, placering) är det ett klick, och där
    // ska kalendern uppdateras direkt.
    const debounceMs =
      previousPayload &&
      sameLeadPreviewPayload(
        { ...previousPayload, description: "" },
        { ...payload, description: "" }
      )
        ? DESCRIPTION_PREVIEW_DEBOUNCE_MS
        : PREVIEW_DEBOUNCE_MS;

    // Punkt 7: gå till "loading" redan när debounce-timern startar, inte när
    // anropet går. Under debouncen (300 ms för strukturerade fält, 800 ms efter
    // en ändring i beskrivningen) låg läget annars kvar på "idle", och då var
    // både isCheckingAvailability och requiresTimeSelection false: två snabba
    // klick på "Nästa" tog kunden till kontaktsteget utan att kalendern ritats,
    // förfrågan gick in utan tid och direktbokningen föll tyst bort.
    setAvailability((current) =>
      createAvailabilityState({
        state: "loading",
        message: t("leadForm.checkingAvailability"),
        // Behåll förra svaret. Nollades det föll requiresTimeSelection till
        // false mitt i flödet, och då slog både steg 2-spärren och
        // betalgrinden om utan att något faktiskt hade ändrats.
        data: current.data
      })
    );

    let active = true;
    let applied = false;
    const timeoutId = setTimeout(() => {
      lastPreviewPayloadRef.current = payload;
      previewPublicStudioBooking(studio.slug, payload)
        .then((response) => {
          if (!active) return;
          applied = true;
          lastPreviewDataRef.current = response;
          setAvailability(createAvailabilityState({ state: "success", data: response }));
          setVisibleWeekIndex(0);
          setFormData((current) => {
            // A changed estimate resizes every slot. Keeping a selection whose
            // startTime survived but whose endTime came from the previous
            // estimate submitted a window with the wrong length, and the
            // backend then sent the request to manual review for a duration
            // mismatch. Re-read the kept selection from the fresh response so
            // endTime, durationMinutes and label all come from this estimate.
            const freshSlotsByStartTime = new Map(
              (response?.dates || []).flatMap((d) =>
                (d.slots || []).map((slot) => [slot.startTime, slot])
              )
            );
            const stillValid = (current.preferredSlots || [])
              .map((slot) => freshSlotsByStartTime.get(slot.startTime))
              .filter(Boolean)
              .map((slot) => ({
                startTime: slot.startTime,
                endTime: slot.endTime,
                durationMinutes: slot.durationMinutes,
                label: slot.label
              }));
            return {
              ...current,
              preferredSlots: stillValid,
              requestedDurationMinutes: String(
                stillValid[0]?.durationMinutes ||
                  response?.suggestedDurationMinutes ||
                  current.requestedDurationMinutes ||
                  ""
              )
            };
          });
        })
        .catch((error) => {
          if (!active) return;
          applied = true;
          // Ett misslyckat anrop ska kunna göras om — annars hoppas nästa
          // körning över som "samma payload".
          lastPreviewPayloadRef.current = null;

          const previousData = lastPreviewDataRef.current;

          // Punkt 9: ett 429 (eller vilket nätverksfel som helst) slog ut hela
          // tidssteget — kalendern försvann och kunden stod med ett rött fel
          // och ingen väg vidare. Finns ett tidigare svar behålls det: kalendern
          // står kvar och kunden väljer om på ett klick.
          //
          // Urvalet måste ändå bort. Beskrivningen påverkar estimatet
          // (publicLeadBookingBotService.js), så en tid som var rätt längd före
          // ändringen kan vara fel längd efter den — och backenden skickar då
          // förfrågan till manuell granskning EFTER att depositionen dragits.
          // Behåll hellre kalendern än tiden.
          setAvailability(
            previousData
              ? createAvailabilityState({
                  state: "stale",
                  message: t("leadForm.availabilityStale"),
                  data: previousData
                })
              : createAvailabilityState({
                  state: "error",
                  message: error.message || t("leadForm.availabilityError")
                })
          );
          setFormData((current) => clearRequestedTimeSelection(current));
        });
    }, debounceMs);
    return () => {
      active = false;
      clearTimeout(timeoutId);
      // Hann anropet gå i väg men svaret kastas (active === false)? Då får
      // dedupen inte tro att payloaden redan är hämtad. Annars: kunden ändrar
      // ett fält och ångrar sig — nästa körning hoppar över som "samma
      // payload", ingen timer och inget anrop finns kvar, och availability
      // för alltid kvar i "loading" med "Nästa" utgråad. Har timern inte
      // hunnit fyra av pekar refen fortfarande på förra payloaden och rörs inte.
      if (!applied && lastPreviewPayloadRef.current === payload) {
        lastPreviewPayloadRef.current = null;
      }
    };
  }, [
    canShowCalendar,
    hasEnoughDetails,
    studio?.slug,
    // Typbytet ändrar både vilka detaljer som skickas och hur lång tiden blir,
    // så förhandsvisningen måste hämtas om.
    formData.bookingType,
    formData.preferredArtistId,
    formData.tattooStyle,
    formData.placement,
    formData.size,
    formData.budget,
    formData.description,
    t
  ]);


  // "Boka hos …" i sektionen med tatuerarna. Körs bara när en ny begäran kommer
  // (nonce), inte när artistlistan eller betalläget ändras.
  useEffect(() => {
    if (!artistRequest) return;

    const isKnownChoice =
      artistRequest.id === "" || artistChoices.some((artist) => artist.id === artistRequest.id);
    // Har betalningen startat hör den valda tiden ihop med kortet. En annan
    // artist har andra luckor, och en tid som inte finns hos henne faller efter
    // att pengarna dragits — då står valet kvar och kunden hamnar där hon var.
    const paymentStarted = Boolean(paidPaymentIntentId || paymentReady);

    if (isKnownChoice && !paymentStarted) {
      setFormData((current) => ({ ...current, preferredArtistId: artistRequest.id }));
      // Väljaren bor i första steget. Står kunden längre fram syns bytet inte,
      // och tiderna i tidssteget hämtas om för den nya artisten ändå.
      setCurrentStep(0);
    }

    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artistRequest?.nonce]);

  useEffect(() => {
    onPreferredArtistChange?.(formData.preferredArtistId);
  }, [formData.preferredArtistId, onPreferredArtistChange]);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  // Stil väljs i en dropdown. Väljer kunden "Annat" (stilen finns inte hos
  // studion) byter vi till konsultation eftersom det inte går att tidsberäkna,
  // och visar en förklaring. Annars sätts stilen som vanligt.
  function handleStyleChange(event) {
    const { value } = event.target;
    if (value === OTHER_STYLE_VALUE) {
      setFormData((current) => ({
        ...current,
        bookingType: "consultation",
        tattooStyle: ""
      }));
      setStyleFellBackToConsultation(true);
      setTouched(new Set());
      return;
    }
    setStyleFellBackToConsultation(false);
    setFormData((current) => ({ ...current, tattooStyle: value }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => new Set([...prev, name]));
  }

  function getFieldError(name) {
    if (!touched.has(name)) return "";
    return computeFieldError(name, formData, t);
  }

  function handleSlotToggle(slot) {
    setFormData((current) => {
      const already = (current.preferredSlots || []).some((s) => s.startTime === slot.startTime);
      // Direct booking = single selection; toggling a selected slot deselects it
      const next = already
        ? []
        : [{ startTime: slot.startTime, endTime: slot.endTime, durationMinutes: slot.durationMinutes, label: slot.label }];
      return {
        ...current,
        preferredSlots: next,
        requestedDurationMinutes: String(slot.durationMinutes || current.requestedDurationMinutes || "")
      };
    });
  }

  async function handleImageChange(event) {
    const files = Array.from(event.target.files || []);
    // Väljaren töms direkt: bilderna samlas i listan nedanför, och samma fil ska
    // gå att välja igen efter att den tagits bort.
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (!files.length) return;
    await addImageFiles(files);
  }

  // source "tryon": bilderna från provningen på kroppen (TryOnLauncher). En ny
  // provning ersätter den förra, så att samma provning inte bifogas två gånger.
  async function addImageFiles(files, source = "") {
    setImageErrors([]);
    setImageUploadRejected(false);

    const keptCount = source
      ? inspirationImages.filter((image) => image.source !== source).length
      : inspirationImages.length;
    const room = Math.max(0, MAX_INSPIRATION_IMAGES - keptCount);
    const accepted = files.slice(0, room);
    const errors =
      files.length > accepted.length
        ? [t("leadForm.imageLimitReached", { max: MAX_INSPIRATION_IMAGES })]
        : [];
    const prepared = [];

    // En i taget, inte parallellt: varje original avkodas i full storlek, och
    // fem 20 MB-bilder samtidigt räcker för att få en telefon att döda fliken.
    for (const [index, file] of accepted.entries()) {
      setImageProcessing({ current: index + 1, total: accepted.length });
      try {
        const preparedImage = await prepareLeadImageUpload(file, t);
        imageIdRef.current += 1;
        prepared.push({ ...preparedImage, id: imageIdRef.current, source });
      } catch (error) {
        const message = error.message || t("leadForm.imageError");
        errors.push(accepted.length > 1 ? `${file.name}: ${message}` : message);
      }
    }

    setImageProcessing(null);
    if (prepared.length) {
      setInspirationImages((current) =>
        [...(source ? current.filter((image) => image.source !== source) : current), ...prepared].slice(
          0,
          MAX_INSPIRATION_IMAGES
        )
      );
    }
    setImageErrors(errors);
  }

  // Storleken från provningen på 360°-modellen fyller i Storlek. Det kunden själv har valt ändras inte.
  function fillSizeFromTryOn(cm) {
    const options = buildSizeOptions(studio, t);
    const size = options
      ? options.find((option) => cm <= option.maxCm)?.value
      : `${Math.round(cm)} cm`;
    if (!size) return;
    const filledBefore = tryOnSizeRef.current;
    tryOnSizeRef.current = size;
    setFormData((current) =>
      current.size && current.size !== filledBefore ? current : { ...current, size }
    );
  }

  function handleRemoveImage(imageId) {
    setInspirationImages((current) => current.filter((image) => image.id !== imageId));
    setImageErrors([]);
    setImageUploadRejected(false);
  }

  function scrollToTop() {
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Datumet MÅSTE läsas i studions zon. Klockslaget (`slot.label`) kommer
  // färdigskrivet från servern och är redan svensk tid — formaterades datumet i
  // besökarens zon kunde raden bli "söndag 14 september kl. 09:00" om en tid som
  // hos studion är måndag den 15:e.
  function formatSelectedSlot(slot) {
    const dateStr = new Date(slot.startTime).toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: STUDIO_TIME_ZONE
    });
    return t("leadForm.selectedTimeValue", { date: dateStr, time: slot.label });
  }

  // Det kvittensen visar. Byggs före nollställningen i submitLead, med samma
  // etiketter som fälten visade och bara de detaljer som faktiskt skickades
  // (getLeadDetailFields tömmer stil, placering och storlek för en konsultation).
  function buildSentRequest(data, imageCount) {
    const labelOf = (options, value) =>
      options?.find((option) => option.value === value)?.label || value;
    const details = getLeadDetailFields(data);
    const chips = [
      data.bookingType === "consultation" ? t("leadForm.typeConsultation") : t("leadForm.typeTattoo"),
      labelOf(styleOptions, details.tattooStyle),
      labelOf(placementOptions, details.placement),
      labelOf(buildSizeOptions(studio, t), details.size)
    ]
      .map((value) => String(value || "").trim())
      .filter(Boolean);

    const rows = [];
    const slot = data.preferredSlots?.[0];
    if (slot?.startTime) rows.push({ label: t("leadForm.selectedTime"), value: formatSelectedSlot(slot) });
    const artist = artistChoices.find((choice) => choice.id === data.preferredArtistId);
    if (artist) rows.push({ label: t("leadForm.artistLabel"), value: artist.name });

    const notes = [];
    if (imageCount === 1) notes.push(t("leadForm.sentImageOne"));
    else if (imageCount > 1) notes.push(t("leadForm.sentImages", { count: imageCount }));

    const contact = [data.phone, data.email].map((value) => String(value || "").trim()).filter(Boolean);
    return { chips, rows, notes, contact };
  }

  function handleNext() {
    const stepId = steps[currentStep].id;
    if (stepId === "tattoo") {
      const fieldsToValidate = formData.bookingType === "consultation"
        ? ["description"]
        : STEP_TATTOO_FIELDS;
      const newTouched = new Set([...touched, ...fieldsToValidate]);
      setTouched(newTouched);
      const hasFieldError = fieldsToValidate.some((f) => computeFieldError(f, formData, t));
      const imageMissing = imageRequired && !inspirationImages.length;
      if (imageMissing) setImageMissingShown(true);
      if (hasFieldError || imageMissing) return;

      // Konsultation först: frågan ställs i en liten ruta mellan steg 1 och 2,
      // bara vid tatuering och bara när studion ställer den. Svaret för kunden
      // vidare (handleConsultationAnswer); stängs rutan står kunden kvar.
      if (consultationFirstMinutes > 0) {
        setConsultationPromptOpen(true);
        return;
      }
    }
    if (stepId === "time") {
      // Under första hämtningen finns inga tider att välja. Utan spärren
      // klickade kunden sig förbi kalendern och landade på steg 3 utan tid.
      if (isCheckingAvailability) {
        setStatus({ state: "error", message: t("leadForm.checkingAvailability") });
        return;
      }
      if (requiresTimeSelection && (!formData.preferredSlots || formData.preferredSlots.length === 0)) {
        setStatus({ state: "error", message: t("leadForm.pickTimeFirst") });
        return;
      }
      setStatus({ state: "idle", message: "" });
    }
    setCurrentStep((s) => s + 1);
    scrollToTop();
  }

  function handleConsultationAnswer(value) {
    setFormData((current) => ({ ...current, wantsConsultationFirst: value }));
    setConsultationPromptOpen(false);
    // Från steg 1 för svaret kunden vidare. Från "Ändra" i sista steget byts
    // bara svaret.
    if (steps[currentStep]?.id === "tattoo") {
      setCurrentStep((s) => s + 1);
      scrollToTop();
    }
  }

  const closeConsultationPrompt = useCallback(() => setConsultationPromptOpen(false), []);

  function handleBack() {
    setStatus({ state: "idle", message: "" });
    setCurrentStep((s) => s - 1);
    scrollToTop();
  }

  async function submitLead(extraPayload = {}) {
    const selectedSlot = formData.preferredSlots?.[0] || null;
    const response = await createPublicStudioLead(studio.slug, {
      ...formData,
      bookingType: formData.bookingType || "tattoo_session",
      ...getLeadDetailFields(formData),
      // Språket kunden fyllde i formuläret på — CRM:et markerar leadet så att
      // studion vet att svara på engelska.
      language,
      privacyConsent: true,
      marketingConsent: offersConsent,
      draftId,
      preferredStartTime: selectedSlot?.startTime || "",
      preferredEndTime: selectedSlot?.endTime || "",
      requestedDurationMinutes: String(selectedSlot?.durationMinutes || formData.requestedDurationMinutes || ""),
      // Reglerna kunden fick se ovanför knappen. Servern sparar godkännandet
      // bara när versionen stämmer med den den bygger själv.
      acceptedPolicyVersion: bookingPolicyLines.length ? studio?.bookingPolicy?.version || "" : "",
      source: getLeadSourceFromUrl(),
      inspirationImages: inspirationImages.map(({ fileName, contentType, dataUrl }) => ({
        fileName,
        contentType,
        dataUrl
      })),
      ...getTrackingPayload(),
      ...extraPayload
    });
    // Förfrågan gick iväg med bilder från provningen: sista steget i provningens statistik.
    if (inspirationImages.some((image) => image.source === "tryon")) recordTryOnEvent(studio.slug, "lead");
    const sent = buildSentRequest(
      formData,
      (extraPayload.inspirationImages ?? inspirationImages).length
    );
    if (extraPayload.paymentIntentId) {
      setSentRequest({
        ...sent,
        paid: {
          amountSek: getChargedAmount(),
          studioName:
            studio?.publicProfile?.name || studio?.name || t("leadForm.paidFallbackStudio")
        }
      });
    } else {
      setSentRequest({ ...sent, message: response?.successMessage || t("leadForm.success") });
    }
    setStatus({ state: "idle", message: "" });
    setFormData(buildInitialForm());
    setVisibleWeekIndex(0);
    setInspirationImages([]);
    setImageUploadRejected(false);
    setCurrentStep(0);
    setTouched(new Set());
    setPaymentReady(false);
    setPaymentIntentClientSecret(null);
    setPaymentIntentId(null);
    setChargedAmountSek(null);
    setPaidPaymentIntentId(null);
    setReminderConsent(false);
    setOffersConsent(false);
    clearDraft();
    if (fileInputRef.current) fileInputRef.current.value = "";
    scrollToTop();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    // Betalningen är redan dragen. Vidare härifrån skulle gå in i
    // needsPayment-grenen nedan och skapa en ny PaymentIntent.
    if (paidPaymentIntentId) {
      await registerPaidLead(paidPaymentIntentId);
      return;
    }
    if (!canSubmit) {
      setStatus({
        state: "error",
        message:
          studio?.previewDisabledMessage ||
          (hasStudioSlug ? t("leadForm.previewReadOnly") : t("leadForm.previewDisabled"))
      });
      return;
    }
    const newTouched = new Set([...touched, ...STEP_CONTACT_FIELDS]);
    setTouched(newTouched);
    if (STEP_CONTACT_FIELDS.some((f) => computeFieldError(f, formData, t))) return;

    // Om studion har Stripe Connect aktivt — skapa PaymentIntent och visa betalningsformulär
    if (needsPayment && !paymentReady) {
      setStatus({ state: "loading", message: t("leadForm.payPreparing") });
      try {
        const amountSek = getPaymentAmount();
        const pi = await createStudioPaymentIntent(studio.slug, {
          amountSek,
          // Servern läser samma typregel och vägrar skapa en depositionsintent
          // för en konsultation. Grinden här är förutsägelsen, den där är
          // spärren — vägen är publik och oautentiserad.
          bookingType: bookingTypeForPrepayment,
          // Den valda luckan. Servern kollar studions minsta framförhållning mot
          // den HÄR, innan pengarna dras. Kalendern hämtas inte om medan kunden
          // fyller i kontaktuppgifter, så den sista luckan före gränsen hann
          // annars passera den — och kunden fick manuell granskning i stället
          // för en bokning, med depositionen redan dragen.
          startTime: formData.preferredSlots?.[0]?.startTime || "",
          metadata: {
            leadName: formData.name,
            leadEmail: formData.email,
            studioSlug: studio.slug,
            // Leadet finns inte än — det skapas efter betalningen — så utkastet
            // är det enda som kan knyta ihop PaymentIntenten med CRM:et.
            // Backenden nycklar idempotensen på den, och webhooken hittar
            // tillbaka hit om kunden betalar och stänger fliken.
            ...(draftId ? { draftId } : {})
          }
        });
        setPaymentIntentClientSecret(pi.clientSecret);
        setPaymentIntentId(pi.paymentIntentId);
        setChargedAmountSek(typeof pi.amount === "number" ? pi.amount : null);
        setPaymentReady(true);
        setStatus({ state: "idle", message: "" });
      } catch (error) {
        setStatus({
          state: "error",
          message: error.message || t("leadForm.payStartFailed")
        });
      }
      return;
    }

    // Inget Stripe-krav — skicka lead direkt
    setStatus({ state: "loading", message: t("leadForm.sending") });
    try {
      await submitLead();
    } catch (error) {
      if (isInspirationImageError(error)) setImageUploadRejected(true);
      setStatus({
        state: "error",
        message: error.message || t("leadForm.sendFailed")
      });
    }
  }

  // Vägen texten lovar: "försök igen utan bild". Bilden väljs på steg 1, och
  // efter en betalning är Tillbaka-knappen dold — så det här är kundens enda
  // sätt att bli av med bilagan som servern inte kunde ta emot.
  const submitWithoutInspirationImage = useCallback(async () => {
    setInspirationImages([]);
    setImageUploadRejected(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setStatus({
      state: "loading",
      message: paidPaymentIntentId ? t("leadForm.payRegistering") : t("leadForm.sending")
    });
    try {
      await submitLead({
        inspirationImages: [],
        ...(paidPaymentIntentId ? { paymentIntentId: paidPaymentIntentId } : {})
      });
    } catch (error) {
      setStatus({
        state: "error",
        message:
          error.message ||
          t(paidPaymentIntentId ? "leadForm.paySavedFailed" : "leadForm.sendFailed")
      });
    }
  }, [formData, draftId, paidPaymentIntentId, studio, t]);

  // Kallas av PaymentStep efter lyckad Stripe-betalning, och av kunden själv om
  // registreringen behöver göras om. Betalnings-id:t behålls vid fel — se
  // kommentaren vid paidPaymentIntentId.
  const registerPaidLead = useCallback(async (confirmedPaymentIntentId) => {
    if (!confirmedPaymentIntentId) return;
    setPaidPaymentIntentId(confirmedPaymentIntentId);
    setStatus({ state: "loading", message: t("leadForm.payRegistering") });
    try {
      await submitLead({ paymentIntentId: confirmedPaymentIntentId });
    } catch (error) {
      if (isInspirationImageError(error)) setImageUploadRejected(true);
      setStatus({
        state: "error",
        message: error.message || t("leadForm.paySavedFailed")
      });
    }
  }, [formData, draftId, inspirationImages, studio, t]);

  const stepId = steps[currentStep]?.id;
  const progressPercent = Math.round(((currentStep + 1) / steps.length) * 100);

  if (sentRequest) {
    const { paid } = sentRequest;
    return (
      <LeadSentScreen
        containerRef={formTopRef}
        title={paid ? t("leadForm.paidTitle") : t("leadForm.sentTitle")}
        amount={paid ? t("leadForm.paidAmount", { amount: paid.amountSek }) : ""}
        message={
          paid ? (
            <>
              {t("leadForm.paidMessageBefore")}
              <strong>{paid.studioName}</strong>
              {t("leadForm.paidMessageAfter")}
            </>
          ) : (
            sentRequest.message
          )
        }
        chips={sentRequest.chips}
        rows={sentRequest.rows}
        notes={sentRequest.notes}
        contact={sentRequest.contact}
        onNewRequest={() => setSentRequest(null)}
      />
    );
  }

  return (
    <form
      className="booking-form studio-lead-form"
      onSubmit={handleSubmit}
      id="studio-form"
      ref={formTopRef}
    >
      {(() => {
        // Studions egna titel gäller bara på första steget; övriga steg får en
        // stegspecifik rubrik så att t.ex. kontaktsteget inte säger "din tatuering".
        const configuredTitle = titleText || studio?.publicProfile?.formTitle;
        const heading = currentStep === 0
          ? (configuredTitle || steps[currentStep]?.heading)
          : steps[currentStep]?.heading;
        return heading ? <h2>{heading}</h2> : null;
      })()}
      {introText ? <p className="form-note">{introText}</p> : null}
      {previewMode && successPreviewText ? (
        <div>
          <p className="form-note form-note--compact">{t("leadForm.successPreviewNote")}</p>
          <p className="form-status form-status--success" role="status" aria-live="polite">
            {successPreviewText}
          </p>
        </div>
      ) : null}

      {/* Kampanjbannern ligger ovanför stegindikatorn, alltså synlig från första
          steget — det är kunder som INTE kände till kampanjen som ska se den.
          Filtreras på den bokningstyp kunden valt, så löftet stämmer med vad
          backenden faktiskt stämplar på förfrågan. */}
      <CampaignBanner campaigns={studio?.campaigns} bookingType={formData.bookingType} />

      <div
        className="form-progress"
        aria-label={t("leadForm.progressAria", { current: currentStep + 1, total: steps.length })}
      >
        <div className="form-progress-bar">
          <div className="form-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="form-progress-label">
          <span>{t("leadForm.progressLabel", { current: currentStep + 1, total: steps.length })}</span>
          <span>{steps[currentStep].label}</span>
        </p>
      </div>

      {/* Konsultation först i samma besök: frågan mellan steg 1 och 2 (handleNext). */}
      <ConsultationFirstModal
        isOpen={consultationPromptOpen}
        minutes={consultationFirstMinutes}
        currentAnswer={formData.wantsConsultationFirst}
        onAnswer={handleConsultationAnswer}
        onClose={closeConsultationPrompt}
      />

      <div className="hidden-trap" aria-hidden="true">
        <label htmlFor="lead-website">
          {t("leadForm.honeypot")}
          <input
            id="lead-website"
            type="text"
            name="website"
            tabIndex="-1"
            autoComplete="off"
            value={formData.website}
            onChange={handleChange}
          />
        </label>
      </div>

      {stepId === "tattoo" && (
        <div className="form-step">
          <div className="booking-type-selector">
            <button
              type="button"
              className={`booking-type-btn ${formData.bookingType === "tattoo_session" ? "booking-type-btn--active" : ""}`}
              onClick={() => { setStyleFellBackToConsultation(false); setFormData((c) => ({ ...c, bookingType: "tattoo_session" })); setTouched(new Set()); setImageMissingShown(false); }}
            >
              {t("leadForm.typeTattoo")}
            </button>
            <button
              type="button"
              className={`booking-type-btn ${formData.bookingType === "consultation" ? "booking-type-btn--active" : ""}`}
              onClick={() => { setStyleFellBackToConsultation(false); setFormData((c) => ({ ...c, bookingType: "consultation" })); setTouched(new Set()); setImageMissingShown(false); }}
            >
              {t("leadForm.typeConsultation")}
            </button>
          </div>

          {/* Kunden vet sällan vilken av de två hen ska välja. */}
          <p className="booking-type-hint">{t("leadForm.typeHint")}</p>

          {formData.bookingType === "consultation" && styleFellBackToConsultation && (
            <p className="booking-type-note" role="status">
              {t("leadForm.fallbackNote")}{" "}
              <button
                type="button"
                className="field-inline-action"
                onClick={() => {
                  setStyleFellBackToConsultation(false);
                  setFormData((current) => ({
                    ...current,
                    bookingType: "tattoo_session",
                    tattooStyle: ""
                  }));
                }}
              >
                {t("leadForm.fallbackBack")}
              </button>
            </p>
          )}

          {/* Gäller både tatuering och konsultation, därför utanför typgrenen.
              Frivilligt: "Ingen preferens" är ett riktigt val, inte en placeholder.
              Radioknappar i bildkort — kunden väljer ett ansikte, inte ett namn. */}
          {artistChoices.length ? (
            <fieldset className="artist-picker">
              <legend className="artist-picker__legend">{t("leadForm.artistLabel")}</legend>
              <div className="artist-picker__grid">
                {[{ id: "", name: t("leadForm.artistAnyOption"), photoUrl: "" }, ...artistChoices].map(
                  (choice) => {
                    const isSelected = formData.preferredArtistId === choice.id;
                    const isAny = choice.id === "";
                    const guestPeriod = choice.guest ? formatGuestPeriod(choice.guest, locale) : "";

                    return (
                      <label
                        key={choice.id || "any"}
                        className={`artist-picker__option${isSelected ? " is-selected" : ""}${
                          choice.guest ? " artist-picker__option--guest" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          className="visually-hidden"
                          name="preferredArtistId"
                          value={choice.id}
                          checked={isSelected}
                          onChange={handleChange}
                        />
                        <span
                          className={`artist-picker__avatar${
                            isAny && studioLogoUrl
                              ? ` artist-picker__avatar--logo artist-picker__avatar--logo-${studioLogoFit}`
                              : ""
                          }`}
                          aria-hidden="true"
                        >
                          {isAny && studioLogoUrl ? (
                            <img
                              key={studioLogoUrl}
                              ref={measureStudioLogo}
                              src={studioLogoUrl}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              onLoad={(event) => measureStudioLogo(event.currentTarget)}
                            />
                          ) : choice.photoUrl ? (
                            <StudioImage
                              src={choice.photoUrl}
                              variant={480}
                              alt=""
                              loading="lazy"
                              decoding="async"
                            />
                          ) : isAny ? (
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="9" cy="8" r="3.2" />
                              <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
                              <circle cx="16.5" cy="9" r="2.6" />
                              <path d="M15.5 14.1c2.6-.3 4.6 1.3 5 4.4" />
                            </svg>
                          ) : (
                            getArtistInitials(choice.name)
                          )}
                        </span>
                        <span className="artist-picker__name">{choice.name}</span>
                        {isAny ? (
                          <span className="artist-picker__hint">{t("leadForm.artistAnyHint")}</span>
                        ) : null}
                        {choice.guest ? (
                          <>
                            <span className="artist-picker__guest">
                              {t("leadForm.artistGuestBadge")}
                            </span>
                            {guestPeriod ? (
                              <span className="artist-picker__hint">
                                {t("leadForm.artistGuestPeriod", { period: guestPeriod })}
                              </span>
                            ) : null}
                          </>
                        ) : null}
                      </label>
                    );
                  }
                )}
              </div>
            </fieldset>
          ) : null}

          {formData.bookingType === "tattoo_session" && (
          <div className="form-grid">
            <label
              htmlFor="lead-style"
              className={getFieldError("tattooStyle") ? "has-error" : ""}
            >
              {t("leadForm.styleLabel")} <span className="field-required">*</span>
              <CustomSelect
                id="lead-style"
                name="tattooStyle"
                value={formData.tattooStyle}
                onChange={handleStyleChange}
                onBlur={handleBlur}
                options={styleSelectOptions}
                placeholder={t("leadForm.stylePlaceholder")}
                ariaInvalid={!!getFieldError("tattooStyle")}
                nativeClassName="booking-form"
              />
              {getFieldError("tattooStyle") ? (
                <span className="field-error" role="alert">{getFieldError("tattooStyle")}</span>
              ) : null}
            </label>

            <label
              htmlFor="lead-placement"
              className={getFieldError("placement") ? "has-error" : ""}
            >
              {t("leadForm.placementLabel")} <span className="field-required">*</span>
              {placementSelectOptions.length && !showCustomPlacement ? (
                <CustomSelect
                  id="lead-placement"
                  name="placement"
                  value={formData.placement}
                  onChange={handlePlacementChange}
                  onBlur={handleBlur}
                  options={placementSelectOptions}
                  placeholder={t("leadForm.placementPlaceholder")}
                  ariaInvalid={!!getFieldError("placement")}
                  nativeClassName="booking-form"
                />
              ) : (
                <>
                  <input
                    id="lead-placement"
                    type="text"
                    name="placement"
                    placeholder={t("leadForm.placementFreeText")}
                    value={formData.placement}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={!!getFieldError("placement")}
                    autoFocus={showCustomPlacement}
                  />
                  {showCustomPlacement ? (
                    <button
                      type="button"
                      className="field-inline-action"
                      onClick={() => {
                        setShowCustomPlacement(false);
                        setFormData((current) => ({ ...current, placement: "" }));
                      }}
                    >
                      {t("leadForm.placementUseList")}
                    </button>
                  ) : null}
                </>
              )}
              {getFieldError("placement") ? (
                <span className="field-error" role="alert">{getFieldError("placement")}</span>
              ) : null}
            </label>

            <label htmlFor="lead-size" className={getFieldError("size") ? "has-error" : ""}>
              {t("leadForm.sizeLabel")} <span className="field-required">*</span>
              {(() => {
                const sizeOptions = buildSizeOptions(studio, t);
                if (sizeOptions) {
                  return (
                    <CustomSelect
                      id="lead-size"
                      name="size"
                      value={formData.size}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      options={sizeOptions}
                      placeholder={t("leadForm.sizePlaceholder")}
                      ariaInvalid={!!getFieldError("size")}
                      nativeClassName="booking-form"
                    />
                  );
                }
                return (
                  <input
                    id="lead-size"
                    type="text"
                    name="size"
                    placeholder={t("leadForm.sizeFreeText")}
                    value={formData.size}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={!!getFieldError("size")}
                  />
                );
              })()}
              {getFieldError("size") ? (
                <span className="field-error" role="alert">{getFieldError("size")}</span>
              ) : null}
            </label>

            <label htmlFor="lead-budget">
              {t("leadForm.budgetLabel")}
              <input
                id="lead-budget"
                type="text"
                name="budget"
                placeholder={t("leadForm.budgetPlaceholder")}
                value={formData.budget}
                onChange={handleChange}
              />
            </label>
          </div>
          )}

          <label
            htmlFor="lead-description"
            className={getFieldError("description") ? "has-error" : ""}
          >
            {formData.bookingType === "consultation"
              ? <>{t("leadForm.descriptionConsultation")} <span className="field-required">*</span></>
              : <>{t("leadForm.descriptionTattoo")} <span className="field-required">*</span></>}
            <textarea
              id="lead-description"
              name="description"
              rows="5"
              // Samma tak som backendens schema (publicSchemas.js). Utan det
              // kan en inklistrad text ge 400 från både booking-preview och
              // /leads, och preview-felet nollar kundens valda tid.
              maxLength={10000}
              placeholder={
                formData.bookingType === "consultation"
                  ? t("leadForm.descriptionPlaceholderConsultation")
                  : t("leadForm.descriptionPlaceholderTattoo")
              }
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!getFieldError("description")}
            />
            {getFieldError("description") ? (
              <span className="field-error" role="alert">{getFieldError("description")}</span>
            ) : null}
          </label>

          <div className="studio-lead-form__upload">
            <label
              htmlFor="lead-image"
              className={
                imageRequired && (imageErrors.length || showImageMissing) ? "has-error" : undefined
              }
            >
              {imageRequired ? (
                <>{t("leadForm.imageLabelRequired")} <span className="field-required">*</span></>
              ) : (
                t("leadForm.imageLabel")
              )}
              <input
                ref={fileInputRef}
                id="lead-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={Boolean(imageProcessing) || inspirationImages.length >= MAX_INSPIRATION_IMAGES}
                aria-invalid={imageErrors.length > 0 || showImageMissing}
                aria-required={imageRequired || undefined}
                aria-describedby="lead-image-hint"
              />
            </label>
            <p id="lead-image-hint" className="form-note form-note--compact">
              {t(imageRequired ? "leadForm.imageHintRequired" : "leadForm.imageHint", {
                count: MAX_INSPIRATION_IMAGES,
                max: MAX_INSPIRATION_IMAGE_MB
              })}
            </p>
            {hasTryOn(studio?.slug) ? (
              <>
                <TryOnLauncher
                  slug={studio?.slug}
                  images={inspirationImages}
                  disabled={Boolean(imageProcessing)}
                  onImages={(files) => addImageFiles(files, "tryon")}
                />
                <AvatarTryOn
                  slug={studio?.slug}
                  disabled={Boolean(imageProcessing)}
                  onImages={(files, cm) => {
                    addImageFiles(files, "tryon-avatar");
                    fillSizeFromTryOn(cm);
                  }}
                />
              </>
            ) : null}
            {imageProcessing ? (
              <p className="form-status form-status--muted" role="status">
                {imageProcessing.total > 1
                  ? t("leadForm.imageProcessingMany", imageProcessing)
                  : t("leadForm.imageProcessing")}
              </p>
            ) : null}
            {imageErrors.length ? (
              imageErrors.map((message) => (
                <p key={message} className="form-status form-status--error" role="alert">
                  {message}
                </p>
              ))
            ) : showImageMissing ? (
              <p className="form-status form-status--error" role="alert">{t("leadForm.imageRequired")}</p>
            ) : null}
            {inspirationImages.length ? (
              <>
                <ul className="upload-previews" aria-label={t("leadForm.imageListLabel")}>
                  {inspirationImages.map((image, index) => (
                    <li key={image.id} className="upload-preview upload-preview--thumb">
                      <button
                        className="upload-preview__open"
                        type="button"
                        onClick={() => setViewedImageId(image.id)}
                        aria-label={t("leadForm.imageViewNumbered", { index: index + 1 })}
                      >
                        <img
                          src={image.previewUrl}
                          alt={t("leadForm.imagePreviewAlt", { index: index + 1 })}
                          title={image.fileName}
                        />
                      </button>
                      <button
                        className="upload-preview__remove"
                        type="button"
                        onClick={() => handleRemoveImage(image.id)}
                        aria-label={t("leadForm.imageRemoveNumbered", { index: index + 1 })}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="form-note form-note--compact">
                  {t("leadForm.imagesAttached", {
                    count: inspirationImages.length,
                    max: MAX_INSPIRATION_IMAGES
                  })}
                </p>
              </>
            ) : null}
            <ImageLightbox
              image={viewedImage}
              label={
                viewedImage
                  ? t("leadForm.imagePreviewAlt", { index: inspirationImages.indexOf(viewedImage) + 1 })
                  : ""
              }
              onClose={() => setViewedImageId(null)}
            />
          </div>

          <div className="form-step-nav">
            <button className="btn btn-primary" type="button" onClick={handleNext}>
              {t("common.next")}
            </button>
          </div>
        </div>
      )}

      {stepId === "time" && (
        <div className="form-step">
          {isCheckingAvailability ? (
            <p className="form-status form-status--muted">{t("leadForm.checkingAvailability")}</p>
          ) : null}
          {availability.state === "error" ? (
            <p className="form-status form-status--error">{availability.message}</p>
          ) : null}
          {/* Kontrollen misslyckades men vi har ett tidigare svar: kalendern
              nedan står kvar, men urvalet nollas (punkt 9). Beskrivningen
              påverkar estimatet, så en tid som hade rätt längd före ändringen
              kan ha fel längd efter den — kunden väljer om på ett klick.
              Granskning 4 punkt 2: luckorna är byggda på det gamla estimatet, så
              direktbokningen är avstängd här (requiresTimeSelection) och tiden
              går in som ett önskemål. Texten måste säga det. */}
          {timeStepNotice === "stale" ? (
            <p className="form-status form-status--muted">{availability.message}</p>
          ) : null}
          {/* Granskning 4 punkt 3: utan de här två grenarna renderades
              ingenting alls när kalendern var tom — rubriken och
              Tillbaka/Nästa stod kvar och kunden såg ett tomt steg mitt i
              formuläret. Båda tomma lägena är vanliga: en studio utan
              bokningsbara veckodagar, och ett fönster där allt redan är
              bokat. (Studior helt utan artister når inte hit längre — då är
              bookingFlow.enabled falskt och steget finns inte.) */}
          {timeStepNotice === "noSlots" ? (
            <p className="form-status form-status--muted">{t("leadForm.noSlots")}</p>
          ) : null}
          {timeStepNotice === "timesAreRequests" ? (
            <p className="form-status form-status--muted">{t("leadForm.timesAreRequests")}</p>
          ) : null}

          {(availability.state === "success" || availability.state === "stale") &&
          hasAvailableSlots ? (
            <section className="studio-booking-picker">
              {visibleWeek ? (
                <div className="week-picker">
                  <div className="week-picker__toolbar">
                    <button
                      className="week-picker__nav"
                      type="button"
                      onClick={() => setVisibleWeekIndex((i) => i - 1)}
                      disabled={visibleWeekIndex === 0}
                      aria-label={t("leadForm.prevWeek")}
                    >
                      ‹
                    </button>
                    <span className="week-picker__range">
                      {visibleWeek.days[0].monthLabel} – {visibleWeek.days[6].monthLabel}
                    </span>
                    <button
                      className="week-picker__nav"
                      type="button"
                      onClick={() => setVisibleWeekIndex((i) => i + 1)}
                      disabled={visibleWeekIndex >= weeks.length - 1}
                      aria-label={t("leadForm.nextWeek")}
                    >
                      ›
                    </button>
                  </div>
                  <div className="week-picker__grid">
                    {visibleWeek.days.map((day) => (
                      <div
                        key={day.key}
                        className={`week-picker__day ${!day.inRange || !day.isAvailable ? "week-picker__day--empty" : ""}`}
                      >
                        <div className="week-picker__day-header">
                          <span className="week-picker__weekday">{day.weekdayLabel}</span>
                          <span className="week-picker__date">{day.dayNumber}</span>
                        </div>
                        <div className="week-picker__slots">
                          {day.inRange && day.slots.length > 0 ? (
                            day.slots.map((slot) => {
                              const selected = (formData.preferredSlots || []).some((s) => s.startTime === slot.startTime);
                              return (
                                <button
                                  key={slot.startTime}
                                  type="button"
                                  className={`week-picker__slot ${selected ? "week-picker__slot--selected" : ""}`}
                                  onClick={() => handleSlotToggle(slot)}
                                >
                                  {slot.label}
                                </button>
                              );
                            })
                          ) : (
                            <span className="week-picker__no-slots">–</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {(formData.preferredSlots || []).length > 0 ? (
                <div className="studio-booking-picker__summary">
                  <div>
                    <strong>{t("leadForm.selectedTime")}</strong>
                    <span>{formatSelectedSlot(formData.preferredSlots[0])}</span>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}


          {status.state === "error" ? (
            <p className="form-status form-status--error" role="alert">
              {status.message}
            </p>
          ) : null}

          <div className="form-step-nav">
            <button className="btn btn-secondary" type="button" onClick={handleBack}>
              {t("common.back")}
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleNext}
              disabled={isCheckingAvailability}
            >
              {t("common.next")}
            </button>
          </div>
        </div>
      )}

      {stepId === "contact" && (
        <div className="form-step">
          <div className="form-grid">
            <label htmlFor="lead-name" className={getFieldError("name") ? "has-error" : ""}>
              {t("leadForm.nameLabel")} <span className="field-required">*</span>
              <input
                id="lead-name"
                type="text"
                name="name"
                placeholder={t("leadForm.namePlaceholder")}
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                aria-invalid={!!getFieldError("name")}
              />
              {getFieldError("name") ? (
                <span className="field-error" role="alert">{getFieldError("name")}</span>
              ) : null}
            </label>

            <label htmlFor="lead-email" className={getFieldError("email") ? "has-error" : ""}>
              {t("leadForm.emailLabel")}
              <input
                id="lead-email"
                type="email"
                name="email"
                placeholder={t("leadForm.emailPlaceholder")}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!getFieldError("email")}
              />
              {getFieldError("email") ? (
                <span className="field-error" role="alert">{getFieldError("email")}</span>
              ) : null}
            </label>

            <label htmlFor="lead-phone" className={getFieldError("phone") ? "has-error" : ""}>
              {t("leadForm.phoneLabel")} <span className="field-required">*</span>
              <input
                id="lead-phone"
                type="tel"
                name="phone"
                placeholder={t("leadForm.phonePlaceholder")}
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                aria-invalid={!!getFieldError("phone")}
              />
              {getFieldError("phone") ? (
                <span className="field-error" role="alert">{getFieldError("phone")}</span>
              ) : null}
            </label>
          </div>

          <label className="consent-row" htmlFor="lead-reminderConsent">
            <input
              id="lead-reminderConsent"
              type="checkbox"
              checked={reminderConsent}
              onChange={(event) => setReminderConsent(event.target.checked)}
            />
            <span>{t("leadForm.reminderConsent")}</span>
          </label>

          <label className="consent-row" htmlFor="lead-offersConsent">
            <input
              id="lead-offersConsent"
              type="checkbox"
              checked={offersConsent}
              onChange={(event) => setOffersConsent(event.target.checked)}
            />
            <span>
              {t("leadForm.offersConsent", {
                studio: studio?.publicProfile?.name || studio?.name || t("leadForm.paidFallbackStudio")
              })}
            </span>
          </label>

          {/* Kunden valde konsultation först i rutan efter steg 1. Står här igen
              precis före inskicket, så att det är tydligt att bokningen blir två
              delar i samma besök. "Ändra" öppnar samma ruta. */}
          {consultationFirstMinutes > 0 && formData.wantsConsultationFirst === true ? (
            <div className="form-consultation-summary" role="note">
              <p>
                <strong>{t("leadForm.consultationFirstSummaryLabel")}</strong>{" "}
                {t("leadForm.consultationFirstSummary", { minutes: consultationFirstMinutes })}{" "}
                <button
                  type="button"
                  className="field-inline-action"
                  onClick={() => setConsultationPromptOpen(true)}
                >
                  {t("leadForm.consultationFirstChange")}
                </button>
              </p>
            </div>
          ) : null}

          {prepaymentConfigured ? (
            // Punkt 12: rutan måste följa betalgrinden. Utan needsPayment står det
            // "betalas vid bokning" även när formuläret inte tar betalt alls.
            // Punkt 5: kunden debiteras ETT belopp av EN sort. Rutan renderar
            // därför den sort servern faktiskt räknat fram för den här
            // bokningstypen — aldrig båda styckena. Förr lästes flaggorna var
            // för sig, och en studio med båda påslagna visade "Deposition
            // 500 kr" OCH "Bokningsavgift 200 kr" men debiterade 500.
            <div className="form-payment-notice">
              {paymentLinkMode ? (
                // Betallänken: studion bokar tiden och skickar en länk. Meningen
                // om att avgiften inte betalas tillbaka står i reglerna nedanför
                // när studion visar dem — annars här.
                <p>
                  <strong>
                    {t(prepayment.kind === "deposit" ? "leadForm.depositLabel" : "leadForm.feeLabel")}
                  </strong>{" "}
                  {prepaymentTiers
                    ? t(
                        prepayment.kind === "deposit"
                          ? "leadForm.depositLinkTiersText"
                          : "leadForm.feeLinkTiersText",
                        {
                          short: prepaymentTiers.shortAmountSek,
                          standard: prepaymentTiers.standardAmountSek,
                          limit: formatTierLimit(prepaymentTiers.maxMinutes, t)
                        }
                      )
                    : t(
                        prepayment.kind === "deposit"
                          ? "leadForm.depositLinkText"
                          : "leadForm.feeLinkText",
                        { amount: prepayment.amountSek }
                      )}
                  {prepayment.kind === "booking_fee" && !bookingPolicyLines.length
                    ? ` ${t("leadForm.feeNotRefundable")}`
                    : ""}{" "}
                  {t("leadForm.payNothingNow")}
                </p>
              ) : (
                <>
                  {prepayment.kind === "deposit" ? (
                    <p>
                      <strong>{t("leadForm.depositLabel")}</strong>{" "}
                      {t(needsPayment ? "leadForm.depositText" : "leadForm.depositLaterText", {
                        amount: prepayment.amountSek
                      })}
                    </p>
                  ) : null}
                  {prepayment.kind === "booking_fee" ? (
                    <p>
                      <strong>{t("leadForm.feeLabel")}</strong>{" "}
                      {t(needsPayment ? "leadForm.feeText" : "leadForm.feeLaterText", {
                        amount: prepayment.amountSek
                      })}
                    </p>
                  ) : null}
                </>
              )}
              {needsPayment ? (
                <p className="form-payment-notice-stripe">{t("leadForm.stripeNote")}</p>
              ) : null}
            </div>
          ) : null}

          {consultationIsFree ? (
            <div className="form-payment-notice">
              <p>{t("leadForm.consultationFree")}</p>
            </div>
          ) : null}

          {bookingPolicyLines.length ? (
            // Av- och ombokningsreglerna. Kunden godkänner dem genom att skicka
            // förfrågan; versionen följer med inskicket (acceptedPolicyVersion).
            <div className="form-booking-policy">
              <p className="form-booking-policy__intro">{t("leadForm.policyIntro")}</p>
              <ul className="form-booking-policy__list">
                {bookingPolicyLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {paidPaymentIntentId ? (
            <div className="form-payment-retry">
              <p className="form-payment-retry-text" role="status">
                {t("leadForm.payRegisterRetryInfo")}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => registerPaidLead(paidPaymentIntentId)}
                disabled={status.state === "loading"}
              >
                {status.state === "loading"
                  ? t("leadForm.payRegistering")
                  : t("leadForm.payRegisterRetry")}
              </button>
            </div>
          ) : null}

          {!paidPaymentIntentId && paymentReady && stripePromise && paymentIntentClientSecret ? (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret: paymentIntentClientSecret,
                appearance: { theme: "night", variables: { colorPrimary: "#e07b3c" } }
              }}
            >
              <PaymentStep
                amountSek={getChargedAmount()}
                paymentIntentId={paymentIntentId}
                onConfirmed={registerPaidLead}
                onCancel={() => { setPaymentReady(false); setPaymentIntentClientSecret(null); setPaymentIntentId(null); setChargedAmountSek(null); setStatus({ state: "idle", message: "" }); }}
                submitting={status.state === "loading"}
              />
            </Elements>
          ) : null}

          <FormLegalLinks />

          {!canSubmit ? (
            <p className="form-status form-status--muted">
              {hasStudioSlug ? t("leadForm.previewReadOnly") : t("leadForm.previewNotice")}
            </p>
          ) : null}

          {status.message ? (
            // "Skickar din förfrågan..." är inget fel och ska inte vara rött.
            <p
              className={`form-status ${status.state === "error" ? "form-status--error" : "form-status--muted"}`}
              role="status"
              aria-live="polite"
            >
              {status.message}
            </p>
          ) : null}

          {imageUploadRejected ? (
            <div className="form-payment-retry">
              <p className="form-payment-retry-text" role="status">
                {t(
                  inspirationImages.length > 1
                    ? "leadForm.imageUploadFailedInfoMany"
                    : "leadForm.imageUploadFailedInfo"
                )}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={submitWithoutInspirationImage}
                disabled={status.state === "loading"}
              >
                {status.state === "loading"
                  ? t("leadForm.submitting")
                  : t(
                      inspirationImages.length > 1
                        ? "leadForm.submitWithoutImages"
                        : "leadForm.submitWithoutImage"
                    )}
              </button>
            </div>
          ) : null}

          {!paymentReady && !paidPaymentIntentId ? (
            <div className="form-step-nav">
              <button className="btn btn-secondary" type="button" onClick={handleBack}>
                {t("common.back")}
              </button>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={status.state === "loading" || imageProcessing || !canSubmit}
              >
                {status.state === "loading"
                  ? needsPayment
                    ? t("leadForm.payPreparing")
                    : t("leadForm.submitting")
                  : needsPayment
                    ? t("leadForm.payToPayment", { amount: getPaymentAmount() })
                    : t("leadForm.submit")}
              </button>
            </div>
          ) : null}
        </div>
      )}
    </form>
  );
}
