import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

// tattoo-tryon (egen server). Den släpper bara in sajterna som är listade för studion i dess studios.json.
const WIDGET_ORIGIN = "https://tryon.inkrevenue.online";

const widgetUrl = (slug) =>
  `${WIDGET_ORIGIN}/s/${encodeURIComponent(slug)}?${new URLSearchParams({ host: window.location.origin, save: "1" })}`;

/**
 * Prova motivet på en modell som går att snurra. Widgeten fälls ut under knappen och ligger
 * kvar när kunden fäller ihop den, så att provningen finns kvar. "Lägg till i förfrågan"
 * lämnar tillbaka en bild, som får placering och storlek som filnamn, och den största
 * tatueringens längsta sida i cm (till fältet Storlek).
 * Widgeten finns bara på svenska.
 */
export function AvatarTryOn({ slug, disabled, onImages }) {
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const frameRef = useRef(null);
  const latest = useRef(onImages);
  latest.current = onImages;

  useEffect(() => {
    if (!mounted) return undefined;
    async function handleMessage({ origin, source, data }) {
      if (origin !== WIDGET_ORIGIN || source !== frameRef.current?.contentWindow) return;
      if (data?.type !== "ink-tryon:saved") return;
      const blob = await (await fetch(data.imageDataUrl)).blob();
      const name = data.placements
        .map((p) => {
          const [long, short] = [p.heightCm, p.widthCm].sort((a, b) => b - a).map(Math.round);
          return `${p.label ?? "Kroppen"} ${long}x${short} cm`;
        })
        .join(" ")
        // formuläret tar bort allt utom a–z ur filnamnet
        .normalize("NFD")
        .replace(/\p{M}/gu, "");
      const largestCm = Math.max(...data.placements.flatMap((p) => [p.heightCm, p.widthCm]));
      latest.current([new File([blob], `${name}.jpg`, { type: blob.type })], largestCm);
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [mounted]);

  if (language !== "sv") return null;
  return (
    <>
      <button
        className="tryon-launch"
        type="button"
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return;
          setMounted(true);
          setOpen(!open);
        }}
      >
        <span className="tryon-launch__mark tryon-launch__mark--turn" aria-hidden="true" />
        <span className="tryon-launch__text">
          <strong>{t("leadForm.avatarTryOnButton")}</strong>
          <span>{t("leadForm.avatarTryOnHint")}</span>
        </span>
      </button>
      {mounted ? (
        <iframe
          ref={frameRef}
          className="tryon-avatar"
          src={widgetUrl(slug)}
          title={t("leadForm.avatarTryOnButton")}
          allow="web-share"
          hidden={!open}
        />
      ) : null}
    </>
  );
}
