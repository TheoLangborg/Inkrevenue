import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { isBookingTypeLinkLanding, readBookingTypeParam } from "./bookingTypeLink.js";

/**
 * Körs med `node --test src/utils/bookingTypeLink.test.js` — frontenden har
 * ingen testrunner.
 */

describe("readBookingTypeParam", () => {
  it("läser svenska och engelska värden", () => {
    assert.equal(readBookingTypeParam("?typ=konsultation"), "consultation");
    assert.equal(readBookingTypeParam("?typ=consultation"), "consultation");
    assert.equal(readBookingTypeParam("?typ=tatuering"), "tattoo_session");
    assert.equal(readBookingTypeParam("?typ=tattoo"), "tattoo_session");
  });

  it("tål versaler, mellanslag och andra parametrar runt omkring", () => {
    assert.equal(readBookingTypeParam("?typ=Konsultation"), "consultation");
    assert.equal(readBookingTypeParam("?typ=%20tatuering%20"), "tattoo_session");
    assert.equal(readBookingTypeParam("?utm_source=instagram&typ=konsultation"), "consultation");
  });

  it("ger null utan parameter eller med okänt värde", () => {
    assert.equal(readBookingTypeParam(""), null);
    assert.equal(readBookingTypeParam("?typ="), null);
    assert.equal(readBookingTypeParam("?typ=piercing"), null);
    assert.equal(readBookingTypeParam("?typ=__proto__"), null);
    assert.equal(readBookingTypeParam("?type=konsultation"), null);
  });
});

describe("isBookingTypeLinkLanding", () => {
  it("scrollar när besökaren klickat på länken", () => {
    assert.equal(isBookingTypeLinkLanding({ search: "?typ=konsultation", navigationType: "navigate" }), true);
    assert.equal(isBookingTypeLinkLanding({ search: "?typ=tatuering", navigationType: "" }), true);
  });

  it("stannar kvar vid omladdning och bakåt", () => {
    assert.equal(isBookingTypeLinkLanding({ search: "?typ=konsultation", navigationType: "reload" }), false);
    assert.equal(isBookingTypeLinkLanding({ search: "?typ=konsultation", navigationType: "back_forward" }), false);
  });

  it("scrollar inte utan giltig typ", () => {
    assert.equal(isBookingTypeLinkLanding({ search: "", navigationType: "navigate" }), false);
    assert.equal(isBookingTypeLinkLanding({ search: "?typ=piercing", navigationType: "navigate" }), false);
  });
});
