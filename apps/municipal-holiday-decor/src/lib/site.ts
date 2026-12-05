import type { SiteConfig } from "./site-types";

/**
 * Everything that makes this site this brand lives here and in src/content.
 * The components and pages are shared with the sister site (light-pole-motifs),
 * so keep brand-specific words out of them and put them here instead.
 */
export const site: SiteConfig = {
  name: "Municipal Holiday Decor",
  logo: { block: "Municipal", rest: "Holiday Decor" },
  domain: "municipalholidaydecor.ca",
  url: "https://municipalholidaydecor.ca",
  tagline: "Turnkey holiday decor programs for Ontario towns",
  homeTitle: "Municipal Holiday Decor & Light Pole Motifs",
  metaDescription:
    "Turnkey municipal holiday decor for Ontario towns, BIAs and parks: light pole motifs and lamp post displays with permits, wind data, installation and storage.",
  description:
    "Municipal Holiday Decor runs turnkey holiday decor programs for municipalities, BIAs and parks departments in Southwestern Ontario: pole surveys and design, pole owner approvals, wind-load and certification documents, licensed electrical hookups, installation, in-season service, removal and indoor off-season storage, with one accountable contractor.",
  phone: "519-914-4628",
  email: "sales@municipalholidaydecor.ca",
  address: { street: "105 George Street", locality: "Thamesford", region: "ON", postalCode: "N0M 2M0", country: "CA" },
  geo: { lat: 43.0592, lng: -81.0019 },
  areaServed: ["Woodstock", "Ingersoll", "Tillsonburg", "St. Thomas", "Stratford", "Strathroy", "Sarnia", "Chatham-Kent", "London", "Oxford County", "Elgin County", "Middlesex County", "Perth County", "Lambton County", "Southwestern Ontario"],
  responseTime: "one business day",
  knowsAbout: ["Municipal holiday decor", "Municipal Christmas decorations", "Holiday street decorations", "Light pole motifs", "Lamp post displays", "Streetscape decor", "Utility pole attachment permits", "Wind load documentation", "Holiday decor installation and storage", "BIA holiday decorating"],
  serviceType: "Turnkey municipal holiday decor program",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
  theme: {
    page: "#F4F1EA",
    page2: "#FBFAF6",
    card: "#E9E2D3",
    ink: "#161A17",
    muted: "#57584F",
    line: "#D6CFBF",
    gold: "#B08A4A",
    goldInk: "#957038",
    link: "#6E5120",
    dark: "#15221B",
    onDark: "#F6F4EE",
    goldOnDark: "#D1AE6E",
  },
  nav: [
    { label: "Program", href: "/turnkey-program" },
    { label: "Services", href: "/services" },
    { label: "Displays", href: "/holiday-displays" },
    { label: "Who we serve", href: "/who-we-serve" },
    { label: "Guides", href: "/guides" },
    { label: "FAQ", href: "/faq" },
  ],
  cta: { label: "Request a proposal", href: "/contact" },
  footerHubs: ["/services", "/who-we-serve", "/guides", "/locations"],
  sister: {
    name: "Light Pole Motifs",
    url: "https://lightpolemotifs.ca",
    text: "Looking for drawings and spec sheets for individual motifs? Browse the catalogue at",
  },
  home: {
    hero: {
      eyebrow: "Turnkey holiday decor for Ontario towns",
      title: "Municipal holiday decor,",
      accent: "start to finish.",
      lede: "Light pole motifs, lamp post displays and streetscape lighting for your downtown and parks. Permits, wind data, licensed electrical, installation, removal and storage, all with one accountable contractor.",
      primary: { label: "Request a proposal", href: "/contact" },
      secondary: { label: "See how the program works", href: "/turnkey-program" },
      note: "For municipalities, BIAs and parks departments across Southwestern Ontario.",
      photo: "downtown-boulevard-blue",
      caption: "Downtown boulevard lighting on a winter night.",
    },
    band: {
      title: "One contract.",
      accent: "One contact all season.",
      text: "From the pole survey in summer to storage in January, you deal with one accountable team.",
      link: { label: "The turnkey program", href: "/turnkey-program" },
    },
    showcase: {
      eyebrow: "Services",
      title: "Every risk,",
      accent: "taken off your desk.",
      hub: "/services",
      note: "Each service is available on its own or as part of the full program.",
      link: { label: "All services", href: "/services" },
    },
    strip: {
      label: "Budget season",
      text: "Holiday decor is easiest to approve at budget time. Ask for a council-ready proposal.",
      link: { label: "Request a proposal", href: "/contact" },
    },
    steps: {
      eyebrow: "The program",
      title: "Eight steps.",
      accent: "One accountable contractor.",
      text: "What happens between the first site walk and the day your motifs go back into storage, and who is responsible at each step.",
      link: { label: "Read the full program", href: "/turnkey-program" },
      items: [
        { title: "Survey", body: "We walk your streets and parks, photograph every pole and record its owner, type and power source.", href: "/services/pole-survey-and-design" },
        { title: "Design", body: "A pole-by-pole plan with drawings, so council can see the finished street before it votes.", href: "/services/pole-survey-and-design" },
        { title: "Approvals", body: "We prepare the attachment application for each pole owner and install nothing until written approval is in hand.", href: "/services/utility-pole-permits" },
        { title: "Documents", body: "Spec sheets, Canadian certification marks, windage data and, when a pole owner asks, a P.Eng. letter.", href: "/services/wind-load-engineering" },
        { title: "Power", body: "Licensed electrical contractors connect to approved receptacles with GFCI protection and photocell or timer control.", href: "/services/electrical-hookups" },
        { title: "Installation", body: "Crews work under proper traffic control, test every piece and hand you a pole map.", href: "/services/installation-and-removal" },
        { title: "In-season service", body: "One number to call all season for outages, storm damage and anything that looks wrong.", href: "/services/installation-and-removal" },
        { title: "Removal and storage", body: "We take it down, inspect it, repair it and store it indoors, labelled by pole number for next year.", href: "/services/storage-and-maintenance" },
      ],
    },
    callout: {
      title: "What lands on the clerk's desk.",
      items: [
        { value: "Proposal", label: "Drawings and a pole-by-pole plan" },
        { value: "Approvals", label: "Written consent from each pole owner" },
        { value: "Certificates", label: "Insurance and Canadian certification marks" },
        { value: "Pole map", label: "Every motif, its pole and its circuit" },
      ],
      note: "One package you can attach to a council report or a purchasing file.",
    },
    split: {
      eyebrow: "What goes up",
      title: "Motifs, lamp posts,",
      accent: "parks and gateways.",
      paragraphs: [
        "Most towns start with light pole motifs on the main street, then add lamp post displays, wrapped trees and a gateway feature as the budget allows.",
        "We plan the whole picture on day one, so each year's additions match what is already up and the program grows without starting over.",
      ],
      links: [
        { label: "Holiday displays", href: "/holiday-displays" },
        { label: "Who we serve", href: "/who-we-serve" },
      ],
      photo: "park-entrance-arch",
    },
    showcase2: {
      eyebrow: "Who we serve",
      title: "Built for public buyers.",
      accent: "And the people they answer to.",
      text: "Public works, parks and recreation, BIAs and downtown associations each carry different risks. The program is set up around them.",
      hub: "/who-we-serve",
      link: { label: "Who we serve", href: "/who-we-serve" },
    },
    locations: {
      eyebrow: "Where we work",
      title: "Southwestern Ontario.",
      accent: "Town by town.",
      text: "Our crews work across Oxford, Elgin, Middlesex, Perth, Lambton and Chatham-Kent, and further afield on request.",
      hub: "/locations",
    },
    faq: {
      eyebrow: "Frequently asked questions",
      title: "Good questions.",
      accent: "Straight answers.",
      text: "What councils, clerks and BIAs ask us most.",
      count: 6,
    },
  },
  about: {
    title: "About Municipal Holiday Decor",
    metaDescription:
      "Municipal Holiday Decor plans, installs, maintains and stores holiday decor for Ontario towns, BIAs and parks, from Thamesford, with one accountable contractor.",
    eyebrow: "About us",
    h1: "One contractor,",
    h1Accent: "accountable all season.",
    intro: "Municipal Holiday Decor is the turnkey program arm of a Southwestern Ontario holiday lighting company based in Thamesford. We plan, approve, install, maintain, remove and store holiday decor for towns, BIAs and parks.",
    photo: "boom-lift-install",
    sections: [
      {
        heading: "Why turnkey",
        body: [
          "A holiday program touches more people than it looks. The pole owner, the road authority, an electrician, a lift crew, a storage space and the person who answers the phone when a motif goes dark on a Saturday night.",
          "When those are separate contracts, the gaps between them become your risk. We put them under one contract with one contact, so there is always one answer to who is responsible.",
        ],
      },
      {
        heading: "How we work",
        body: [
          "Nothing goes on a pole without the owner's written approval. Electrical connections are made by licensed electrical contractors. We carry commercial general liability insurance and can name your municipality as an additional insured.",
          "You receive the paper trail at every step: the proposal, the approvals, the certification marks and wind data, and a pole map when the work is done.",
        ],
      },
      {
        heading: "Where we work",
        body: [
          "Our crews work across Southwestern Ontario, from Oxford and Elgin to Perth, Middlesex, Lambton and Chatham-Kent. We reply to every enquiry within one business day.",
          "Need individual motifs with drawings and spec sheets rather than a full program? Our sister catalogue, Light Pole Motifs, supplies them.",
        ],
      },
    ],
  },
  contact: {
    title: "Request a Proposal",
    metaDescription:
      "Request a municipal holiday decor proposal: pole survey, design, permits, wind data, electrical, installation, removal and storage for your town, BIA or parks.",
    eyebrow: "Proposals and quotes",
    h1: "Tell us about your town.",
    h1Accent: "We'll map out the season.",
    intro: "Share a few details and we'll reply within one business day to arrange a site walk, or with a budget range you can take to council.",
    interests: ["Full turnkey program", "Light pole motifs", "Lamp post displays", "Park or gateway display", "Permits and documents only", "Installation, removal and storage only", "Not sure yet"],
    orgTypes: ["Municipality", "BIA or downtown association", "Parks and recreation", "Other public body", "Other"],
  },
  faqPage: {
    title: "Municipal Holiday Decor FAQ",
    metaDescription:
      "Answers about municipal holiday decor programs: approvals, wind data, certification, electrical, budgets, procurement, installation, removal and storage.",
    eyebrow: "Frequently asked questions",
    h1: "Good questions.",
    h1Accent: "Straight answers.",
    intro: "What councils, clerks, public works and BIAs ask us about running a holiday decor program.",
  },
  footer: {
    title: "Bright streets.",
    accent: "Clear paperwork.",
    text: "Planning next season or rescuing this one? Ask us. We reply within one business day.",
  },
};

export const phoneHref = site.phone ? `tel:+1${site.phone.replace(/\D/g, "")}` : null;
