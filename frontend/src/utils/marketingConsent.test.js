import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import {
  CONSENT_MAX_AGE_MS,
  buildMetaSignupParams,
  cookieDomainsFor,
  parseConsent,
  serializeConsent
} from "./marketingConsent.js";

/**
 * Körs med `node --test src/utils/marketingConsent.test.js` — frontenden har
 * ingen testrunner. "Nu" skickas alltid in.
 */

const NOW = Date.parse("2026-12-10T12:00:00Z");

describe("parseConsent", () => {
  it("läser tillbaka båda valen", () => {
    assert.equal(parseConsent(serializeConsent("granted", NOW), NOW), "granted");
    assert.equal(parseConsent(serializeConsent("denied", NOW), NOW), "denied");
  });

  it("räknar inget sparat val som inget val", () => {
    assert.equal(parseConsent(null, NOW), null);
    assert.equal(parseConsent("", NOW), null);
  });

  it("räknar trasigt eller okänt innehåll som inget val, så att rutan frågar igen", () => {
    assert.equal(parseConsent("granted", NOW), null);
    assert.equal(parseConsent("{", NOW), null);
    assert.equal(parseConsent(JSON.stringify({ choice: "yes", at: "2026-12-01T00:00:00Z" }), NOW), null);
    assert.equal(parseConsent(JSON.stringify({ choice: "granted" }), NOW), null);
    assert.equal(parseConsent(JSON.stringify({ choice: "granted", at: "igår" }), NOW), null);
  });

  it("gäller i 12 månader och frågar sedan igen", () => {
    const savedAt = NOW - CONSENT_MAX_AGE_MS;
    const raw = serializeConsent("granted", savedAt);

    assert.equal(parseConsent(raw, NOW), "granted");
    assert.equal(parseConsent(raw, NOW + 1), null);
  });
});

describe("cookieDomainsFor", () => {
  it("ger värden och domänen över den, men aldrig toppdomänen", () => {
    assert.deepEqual(cookieDomainsFor("www.inkrevenue.se"), ["www.inkrevenue.se", "inkrevenue.se"]);
    assert.deepEqual(cookieDomainsFor("inkrevenue.se"), ["inkrevenue.se"]);
  });

  it("ger inga domäner för localhost", () => {
    assert.deepEqual(cookieDomainsFor("localhost"), []);
  });
});

describe("buildMetaSignupParams", () => {
  const cookieString = "inkrevenue-x=1; _fbp=fb.1.1765627200000.123; _fbc=fb.1.1765627200000.IwAR2abc";

  it("lägger inget till utan godkännande, även när pixelns cookies finns kvar", () => {
    assert.deepEqual(buildMetaSignupParams({ consent: null, cookieString, search: "", now: NOW }), {});
    assert.deepEqual(buildMetaSignupParams({ consent: "denied", cookieString, search: "", now: NOW }), {});
  });

  it("skickar samtycket och pixelns cookies efter godkännande", () => {
    assert.deepEqual(buildMetaSignupParams({ consent: "granted", cookieString, search: "?fbclid=annat", now: NOW }), {
      meta_consent: "1",
      fbp: "fb.1.1765627200000.123",
      fbc: "fb.1.1765627200000.IwAR2abc"
    });
  });

  it("bygger fbc av fbclid när cookien saknas", () => {
    assert.deepEqual(
      buildMetaSignupParams({ consent: "granted", cookieString: "", search: "?utm_source=meta&fbclid=IwAR9xyz", now: NOW }),
      { meta_consent: "1", fbc: `fb.1.${NOW}.IwAR9xyz` }
    );
  });

  it("skickar bara samtycket när varken cookies eller fbclid finns", () => {
    assert.deepEqual(buildMetaSignupParams({ consent: "granted", cookieString: "", search: "", now: NOW }), {
      meta_consent: "1"
    });
  });
});
