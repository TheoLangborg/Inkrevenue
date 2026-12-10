/**
 * English copy. Mirrors the shape of sv.js — a missing key silently falls back
 * to Swedish rather than breaking the page.
 *
 * Note: the booking form sends Swedish VALUES to the CRM even in English (the
 * backend's duration estimator matches Swedish keywords). Only the labels the
 * customer reads are translated — see StudioLeadFormEnhanced.jsx.
 */
export const en = {
  common: {
    logoAlt: "Ink Revenue logo",
    loading: "Loading...",
    close: "Close",
    back: "Back",
    next: "Next step",
    seeAllStudios: "See all studios",
    exploreStudios: "Explore studios"
  },

  languageSwitcher: {
    label: "Language",
    sv: "Svenska",
    en: "English",
    svShort: "SV",
    enShort: "EN"
  },

  header: {
    nav: "Main navigation",
    home: "Home",
    studios: "Studios",
    faq: "FAQ",
    cta: "Book a free strategy call",
    ctaShort: "Book a call",
    openMenu: "Open menu",
    closeMenu: "Close menu"
  },

  footer: {
    home: "Home",
    studios: "Studios",
    faq: "FAQ",
    strategy: "Book a strategy call",
    privacy: "Privacy policy",
    aboutSite: "About this site",
    terms: "Terms of use",
    cookies: "Cookies",
    discoveryLabel: "Explore tattoos",
    forStudios: "For studio owners",
    bookingSystem: "Booking system for tattoo artists",
    marketing: "Marketing for studios",
    trial: "Try free for 30 days",
    cities: "Cities",
    styles: "Styles",
    cityLink: "Tattoos in {{city}}",
    styleLink: "{{style}} tattoos",
    contactHeading: "Contact us:",
    phone: "Phone:",
    email: "Email:",
    address: "Address:",
    copyright: "© 2026 Ink Revenue. Operated by {{name}}, sole trader.",
    operatorNote: "This page is run by Ink Revenue ({{name}}, sole trader), {{address}}, {{email}}.",
    credit: "Web design by"
  },

  home: {
    metaTitle: "More clients for your tattoo studio",
    schemaServiceName: "Marketing and booking system for tattoo studios",
    schemaServiceType: "Marketing for tattoo studios",
    metaDescription:
      "Ink Revenue handles your entire marketing — ads, content and client enquiries from start to finish. You focus on the art. We fill the calendar.",
    heroTitleLine1: "More bookings. Less admin.",
    heroTitleLine2: "We run the marketing for you.",
    heroLeadBefore: "Ink Revenue takes care of ",
    heroLeadBold: "your entire marketing",
    heroLeadAfter:
      " — ads, content and client enquiries from start to finish. You focus on the art. We fill the calendar.",
    ctaStrategy: "Book a free strategy call",
    ctaTrial: "Try free for 30 days",
    heroEyebrow: "For tattoo studios",
    heroPoint1: "No lock-in",
    heroPoint2: "No hidden fees",
    heroPoint3: "Try it without a card",
    heroCustomersPrompt: "Looking for a tattoo artist?",
    heroPhotoAlt: "A tattoo artist at work in the studio",

    howEyebrow: "Getting started",
    howTitle: "How Ink Revenue works",
    howLead: "Three simple steps from getting in touch to enquiries landing in your inbox.",
    howStep1Title: "Book a strategy call",
    howStep1Text:
      "We get to know your studio, your goals and the kind of clients you want to reach. The call is free and with no obligation.",
    howStep2Title: "We set everything up for you",
    howStep2Text:
      "We build your studio page, optimise your profile and launch the right marketing channels. You approve — we run it.",
    howStep3Title: "The enquiries start coming in",
    howStep3Text:
      "Log in and see enquiries, bookings and statistics in one place. We handle the follow-up — you tattoo.",

    studiosEyebrow: "For Studio Owners",
    studiosTitle: "You handle the tattoos. We handle the rest.",
    studiosLead:
      "Most studios lose clients because they are hard to find or reply too slowly. We solve that for you — you never have to learn a single marketing tool.",
    studiosBody:
      "You get a studio page that sells, ads that turn into booked clients, and a person who actually follows up on every enquiry.",
    studiosBadge1: "✓ You run no ads",
    studiosBadge2: "✓ You write no copy",
    studiosBadge3: "✓ We handle the inbox",
    studiosCard1Title: "Visible where clients look",
    studiosCard1Text:
      "We make sure you show up on Google, on social media and in our studio directory — where clients are already searching.",
    studiosCard2Title: "A studio page that sells you",
    studiosCard2Text:
      "Your page highlights style, gallery and feel — so the right clients recognise themselves straight away and pick you.",
    studiosCard3Title: "Better enquiries from the start",
    studiosCard3Text:
      "Clients describe idea, placement and budget up front — no more back and forth, and you can reply with a quote right away.",

    customersEyebrow: "For Tattoo Clients",
    customersTitle: "Find studios by your style — not by hashtags",
    customersLead:
      "Filter by style, city and feel. See the gallery, read about the studio — then send an enquiry directly without chasing DMs.",
    customersLoading: "Loading studios...",
    customersEmptyTitle: "More studios coming soon",
    customersEmptyText:
      "We add to the directory continuously. Come back soon to discover more studios and artists.",
    customersInviteEyebrow: "For studio owners",
    customersInviteTitle: "Your studio here?",
    customersInviteText: "We build your studio page and add you to the directory, where clients are already looking.",
    customersInviteCta: "Book a free call",

    whyTitle: "Why Ink Revenue Works",
    whyCard1Title: "100% managed service",
    whyCard1Text:
      "You pay for results, not for learning tools. We are your marketing department — you don't have to lift a finger.",
    whyCard2Title: "Better matches from the start",
    whyCard2Text:
      "Clients see style, location and gallery clearly — they get in touch because they have already chosen you, not on a hunch.",
    whyCard3Title: "No investment without results",
    whyCard3Text:
      "We work continuously and you see the statistics in real time. No hidden costs, no lock-in — cancel whenever you want.",
    trust1: "No lock-in period",
    trust2: "Free strategy call",
    trust3: "You always own your data",
    trust4: "Live within 1 week",

    plansEyebrow: "Plans & Pricing",
    plansTitle: "Pick what fits you",
    plansLead:
      "We offer four plans — you only pay for what you actually need. We go through exact pricing during the strategy call.",
    plan1Title: "Website build",
    plan1Model: "One-off cost",
    plan1Text:
      "We build you your own website from scratch — professional, mobile-friendly and ready to take on clients.",
    plan2Title: "Marketing plan",
    plan2Model: "% per client generated",
    plan2Text:
      "We run your marketing on social media and ads. You pay a share per client we generate — no fixed monthly fee.",
    plan2Link: "How we run the marketing",
    plan3Title: "Booking plan",
    plan3Model: "Monthly subscription",
    plan3Text:
      "A fixed monthly fee with no lock-in. You get your studio page in the directory, a booking form and your own login with full overview. Try it for 30 days first — no card needed.",
    plan3Link: "Try free for 30 days",
    plan4Title: "Combo package",
    plan4Model: "% per client generated",
    plan4Text:
      "Everything in one — marketing, studio page and booking management. You pay per client we deliver.",
    plansCta: "Book a free strategy call — we'll go through pricing",

    faqEyebrow: "Common questions",
    faqTitle: "Answers to what you're wondering",

    bookingEyebrow: "For Studio Owners",
    bookingTitle: "Ready for more bookings?",
    bookingLead:
      "Book a free strategy call — 20 minutes. We go through your goals, the clients you want to reach and which plan suits you best.",
    bookingBody: "The call comes with no obligation. You decide whether to move forward.",
    bookingBadge1: "✓ Free call",
    bookingBadge2: "✓ 20 minutes",
    bookingBadge3: "✓ Reply within 24h",

    faqItems: [
      {
        q: "Do we have to handle anything ourselves?",
        a: "No. You approve material and answer our questions — that's it. We handle ads, content, client contact and follow-up. The more you tell us about your style, the better the result."
      },
      {
        q: "How quickly do we see results?",
        a: "Most studios see their first enquiries within 1–2 weeks of launch. Volume and quality keep improving over the first 60–90 days as we optimise your channels."
      },
      {
        q: "How is this different from running Instagram or Google ourselves?",
        a: "Doing it yourself takes time and often gives uneven results. We specialise in the tattoo industry and know what works — you get a full marketing department for a fraction of the cost."
      },
      {
        q: "What does our studio page look like?",
        a: "Every studio gets a tailored page with your logo, gallery, style tags, an about text and a customised enquiry form. Clients can filter by style, city and feel — and send an enquiry with their idea and budget right away."
      },
      {
        q: "What happens if we want to cancel?",
        a: "You can cancel month by month without giving a reason. You always own your data, your images and your social media channels. We help with handover if you'd like."
      },
      {
        q: "Does it work for solo artists too?",
        a: "Absolutely. Ink Revenue suits solo artists just as well as studios with several artists. We adapt the setup and budget to your situation."
      },
      {
        q: "How quickly can we get started?",
        a: "Launch normally happens within 1 week of you approving the setup. We set up your studio page, start the right channels, and you can begin receiving enquiries almost immediately."
      }
    ]
  },

  faqPage: {
    metaTitle: "Frequently asked questions about Ink Revenue",
    metaDescription:
      "Answers to common questions about Ink Revenue — how the service works, what it costs, how quickly you see results and what happens if you want to cancel.",
    eyebrow: "Common questions",
    title: "Answers to what you're wondering",
    lead: "Everything you need to know about how Ink Revenue works — before you book a call.",
    ctaText: "Didn't find the answer to your question?",
    ctaButton: "Book a free strategy call",
    pricingIntro: "The price depends on the plan you choose. We offer four setups:",
    pricingItems: [
      { term: "Website build", text: " — one-off cost" },
      { term: "Marketing plan", text: " — a percentage per client generated, no fixed monthly fee" },
      { term: "Booking plan", text: " — a fixed monthly subscription with no lock-in" },
      {
        term: "Combo package",
        text: " — everything in one (except the website build), a percentage per client generated"
      }
    ],
    pricingOutro: "Book a free strategy call and we'll go through which setup suits you best.",
    items: [
      {
        q: "Do we have to handle anything ourselves?",
        a: "No. You approve material and answer our questions — that's it. We handle ads, content, client contact and follow-up. The more you tell us about your style, the better the result."
      },
      {
        q: "How quickly do we see results?",
        a: "Most studios see their first enquiries within 1–2 weeks of launch. Volume and quality keep improving over the first 60–90 days as we optimise your channels."
      },
      {
        q: "How is this different from running Instagram or Google ourselves?",
        a: "Doing it yourself takes time and often gives uneven results. We specialise in the tattoo industry and know what works — you get a full marketing department for a fraction of the cost."
      },
      {
        q: "What does our studio page look like?",
        a: "Every studio gets a tailored page with your logo, gallery, style tags, an about text and a customised enquiry form. Clients can filter by style, city and feel — and send an enquiry with their idea and budget right away."
      },
      {
        q: "What happens if we want to cancel?",
        a: "You can cancel month by month without giving a reason. You always own your data, your images and your social media channels. We help with handover if you'd like."
      },
      {
        q: "Does it work for solo artists too?",
        a: "Absolutely. Ink Revenue suits solo artists just as well as studios with several artists. We adapt the setup and budget to your situation."
      },
      {
        q: "How quickly can we get started?",
        a: "Launch normally happens within 1 week of you approving the setup. We set up your studio page, start the right channels, and you can begin receiving enquiries almost immediately."
      },
      {
        q: "What does it cost?",
        a: "The price depends on the plan you choose: Website build (one-off cost), Marketing plan (a percentage per client generated), Booking plan (monthly subscription) or Combo package (everything except the website build, a percentage per client). Book a free strategy call and we'll go through which setup suits you best.",
        rich: "pricing"
      },
      {
        q: "How do clients get in touch with us through Ink Revenue?",
        a: "In two ways. We market you in your own channels — Instagram, TikTok and Facebook — so you keep gaining followers and enquiries from there. You also appear in our studio directory, where clients filter by style and city and send an enquiry straight from your studio page. All enquiries collect with you — we reply and book them in."
      },
      {
        q: "Can we see how many enquiries we get?",
        a: "Yes. You log in and see all enquiries, bookings and your statistics in real time."
      }
    ]
  },

  directory: {
    metaTitleDefault: "Find tattoo studios in Sweden",
    metaTitleFiltered: "Tattoo studios {{parts}}",
    metaTitleCityPart: "in {{city}}",
    metaDescriptionBoth:
      "Find tattoo studios doing {{style}} in {{city}}. Filter, browse galleries and send your enquiry directly via Ink Revenue.",
    metaDescriptionStyle:
      "Tattoo studios specialising in {{style}}. See the gallery, read about the studio and send your enquiry directly.",
    metaDescriptionCity:
      "Tattoo studios in {{city}}. Filter by style, browse galleries and send your enquiry directly via Ink Revenue.",
    metaDescriptionDefault:
      "Explore tattoo studios in Sweden by style, city and feel. Filter down to a studio that fits your idea and send your enquiry directly.",
    eyebrow: "Find The Right Studio",
    titleBoth: "{{style}} tattoos in {{city}}",
    titleStyle: "Tattoo studios — {{style}}",
    titleCity: "Tattoo studios in {{city}}",
    titleDefault: "Explore tattoo studios in Sweden",
    leadFiltered: "Filter further by style, city and feel — then send your enquiry directly.",
    leadDefault: "Filter by style, city and feel to find a studio that fits your idea.",
    searchLabel: "Search",
    searchPlaceholder: "Studio, city or style",
    cityLabel: "City",
    allCities: "All cities",
    styleLabel: "Style",
    allStyles: "All styles",
    loading: "Loading studios...",
    resultsHeading: "{{count}} studios match your filters",
    emptyTitle: "No studios matched the filters",
    emptyText: "Try clearing the search or picking a different style or city.",
    seoBothText:
      "Find the best {{style}} artists in {{city}}. Send an enquiry directly to the studio — describe your idea, style and placement to get started.",
    seoStyleTitle: "{{style}} tattoos in Sweden",
    seoStyleText:
      "Explore tattoo studios specialising in {{style}} across Sweden. Every studio has its own expression — filter by city to find the right one.",
    seoCityText:
      "Browse tattoo studios in {{city}}. Compare styles, see galleries and send your enquiry directly to the studio that suits you best.",
    showAllCities: "Show all cities",
    showAllStyles: "Show all styles",
    styleInCity: "{{style}} in {{city}}",
    exploreTitle: "Explore tattoos by city and style",
    exploreText:
      "Ink Revenue gathers tattoo studios from all over Sweden. Pick a city or style to find the right studio for your idea.",
    exploreCityLink: "Tattoo studio in {{city}}",
    exploreStyleLink: "{{style}} tattoos",
    jsonLdName: "Tattoo studios on Ink Revenue",
    loadError: "We couldn't load the studios right now. Please try again in a moment."
  },

  studioCard: {
    fallbackSummary: "Explore the studio's style, images and how to get in touch.",
    country: "Sweden",
    kind: "Tattoo studio",
    cta: "View studio",
    ariaLabel: "View studio {{name}}",
    logoAlt: "{{name}} logo"
  },

  studio: {
    metaFallbackTitle: "Studio page",
    metaErrorTitle: "Studio page could not be shown",
    metaDescriptionFallback: "Explore tattoo studios and send your enquiry directly to the studio.",
    metaDescriptionGenerated:
      "{{name}}{{city}} — tattoo studio on Ink Revenue{{styles}}. Send your enquiry directly.",
    metaCityPart: " in {{city}}",
    metaStylePart: ". Specialising in {{styles}}",
    loading: "Loading the studio page...",
    errorTitle: "The studio page could not be shown",
    errorText: "This studio could not be found.",
    backToDirectory: "Back to studios",
    kind: "Tattoo studio",
    sendRequest: "Send an enquiry",
    backToCatalog: "Back to the directory",
    logoAlt: "{{name}} logo",
    location: "Location",
    serviceArea: "Area",
    visitWebsite: "Visit website",
    seeInstagram: "See Instagram",
    aboutEyebrow: "About The Studio",
    aboutTitle: "About the studio",
    howEyebrow: "How It Works",
    howTitle: "How a first enquiry works",
    previewEyebrow: "Preview mode",
    previewTitle: "Quick test without a full studio setup",
    previewText:
      "You don't need to fill in all the CRM information to see the design. For a real end-to-end test it's enough that the test studio has a slug, is active and has its public page enabled.",
    previewMessageWithSlug:
      'This is a demo page with a local test design, but the form is submitted to the CRM studio "{{slug}}".',
    previewMessageNoSlug:
      "This is a local demo page for quick testing. To test real leads, open /studio-preview/your-slug.",
    cardEyebrow: "Directory card",
    cardTitle: "How you appear in the directory",
    cardArea: "Area: {{area}}",
    trustEyebrow: "Good To Know",
    trustTitle: "Before you send",
    trustContactLabel: "Contact",
    trustContactValue: "Straight to the studio",
    trustContactText: "Your enquiry goes directly to the studio you picked.",
    trustReplyLabel: "Reply",
    trustReplyValue: "Email or phone",
    trustReplyText: "Leave whichever suits you best and it'll be easy for them to get back to you.",
    trustGalleryLabel: "Gallery",
    trustGalleryValue: "{{count}} images to browse",
    trustGalleryText: "Have a look through earlier work before you send your enquiry.",
    trustDetailsLabel: "Good detail",
    trustDetailsValue: "Style, placement and budget",
    trustDetailsText:
      "A little more detail makes it easier for the studio to give you a relevant first reply.",
    stepsFlowTitle1: "Tell them about your idea",
    stepsFlowText1:
      "Fill in style, placement, size and a description so the studio gets a clear picture straight away.",
    stepsFlowTitle2: "Send your enquiry",
    stepsFlowText2:
      "Feel free to add a reference image if you want to show style, feel or inspiration more clearly.",
    stepsFlowTitle3: "The next step becomes clear",
    stepsFlowText3:
      "You get the right next step based on the studio's setup — whether that's a booking, a reply or a manual review.",
    stepsBasicTitle1: "Briefly describe your idea",
    stepsBasicText1: "Describe the motif, style, placement and any references or inspiration.",
    stepsBasicTitle2: "The studio gets back to you",
    stepsBasicText2:
      "You'll hear about the next step, pricing, a consultation or a booking depending on their setup.",
    galleryEyebrow: "Gallery",
    galleryTitle: "Selected work from the studio",
    relatedEyebrow: "More Studios",
    relatedTitle: "Similar studios to explore",
    reserveActionName: "Send an enquiry",
    photoDescription: "{{name}} — tattoo work",
    mapsQuery: "tattoo studio {{name}} {{city}}"
  },

  themedStudio: {
    loading: "Loading...",
    error: "The studio page could not be loaded.",
    bookNow: "Book now",
    instagram: "Instagram",
    website: "Website",
    aboutLine1: "About",
    aboutLine2: "the studio",
    visitWebsite: "Visit website",
    howTitle: "How it works",
    step1Title: "Tell us about your idea",
    step1Text:
      "Fill in style, placement, size and a short description. Feel free to attach a reference image.",
    step2Title: "The studio gets back to you",
    step2Text:
      "You'll hear from the studio about a price estimate, a consultation or a direct booking — depending on their setup.",
    step3Title: "Time for the tattoo",
    step3Text:
      "Come to the studio at the agreed time and turn your idea into lasting art.",
    gallery: "Gallery",
    formTitle: "Send your enquiry",
    formIntro:
      "Fill in the form below — the more you tell them, the easier it is for the studio to give you a relevant answer right away.",
    studioAlt: "{{name}} studio",
    imageAlt: "{{name}} — image {{index}}",
    fallbackTitle: "Studio",
    cityKind: "{{city}} · Tattoo studio",
    // The section with photos of the premises (studioRegistry.photos).
    studioTitle: "The studio"
  },

  // Royalkave's photos of the premises, pages/studios/index.js.
  royalkave: {
    photoLoungeAlt: "The lounge at {{name}}: a leather sofa under a black arch, the work stations behind it",
    photoFloorAlt: "The tattoo chair on the glossy black marble floor",
    photoBustAlt: "Plaster bust in front of a black-and-white photograph of a waterfall",
    photoChairAlt: "Black leather tattoo chair, with the next room through the arch"
  },

  // Ghost Ink's own studio page, pages/studios/GhostInkPage.jsx.
  ghostInk: {
    metaTitle: "{{artist}} – tattoo artist at {{studio}}, {{city}}",
    // The job title in the page's structured data (schema.org Person.jobTitle).
    schemaJobTitle: "Tattoo artist",
    metaDescription:
      "Book a tattoo or a consultation with {{artist}} at {{studio}} in {{city}}. Send your enquiry with a reference image. You must be 18 or older.",
    // The line under the name in the hero. The studio is a line, not the heading.
    heroPlace: "Tattoos at {{studio}} in {{city}}",
    // The hero banner. The text in the image first, then what it shows.
    heroBannerAlt: "Wardhoff Ink – Black & Grey Tattoo Artist. {{artist}} working on a back piece.",
    ctaBook: "Book a time",
    instagram: "Instagram",
    // Shown under "About Hampus" until his own text is in the CRM. Sharpen with
    // his own words on his style. Where he tattoos is already in the hero.
    aboutFallback: "He has a style of his own, and your idea is the starting point. Book him directly here.",
    workTitle: "Selected work",
    slotWork: "Image coming",
    slotWorkHidden: "Portfolio images will be published soon.",
    workMore: "More work on Instagram",
    aboutTitle: "About {{artist}}",
    bookingTitle: "Book a time",
    // Same promise as the form's thank-you message (leadForm.success) and faqAfterA.
    bookingLead:
      "Describe your idea in the form. You'll normally hear back within 24 hours, by email or phone.",
    rulesLabel: "Before you book",
    ruleAgeTitle: "You need to be 18",
    ruleAgeText: "The age limit applies to every tattoo, whatever the size.",
    ruleImageTitle: "Bring a reference image",
    ruleImageText:
      "An image of the design, style or placement says more than a long description and makes it easier to respond to your idea right away.",
    // Added when a consultation can be booked without an image.
    ruleImageNoImage: "No image? Choose a consultation.",
    ruleDepositTitle: "{{amount}} SEK deposit for consultations",
    ruleDepositText:
      "Applies to consultations, mainly ahead of larger tattoos. The deposit is deducted from the price at your tattoo appointment.",
    ruleFeeTitle: "{{amount}} SEK booking fee for consultations",
    ruleFeeText:
      "The fee is paid when you book the consultation and keeps the time reserved for you.",
    // Answers that hold whatever Hampus decides. Aftercare, cancellation and a
    // price in SEK are added once he has answered (tattoo-crm/docs/ghost-ink-studiosida.md).
    faqTitle: "Common questions",
    faqPriceQ: "How much does a tattoo cost?",
    faqPriceA:
      "The price depends on size, placement and how detailed the design is. Add your budget in the form, so he knows what you have in mind.",
    faqUnsureQ: "I'm not sure exactly what I want. Can I still book?",
    faqUnsureA:
      "Yes. Choose a consultation in the form and describe your idea, and you'll go through it together.",
    faqWriteQ: "What should I write in my enquiry?",
    faqWriteA:
      "Pick the style, placement and size from the lists and describe the design in your own words. Attach an image that shows what you have in mind. The more you share, the easier it is to respond to your idea.",
    faqAfterQ: "What happens after I send my enquiry?",
    // The confirmation email only goes out when the customer gave an email
    // address (sendLeadAutoReply in tattoo-crm). Same 24 hours as bookingLead.
    // "We" is InkRevenue, which replies first (user's decision 2026-09-18). The
    // name is not written on the page.
    faqAfterA:
      "If you gave an email address, you'll get a confirmation right away with a summary of your enquiry. We'll then get back to you, normally within 24 hours, by email or phone.",
    faqPrepareQ: "How do I prepare for my tattoo?",
    faqPrepareA:
      "Eat properly beforehand and get a good night's sleep. Avoid alcohol for 24 hours before. The skin where the tattoo will go should be intact and not sunburnt.",
    faqWhereQ: "Where is the studio?",
    faqWhereA: "{{studio}} is at {{street}} in {{city}}.",
    // The Studio section, with photos of the tattoo room and the waiting area.
    studioTitle: "The studio",
    studioText: "He tattoos at {{studio}}, {{street}}, {{city}}.",
    studioMap: "Get directions",
    studioRoomAlt: "The tattoo room at {{studio}}",
    studioLoungeAlt: "The waiting area at {{studio}}",
    stripLabel: "Contact"
  },

  artists: {
    eyebrow: "The artists",
    title: "Choose who tattoos you",
    intro: "Browse each artist's own work and book directly with the one who fits your idea.",
    workCount: "{{count}} pieces in the portfolio",
    workCountOne: "1 piece in the portfolio",
    noWorks: "Portfolio coming soon",
    seePortfolio: "See portfolio",
    seePortfolioOf: "See the full portfolio of {{name}}",
    bookWith: "Book with {{name}}",
    selectedBookWith: "Selected – go to booking",
    selected: "Selected",
    guestBadge: "Guest artist",
    guestPeriod: "Guest artist · in the studio {{period}}",
    portfolioAria: "Portfolio – {{name}}",
    imageAlt: "Tattoo by {{name}}, image {{index}}"
  },

  gallery: {
    openImage: "Open image {{index}} of {{total}}",
    imageAlt: "{{studio}} – tattoo {{index}}",
    imageCount: "{{count}} images",
    seePortfolio: "See the full portfolio",
    portfolioAria: "Portfolio – {{studio}}",
    portfolioEyebrow: "Portfolio",
    portfolioSub: "Click an image to see it close up.",
    closePortfolio: "Close the portfolio",
    close: "Close",
    prevImage: "Previous image",
    nextImage: "Next image",
    lightboxAria: "Image {{index}} of {{total}}"
  },

  trial: {
    metaTitle: "Try free for 30 days",
    metaDescription:
      "Try Ink Revenue free for 30 days — no card needed. Your own studio page, smarter booking enquiries and everything in one place. No lock-in.",
    eyebrow: "For tattoo studios & artists",
    title: "Try free for 30 days",
    lead: "Your own studio page, booking enquiries with idea, placement and budget already filled in — and everything gathered in your own login. Create the account in a few minutes.",
    ctaPrimary: "Get started free",
    ctaNote: "30 days free — no card, no lock-in, cancel whenever you want",
    badge1: "✓ No card needed",
    badge2: "✓ Done in minutes",
    badge3: "✓ You always own your data",
    includedEyebrow: "What's included",
    includedTitle: "Everything you need to take on more bookings",
    includedLead:
      "The trial gives you the full booking plan — the same tools our paying studios use every day.",
    included1Title: "Your own studio page",
    included1Text:
      "Logo, gallery, style tags and an about text — in our directory where clients search for studios by style and city.",
    included2Title: "Enquiries with substance",
    included2Text:
      "Clients describe idea, placement and budget right in the form — no more back and forth in DMs, and you can reply with a quote right away.",
    included3Title: "Everything in one place",
    included3Text:
      "Enquiries, bookings and statistics in your own login. No spreadsheets, no missed messages.",
    startEyebrow: "Getting started",
    startTitle: "From account to enquiries in three steps",
    start1Title: "Create your account",
    start1Text:
      "Register the studio in a couple of minutes. No card, no sales calls — you test at your own pace.",
    start2Title: "Set up your page",
    start2Text: "Upload your logo and gallery, pick your styles and enable the booking form.",
    start3Title: "Start receiving enquiries",
    start3Text: "Share your page in your bio and let clients reach out — it all lands in your inbox.",
    readyTitle: "Ready to try?",
    readyText:
      "30 days is plenty to set up your page and get a feel for the flow. You never enter a card, and the trial doesn't roll into a subscription — if you want to continue you pick a plan yourself. If you don't like it, it costs you nothing.",
    readyCta: "Try free for 30 days",
    trust1: "30 days free",
    trust2: "No card needed",
    trust3: "No lock-in period",
    trust4: "You always own your data",
    trust5: "Up and running in minutes",
    altEyebrow: "Would you rather not do it yourself?",
    altTitle: "We can run the whole marketing for you",
    altText:
      "Ads, content and follow-up on every enquiry — fully managed by us. Book a free strategy call and we'll go through what suits your studio best.",
    altCta: "Book a free strategy call"
  },

  // The landing pages in pages/SeoLandingPage.jsx. See the note in sv.js.
  landing: {
    relatedTitle: "Read more",
    relatedBookingSystem: "Booking system for tattoo artists",
    relatedMarketing: "Marketing for tattoo studios",
    relatedStudios: "Find tattoo studios",
    relatedFaq: "Frequently asked questions about Ink Revenue",

    bookingSystem: {
      metaTitle: "Booking system for tattoo artists – try it free",
      metaDescription:
        "Booking requests with idea, placement, budget and reference images filled in. Studio page, inbox and bookings in one place. Try it free for 30 days.",
      breadcrumb: "Booking system for tattoo artists",
      eyebrow: "Booking system for tattoo artists",
      title: "A booking system built for tattoo artists and tattoo studios",
      lead: "A tattoo starts with an idea, not with a service picked from a list. With Ink Revenue the client sends the idea, placement, size, budget and reference images in one request — and you have everything in your own login.",
      ctaPrimary: "Try it free for 30 days",
      ctaSecondary: "Book a free strategy call",
      introTitle: "Why an ordinary booking system falls short for tattoos",
      introParagraphs: [
        "Most booking systems assume the client picks a service with a fixed duration and a fixed price, like a haircut. A tattoo rarely works that way. Size, placement, level of detail and whether it is a cover-up decide how long it takes and what it costs. That is why almost every booking starts with a conversation.",
        "That conversation usually happens in DMs, spread across Instagram, Facebook and text messages. It takes time, and requests get forgotten. Ink Revenue gathers it in a form that asks the right questions from the start, so you can assess the job and reply with a quote straight away."
      ],
      featuresEyebrow: "What's included",
      featuresTitle: "Everything you need to take bookings",
      features: [
        {
          title: "Requests with substance",
          text: "The client describes the idea, style, placement, size and budget and attaches up to five reference images. No back-and-forth in DMs, and you can reply with a quote straight away."
        },
        {
          title: "Your own studio page",
          text: "Logo, gallery, styles and an about text on a page listed in our studio directory, where clients search for studios by style and city. Link it in your Instagram bio."
        },
        {
          title: "Everything in one place",
          text: "Requests, bookings, waiting list and statistics in your own login. No spreadsheets and no missed messages."
        },
        {
          title: "The client picks the artist",
          text: "If there are several of you in the studio, each artist is shown with name and portfolio, and the client can choose who to book."
        },
        {
          title: "Built for mobile",
          text: "Most clients arrive from Instagram and TikTok on their phones. The studio page and the form are made to be filled in there."
        },
        {
          title: "You own your data",
          text: "No lock-in period. Your clients, images and requests are always yours, and you can cancel whenever you like."
        }
      ],
      stepsEyebrow: "How to get started",
      stepsTitle: "From account to requests in three steps",
      steps: [
        {
          title: "Create your account",
          text: "Register the studio in a couple of minutes. No card and no sales calls — try it at your own pace."
        },
        {
          title: "Set up your page",
          text: "Upload your logo and gallery, choose your styles and switch on the booking form."
        },
        {
          title: "Receive requests",
          text: "Share your page in your bio and let clients get in touch. Everything lands in your inbox."
        }
      ],
      fitTitle: "For solo artists and studios with several artists",
      fitParagraphs: [
        "The booking system suits a solo artist just as well as a studio with several artists. The solo artist gets a simple page to link to and no longer has to keep track of requests in DMs. A studio with several artists gets every request in one place and can let the client choose an artist right in the form.",
        "If you would rather have someone else handle the marketing too, we can take care of it: ads, content and follow-up on every request. The booking system is then part of the package."
      ],
      faqTitle: "Frequently asked questions about the booking system",
      faq: [
        {
          q: "What does the booking system cost?",
          a: "The booking plan is a monthly subscription with no lock-in period. You first try it free for 30 days without a card, and the trial does not turn into a subscription automatically. We go through exact prices in a free strategy call."
        },
        {
          q: "Can clients book straight from Instagram?",
          a: "Yes. You put the link to your studio page in your bio, and the client fills in the form on their phone. The request lands in your Ink Revenue inbox."
        },
        {
          q: "Does it work if I tattoo on my own?",
          a: "Yes. Ink Revenue suits solo artists just as well as studios with several artists. You get the same studio page, the same form and the same login."
        },
        {
          q: "How quickly can we get started?",
          a: "Creating the account takes a few minutes. Then you upload your logo and gallery, choose your styles and switch on the form, and clients can start sending requests."
        },
        {
          q: "What happens to our data if we stop?",
          a: "You can cancel whenever you like, with no lock-in period. You always own your data and your images."
        }
      ],
      ctaTitle: "Try the booking system for free",
      ctaText:
        "30 days is plenty to set up your page and get a feel for the flow. You never enter a card, and if you want to continue you choose a plan yourself.",
      trust: ["30 days free", "No card needed", "No lock-in period", "You always own your data"]
    },

    marketing: {
      metaTitle: "Marketing for tattoo studios",
      metaDescription:
        "We run the marketing for tattoo studios: ads, social media content and follow-up on every enquiry. No lock-in period.",
      breadcrumb: "Marketing for tattoo studios",
      eyebrow: "Marketing for tattoo studios",
      title: "Marketing for tattoo studios, fully handled by us",
      lead: "Ink Revenue takes care of ads, content and client enquiries for tattoo studios across Sweden. You approve the material, we do the rest, and you see every enquiry and booking in your own login.",
      ctaPrimary: "Book a free strategy call",
      ctaSecondary: "Try the booking system for free",
      introTitle: "You want to tattoo, not write ad copy",
      introParagraphs: [
        "Most tattoo artists want to spend their time on the art, not on ads, posts and algorithms. Yet a lot depends on how the studio shows up on Instagram, TikTok, Facebook and Google, and on how quickly someone replies when a client gets in touch. Many studios lose clients because they are hard to find or reply too slowly.",
        "That is where we come in. We specialise in the tattoo industry and handle the whole chain, from the post or ad that sparks interest to the follow-up on the enquiry. You don't need to learn a single marketing tool."
      ],
      featuresEyebrow: "What we do",
      featuresTitle: "A whole marketing department for your studio",
      features: [
        {
          title: "Social media ads",
          text: "We set up and run your ads and keep track of what brings in enquiries, so the budget goes where it makes a difference."
        },
        {
          title: "Content in your channels",
          text: "We create posts for Instagram, TikTok and Facebook based on your images and your style. You approve before anything is published."
        },
        {
          title: "Follow-up on every enquiry",
          text: "All enquiries are gathered in one place. We reply, follow up and book clients in, so no one is left without an answer."
        },
        {
          title: "A studio page that sells",
          text: "Your page highlights style, gallery and feel, so the right clients recognise themselves straight away and send a well-thought-out enquiry."
        },
        {
          title: "Visibility in the studio directory",
          text: "You are listed in our directory, where clients filter by style and city and send an enquiry directly through your studio page."
        },
        {
          title: "Real-time statistics",
          text: "Log in and see every enquiry, booking and your statistics. No guessing about what the marketing delivers."
        }
      ],
      stepsEyebrow: "Get started",
      stepsTitle: "How it works",
      steps: [
        {
          title: "Book a strategy call",
          text: "We get to know your studio, your goals and the clients you want to reach. The call is free and without obligation."
        },
        {
          title: "We set everything up",
          text: "We build your studio page, optimise your profile and start the right channels. You approve, we run it."
        },
        {
          title: "The enquiries come in",
          text: "You see enquiries, bookings and statistics in your login. We handle the follow-up, you tattoo."
        }
      ],
      fitTitle: "Pay per client, not per month",
      fitParagraphs: [
        "The marketing plan costs a share per client we bring in, with no fixed monthly fee. If you want everything in one, the combo package covers marketing, the studio page and booking management, also paid per client. We go through exact prices in the strategy call.",
        "The setup suits both solo artists and studios with several artists, and we adapt it to your situation. If you would rather run the marketing yourselves, you can start with just the booking system and try it free for 30 days."
      ],
      faqTitle: "Frequently asked questions about the marketing",
      faq: [
        {
          q: "Do we need to handle anything ourselves?",
          a: "No. You approve material and answer our questions. We handle ads, content, client contact and follow-up. The more you tell us about your style, the better the result."
        },
        {
          q: "What does the marketing cost?",
          a: "The marketing plan costs a share per client we bring in, with no fixed monthly fee. The combo package with studio page and booking management is also paid per client. We go through exact prices in a free strategy call."
        },
        {
          q: "Which channels do you market us in?",
          a: "In your own channels on Instagram, TikTok and Facebook, and in our studio directory where clients search for studios by style and city. All enquiries are gathered with you."
        },
        {
          q: "How quickly can we get started?",
          a: "We normally start within a week of you approving the plan. We set up your studio page and start the right channels."
        },
        {
          q: "Are we tied to a contract?",
          a: "No. There is no lock-in period, and you can cancel month by month. You always own your data, your images and your social media channels."
        }
      ],
      ctaTitle: "Ready for more bookings?",
      ctaText:
        "Book a free 20-minute strategy call. We go through your goals, the clients you want to reach and which setup suits you best.",
      trust: ["Free strategy call", "No lock-in period", "Up and running within 1 week", "You always own your data"]
    }
  },

  notFound: {
    metaTitle: "Page not found",
    metaDescription:
      "The page you're looking for no longer exists. Go back to the home page or open the studio directory.",
    title: "Page not found",
    text: "The link seems wrong, or the page no longer exists. You can always go back to the home page or open the studio directory.",
    home: "To the home page",
    studios: "See studios"
  },

  productPreview: {
    eyebrow: "The product",
    title: "This is what you see when you log in",
    lead:
      "Enquiries, bookings, waiting list and social media in one place. Click through the views below — these are the same screens studios work in every day.",
    tabsLabel: "Choose a view",
    note:
      "Shown with sample data, and in Swedish — that is the language of the CRM. Your studio only ever sees its own data."
  },

  crmPreview: {
    waiting: "Waiting for live preview from the CRM...",
    savedMessage:
      "Saved public page for {{name}}. When the preview is embedded in the CRM it updates live as you type.",
    fallbackStudio: "the studio"
  },

  legal: {
    updated: "Last updated: {{date}}",
    questions: "Questions about how we handle your data?",
    readAlso: "Read also: {{name}}",
    openAsPage: "Open as its own page",
    closeDocument: "Close the document",
    translationNotice:
      "This is an English translation. The Swedish version is the legally binding one, and if the two ever differ, the Swedish text applies.",
    privacyLabel: "Privacy policy",
    termsLabel: "Terms of use"
  },

  consent: {
    notePrefix:
      "What you enter is saved as you type and used to respond to your enquiry. Read more in our",
    notePrivacy: "privacy policy",
    noteMiddle: "and our",
    noteTerms: "terms of use"
  },

  cookieConsent: {
    label: "Cookies",
    text: "May we use Meta's pixel? It sets cookies and tells Meta which of Ink Revenue's pages you visit, so that we can show and measure ads on Instagram and Facebook.",
    readMore: "Read more",
    decline: "Decline",
    accept: "Accept"
  },

  strategyForm: {
    note: "Briefly tell us where you are today and what you'd like help with, so we can make the first call more relevant.",
    name: "Name",
    namePlaceholder: "Your name",
    studio: "Studio",
    studioPlaceholder: "Studio name",
    email: "Email",
    emailPlaceholder: "name@yourstudio.com",
    phone: "Phone number",
    phonePlaceholder: "+46 70 000 00 00",
    message: "Message",
    messagePlaceholder: "Briefly describe your goals and the kind of help you're looking for",
    honeypot: "Leave this field empty",
    submit: "Book the strategy call",
    submitting: "Sending...",
    errorName: "Please enter your name.",
    errorStudio: "Please enter the studio name.",
    errorEmail: "Please enter a valid email address.",
    reminderConsent: "Remind me by email or text message if I don't send this (no more than three times).",
    errorFields: "Check the fields marked in red and try again.",
    sending: "Sending your enquiry...",
    success: "Thanks! We've received your enquiry and normally get back within 24 hours.",
    errorGeneric: "We couldn't send that right now. Check your details and try again shortly."
  },

  leadForm: {
    campaign: {
      badge: "Offer right now",
      deadline: "Valid through {{date}}",
      deadlineToday: "Valid until midnight tonight",
      note: "You get the offer automatically when you submit the form — no code needed.",
      appliesToTattoo: "Applies to tattoo sessions.",
      appliesToConsultation: "Applies to consultations.",
      granted: "The offer is attached to your request."
    },
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    otherStyle: "Other (style not listed)",
    otherPlacement: "Other (type it yourself)",
    fallbackStyles: [
      "Fineline / fine detail",
      "Black & grey realism",
      "Cover-up",
      "Ornamental / heavy pattern"
    ],
    sizeTiny: "Very small (up to {{cm}} cm)",
    sizeSmall: "Small (up to {{cm}} cm)",
    sizeMedium: "Medium (up to {{cm}} cm)",
    sizeLarge: "Large (up to {{cm}} cm)",
    sizeExtra: "Extra large (over {{cm}} cm)",
    sizeExtraNoThreshold: "Extra large / full sleeve / back",
    sizeTinyName: "Very small",
    sizeSmallName: "Small",
    sizeMediumName: "Medium",
    sizeLargeName: "Large",
    sizeExtraName: "Extra large",
    sizeRangeUpTo: "up to {{cm}} cm",
    sizeRangeOver: "over {{cm}} cm",
    sizeRangeNoThreshold: "full sleeve / back",

    stepTattooLabel: "About the tattoo",
    stepTattooHeading: "Tell us about your tattoo",
    stepTimeLabel: "Pick a time",
    stepTimeHeading: "Pick a time that suits you",
    stepContactLabel: "Your details",
    stepContactHeading: "Your contact details",
    progressAria: "Step {{current}} of {{total}}",
    progressLabel: "Step {{current}} of {{total}}",

    honeypot: "Leave this field empty",
    typeTattoo: "Tattoo booking",
    typeConsultation: "Consultation",
    typeHint:
      "Know what you want? Choose tattoo booking. Want to talk the idea through, or is the piece large? Choose consultation.",
    fallbackNote:
      "The style you were after isn't among the studio's selectable styles, so we've switched to a consultation. Describe what you want and the studio will come back with a suggestion.",
    fallbackBack: "Back to the styles",

    artistLabel: "Tattoo artist",
    artistAnyOption: "No preference",
    artistAnyHint: "Studio decides",
    artistGuestBadge: "Guest artist",
    artistGuestPeriod: "In the studio {{period}}",
    styleLabel: "Style",
    stylePlaceholder: "Choose a style...",
    placementLabel: "Placement",
    placementPlaceholder: "Choose a placement...",
    placementFreeText: "Arm, back, leg...",
    placementUseList: "Pick from the list instead",
    sizeLabel: "Size",
    sizePlaceholder: "Choose a size...",
    sizeFreeText: "Small, medium or in cm",
    budgetLabel: "Budget",
    budgetPlaceholder: "E.g. SEK 3000-5000",
    descriptionConsultation: "What would you like to discuss?",
    descriptionTattoo: "Tell us about your tattoo",
    descriptionPlaceholderConsultation:
      "Briefly describe your idea, your questions or what you'd like to go through during the consultation.",
    descriptionPlaceholderTattoo:
      "Describe the motif, the feel, references and anything else the studio should know.",

    imageLabel: "Reference images",
    imageHint:
      "Optional. Up to {{count}} images that show style, motif or a reference. JPG, PNG or WEBP, max {{max}} MB per image.",
    // The studio requires the image (requireInspirationImage).
    imageLabelRequired: "Reference images",
    imageHintRequired:
      "Required — at least one image, up to {{count}}. Show the design, style or placement. JPG, PNG or WEBP, max {{max}} MB per image.",
    imageRequired: "Add at least one reference image to continue.",
    imageProcessing: "Processing the image...",
    imageProcessingMany: "Processing image {{current}} of {{total}}...",
    imageListLabel: "Attached images",
    imagePreviewAlt: "Preview of reference image {{index}}",
    imageRemoveNumbered: "Remove image {{index}}",
    imageViewNumbered: "View image {{index}} full size",
    imageViewClose: "Close image",
    imagesAttached: "{{count}} of {{max}} images attached",
    // Trying the design on the body (TryOnLauncher), only for studios in TRYON_STUDIO_SLUGS.
    tryOnButton: "Try the design on your body",
    tryOnHint: "Take a photo of where the tattoo will go and see how it looks. The picture is added here.",
    tryOnTitle: "Try the tattoo on your body",
    imageLimitReached: "You can attach up to {{max}} images. Remove one to add another.",
    imageError: "We couldn't prepare that image for upload. Please try again.",
    imageTypeUnsupported: "That file format isn't supported. Upload a JPG, PNG or WEBP image.",
    imageTooLarge: "The image is too large ({{size}} MB). Choose a file of at most {{max}} MB.",
    imageUnreadable: "We couldn't read that image. Choose another file.",
    imageCompressFailed: "We couldn't compress the image. Try again with another file.",
    imageTooDetailed:
      "The image is too detailed to compress enough. Try a smaller image or a lower resolution.",

    checkingAvailability: "Checking available times...",
    availabilityError: "We couldn't check available times right now.",
    availabilityStale:
      "We couldn't refresh the times right now. The times below are from the most recent check, so we can't book them directly — pick a time again and we'll send it as a request for the studio to confirm.",
    noSlots:
      "We have no available times to show right now. Continue anyway — the studio reviews your request and gets back to you with times that work.",
    timesAreRequests:
      "The studio reviews your request before a time is confirmed. Pick a time that suits you — it's sent as a request for the studio to confirm.",
    prevWeek: "Previous week",
    nextWeek: "Next week",
    selectedTime: "Selected time",
    selectedTimeValue: "{{date}} at {{time}}",
    pickTimeFirst: "Pick at least one available time before continuing.",

    nameLabel: "Name",
    namePlaceholder: "Your name",
    emailLabel: "Email",
    emailPlaceholder: "name@mail.com",
    phoneLabel: "Phone number",
    phonePlaceholder: "+46 70 000 00 00",

    depositLabel: "Deposit required:",
    depositText: "SEK {{amount}} is paid when booking and is deducted from the final price.",
    feeLabel: "Booking fee:",
    feeText:
      "SEK {{amount}} is an administrative fee paid when booking and is not deducted from the final price.",
    stripeNote: "Payment is handled securely via Stripe, straight to the studio.",
    depositLaterText:
      "The studio charges a SEK {{amount}} deposit when your time is confirmed. You pay nothing now.",
    feeLaterText:
      "The studio charges a SEK {{amount}} booking fee when your time is confirmed. You pay nothing now.",
    feeLinkText:
      "Once the studio has confirmed your time, you'll get a link to pay the SEK {{amount}} booking fee.",
    feeLinkTiersText:
      "Once the studio has confirmed your time, you'll get a link to pay the booking fee: SEK {{short}} for sessions under {{limit}}, otherwise SEK {{standard}}.",
    depositLinkText:
      "Once the studio has confirmed your time, you'll get a link to pay the SEK {{amount}} deposit. It is deducted from the price.",
    depositLinkTiersText:
      "Once the studio has confirmed your time, you'll get a link to pay the deposit: SEK {{short}} for sessions under {{limit}}, otherwise SEK {{standard}}. It is deducted from the price.",
    feeNotRefundable:
      "The fee is not deducted from the price and is not refunded if you cancel or don't show up.",
    payNothingNow: "You pay nothing now.",
    tierLimitHour: "an hour",
    tierLimitHours: "{{hours}} hours",
    tierLimitMinutes: "{{minutes}} minutes",
    consultationFree: "The consultation is free to book.",
    consultationFirstQuestion:
      "Would you like to start with a short consultation (about {{minutes}} min) before the tattoo?",
    consultationFirstYes: "Yes, please",
    consultationFirstNo: "No, I know what I want",
    consultationFirstHint:
      "The consultation comes right before the tattoo, in the same visit, so you can go through the design together first.",
    consultationFirstClose: "Close and keep editing",
    consultationFirstSummaryLabel: "Your booking:",
    consultationFirstSummary:
      "Consultation (about {{minutes}} min) + tattoo session. The consultation comes right before the tattoo, in the same visit.",
    consultationFirstChange: "Change",
    policyIntro:
      "By sending your request, you accept the studio's cancellation and rescheduling policy:",

    payHeading: "Pay SEK {{amount}}",
    paySecure: "Secure payment via Stripe",
    payButton: "Pay SEK {{amount}}",
    payProcessing: "Processing...",
    payFailed: "The payment failed. Please try again.",
    payUnconfirmed: "The payment wasn't confirmed. Contact the studio if you were charged.",
    payPreparing: "Preparing payment...",
    payStartFailed: "We couldn't start the payment. Please try again.",
    payToPayment: "Go to payment — SEK {{amount}}",
    payRegistering: "Registering your booking...",
    paySavedFailed:
      "The payment went through but the booking couldn't be saved. Try registering it again below.",
    payRegisterRetryInfo:
      "Your payment is complete. The request couldn't be registered — try again below. You won't be charged twice.",
    payRegisterRetry: "Register the request again",

    paidTitle: "Payment complete",
    paidAmount: "SEK {{amount}}",
    paidMessageBefore: "Your enquiry has been sent to ",
    paidMessageAfter:
      " and the deposit is paid. You'll receive a confirmation by email shortly.",
    paidFallbackStudio: "the studio",

    // The receipt after a sent enquiry (LeadSentScreen), paid or not.
    sentTitle: "Enquiry sent",
    sentSummaryTitle: "What you sent",
    sentContactTitle: "The studio will reach you at",
    sentImageOne: "1 image attached",
    sentImages: "{{count}} images attached",
    newRequest: "Send another enquiry",

    successPreviewNote: "Preview of the thank-you message shown after an enquiry is sent",
    previewNotice:
      "Preview mode: connect the page to a CRM slug to test sending real leads.",
    previewDisabled: "This demo page isn't connected to a real studio in the CRM yet.",
    previewReadOnly:
      "Preview: the form can't be submitted from here. Open your public page to send a real enquiry.",

    reminderConsent:
      "Remind me by email or text message if I don't send the enquiry (no more than three times).",
    offersConsent: "Yes, {{studio}} may send me offers by email and text message.",
    submitting: "Sending...",
    submit: "Send enquiry",
    sending: "Sending your enquiry...",
    sendFailed: "We couldn't send that right now. Please try again shortly.",
    imageUploadFailedInfo:
      "Your inspiration image couldn't be saved. You can send the enquiry without it — the studio will get in touch and can ask for it later.",
    imageUploadFailedInfoMany:
      "Your inspiration images couldn't be saved. You can send the enquiry without them — the studio will get in touch and can ask for them later.",
    submitWithoutImage: "Send without the image",
    submitWithoutImages: "Send without the images",
    success:
      "Thanks! Your enquiry has been sent. We normally get back within 24 hours by email or phone — any day of the week.",

    errorStyle: "Please pick a tattoo style.",
    errorPlacement: "Please fill in the placement.",
    errorSize: "Please fill in the size.",
    errorDescriptionConsultation: "Briefly describe what you'd like to discuss.",
    errorDescriptionTattoo: "Describe the motif and what you're after.",
    errorName: "Please enter your name.",
    errorPhone: "Please enter your phone number so the studio can reach you.",
    errorEmail: "Please enter a valid email address."
  },
  paymentPage: {
    metaTitle: "Pay for your booking",
    metaDescription: "Pay the advance payment for a booked appointment.",
    loading: "Loading your payment…",
    greeting: "Hi {{name}}!",
    greetingFallback: "Hi!",
    intro: "{{studio}} has booked your appointment.",
    typeLabel: "Type",
    timeLabel: "Time",
    consultationFirst:
      "You'll start with a consultation (about {{minutes}} min). The tattoo session follows right after.",
    amountLabelBookingFee: "Booking fee",
    amountLabelDeposit: "Deposit",
    payUntil: "Pay by {{date}} to keep your time.",
    policyHeading: "Cancellation and rescheduling policy",
    acceptLabel: "I have read and accept the policy above.",
    continueButton: "Continue to payment, SEK {{amount}}",
    preparing: "Preparing the payment…",
    payHeading: "Pay SEK {{amount}}",
    paySecure: "Secure card payment via Stripe, straight to the studio.",
    payButton: "Pay SEK {{amount}}",
    paying: "Processing…",
    payFailed: "The payment didn't go through. Please try again.",
    payUnconfirmed: "The payment wasn't confirmed. Contact the studio if the amount has been charged.",
    startFailed: "Couldn't start the payment. Nothing has been charged. Please try again.",
    back: "Back",
    paidTitle: "Thank you, the payment is done",
    paidText: "{{studio}} has received your payment of SEK {{amount}}. You'll also get a confirmation by email.",
    alreadyPaidTitle: "Already paid",
    alreadyPaidText: "The advance payment for this appointment has already been paid. There's nothing more to do.",
    expiredTitle: "The link has expired",
    expiredText: "Contact the studio and they'll send you a new link.",
    cancelledTitle: "The booking is cancelled",
    cancelledText: "There's nothing to pay.",
    closedTitle: "Nothing to pay",
    closedText: "There's nothing left to pay via this link.",
    unavailableTitle: "Payment isn't available right now",
    unavailableText:
      "The studio can't accept card payments right now. Nothing has been charged. Please contact the studio.",
    notFoundTitle: "The link doesn't exist",
    notFoundText: "Check that you copied the whole link, or contact the studio."
  },

  reminderStop: {
    metaTitle: "Stop reminders",
    metaDescription: "Stop the reminders about the form you started.",
    title: "No more reminders?",
    text: "You asked for reminders about the form you started filling in. Turn them off here and we won't send any more.",
    stop: "Turn off reminders",
    stopping: "Turning off...",
    doneTitle: "Reminders turned off",
    doneText: "You won't get any more reminders about this form.",
    failed: "We couldn't turn off the reminders right now. Please try again shortly."
  },

  slotOffer: {
    metaTitle: "Your appointment",
    metaDescription: "Accept an appointment that has just become available.",
    loading: "Loading the appointment…",
    eyebrow: "An appointment has become available",
    greeting: "Hi {{name}}!",
    greetingFallback: "Hi!",
    intro: "You're on the waiting list, and this appointment has just become available.",
    introStudio: "You're on the waiting list at {{studio}}, and this appointment has just become available.",
    badgeOpen: "Available",
    badgeBooked: "Booked",
    detailDate: "Date",
    detailTime: "Time",
    detailDuration: "Duration",
    detailArtist: "Artist",
    termsTitle: "Terms",
    durationMinutes: "{{count}} minutes",
    durationHour: "1 hour",
    durationHours: "{{count}} hours",
    accept: "Yes please, I'll take it",
    accepting: "Booking…",
    firstComeNote: "First come, first served — the appointment is yours as soon as you accept.",
    consentNote: "By accepting, you agree to the studio's terms above.",
    unsubscribe: "I don't want any more appointment offers",
    unsubscribedTitle: "Unsubscribed",
    unsubscribedText:
      "You won't get any more texts about available appointments. Contact the studio if you change your mind.",
    bookedTitle: "The appointment is yours",
    bookedText: "The studio has received your booking. You'll get a confirmation shortly.",
    goneTitle: "This link is no longer valid",
    goneText: "The offer is no longer available.",
    loadFailed: "This link is no longer valid.",
    acceptFailed: "Sorry, the appointment couldn't be booked.",
    unsubscribeFailed: "We couldn't unsubscribe you.",
    goneSlotLabel: "Was",
    unavailable: {
      already_filled: {
        badge: "Taken",
        title: "Sorry, this appointment is taken",
        text: "Someone else accepted it before you. You're still on the waiting list and will get a text the next time an appointment becomes available."
      },
      offer_expired: {
        badge: "Expired",
        title: "The offer has expired",
        text: "You're still on the waiting list and will get a text the next time an appointment becomes available."
      },
      offer_revoked: {
        badge: "Unavailable",
        title: "This offer is no longer valid",
        text: "The appointment can't be booked through this link."
      },
      slot_closed: {
        badge: "Unavailable",
        title: "The appointment is no longer available",
        text: "The appointment can't be booked through this link."
      },
      slot_in_past: {
        badge: "Passed",
        title: "The appointment has already passed",
        text: ""
      },
      too_soon: {
        badge: "Starting soon",
        title: "The appointment starts too soon",
        text: "It can't be booked through the link this close to the start. Call the studio if you'd still like to take it."
      },
      generic: {
        badge: "Unavailable",
        title: "The appointment can't be booked",
        text: "Sorry, this appointment can no longer be booked."
      }
    },
    terms: {
      depositLabel: "Deposit",
      depositText:
        "SEK {{amount}}. The studio charges it once the appointment is confirmed — you pay nothing here.",
      bookingFeeLabel: "Booking fee",
      bookingFeeText:
        "SEK {{amount}}. The studio charges it once the appointment is confirmed — you pay nothing here. The fee is not deducted from the final price.",
      cancellationLabel: "Cancellation",
      cancellationText: "At least {{hours}} hours before the appointment.",
      cancellationDepositText:
        "At least {{hours}} hours before the appointment. If you cancel later, the studio may charge you the SEK {{amount}} deposit."
    }
  },

  errorBoundary: {
    title: "Something went wrong",
    text: "An unexpected error occurred. Reload the page to try again.",
    reload: "Reload"
  },

  apiErrors: {
    rateLimited: "Too many attempts from this connection. Please wait a moment and try again."
  }
};
