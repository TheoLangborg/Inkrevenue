import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import {
  CONSENT_MAX_AGE_MS,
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
    assert.deepEqual(cookieDomainsFor("www.inkrevenue.online"), ["www.inkrevenue.online", "inkrevenue.online"]);
    assert.deepEqual(cookieDomainsFor("inkrevenue.online"), ["inkrevenue.online"]);
  });

  it("ger inga domäner för localhost", () => {
    assert.deepEqual(cookieDomainsFor("localhost"), []);
  });
});
