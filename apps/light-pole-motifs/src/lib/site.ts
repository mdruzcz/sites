import type { SiteConfig } from "./site-types";

/**
 * Everything that makes this site this brand lives here and in src/content.
 * The components and pages are shared with the sister site (municipal-holiday-decor),
 * so keep brand-specific words out of them and put them here instead.
 */
export const site: SiteConfig = {
  name: "Light Pole Motifs",
  logo: { block: "Light Pole", rest: "Motifs" },
  domain: "lightpolemotifs.ca",
  url: "https://lightpolemotifs.ca",
  tagline: "LED light pole motifs, documented for pole owners",
  homeTitle: "Light Pole Motifs & Lamp Post Displays | Ontario",
  metaDescription:
    "LED light pole motifs and lamp post displays for Ontario towns and BIAs, with wind data, a Canadian certification mark and a spec package for the pole owner.",
  description:
    "Light Pole Motifs supplies and installs LED pole-mounted motifs and lamp post displays for municipalities, BIAs and commercial streets in Southwestern Ontario. Every motif comes with a spec package: scaled drawing, weight, projected wind area, the manufacturer's wind data, bracket details, electrical rating and its Canadian certification mark.",
  phone: "519-914-4628",
  email: "sales@lightpolemotifs.ca",
  address: { street: "105 George Street", locality: "Thamesford", region: "ON", postalCode: "N0M 2M0", country: "CA" },
  geo: { lat: 43.0592, lng: -81.0019 },
  areaServed: ["London", "Kitchener", "Waterloo", "Cambridge", "Guelph", "Hamilton", "Windsor", "Woodstock", "St. Thomas", "Stratford", "Sarnia", "Chatham-Kent", "Southwestern Ontario"],
  responseTime: "one business day",
  knowsAbout: ["Light pole motifs", "Pole mounted motifs", "LED pole motifs", "Lamp post displays", "Lamp post decorations", "Streetscape decor", "Municipal holiday decor", "Street pole decorations", "Wind load data for pole attachments", "CSA and cUL certification", "Utility pole attachment approvals"],
  serviceType: "Light pole motif supply and installation",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
  theme: {
    page: "#F5F2EC",
    page2: "#FCFBF8",
    card: "#EDE5D8",
    ink: "#171714",
    muted: "#5C574D",
    line: "#D8D0C2",
    gold: "#B08A4A",
    goldInk: "#9C7437",
    link: "#725421",
    dark: "#171714",
    onDark: "#F8F6F2",
    goldOnDark: "#CDA968",
  },
  nav: [
    { label: "Motifs", href: "/motifs" },
    { label: "Lamp post displays", href: "/lamp-post-displays" },
    { label: "Safety", href: "/safety" },
    { label: "Guides", href: "/guides" },
    { label: "FAQ", href: "/faq" },
  ],
  cta: { label: "Request a spec package", href: "/contact" },
  footerHubs: ["/motifs", "/safety", "/guides", "/locations"],
  sister: {
    name: "Municipal Holiday Decor",
    url: "https://municipalholidaydecor.ca",
    text: "Want it handled end to end? Our turnkey municipal program covers permits, install, removal and storage.",
  },
  home: {
    hero: {
      eyebrow: "LED pole motifs for Ontario streets",
      title: "Light pole motifs",
      accent: "built to pass review.",
      lede: "Snowflakes, stars, wreaths and maple leaves for your downtown, each with the paperwork a pole owner and a risk manager ask for: wind data, a Canadian certification mark and bracket details for your poles.",
      primary: { label: "Request a spec package", href: "/contact" },
      secondary: { label: "Browse the motifs", href: "/motifs" },
      note: "Supply only, or supply and install across Southwestern Ontario.",
      photo: "main-street-corner",
      caption: "A main street corner lit for the season.",
    },
    band: {
      title: "Approved first.",
      accent: "Installed second.",
      text: "Nothing goes on a pole without the owner's written approval. We put the application package together for you.",
      link: { label: "How pole permission works", href: "/safety/utility-pole-permission" },
    },
    showcase: {
      eyebrow: "The catalogue",
      title: "Explore the motifs.",
      accent: "Eight design families.",
      hub: "/motifs",
      note: "Drawings show each design family. Your spec package shows the exact piece, size and rating.",
      link: { label: "View the full catalogue", href: "/motifs" },
    },
    strip: {
      label: "Plan ahead",
      text: "Pole owner approvals take time. Start your permit package before you order.",
      link: { label: "Start a package", href: "/contact" },
    },
    steps: {
      eyebrow: "Before you buy",
      title: "Six questions.",
      accent: "Six documented answers.",
      text: "The questions a pole owner, an insurer or a council member will ask about a pole motif, and the document that answers each one.",
      link: { label: "Read the safety guide", href: "/safety" },
      items: [
        { title: "Will it stay up in a storm?", body: "Every motif comes with the manufacturer's wind data: projected area, weight and rated wind speed. If the pole owner asks, we arrange a letter from a professional engineer.", href: "/safety/wind-load-ratings" },
        { title: "Is it approved for Canada?", body: "Every motif carries a CSA, cUL or cETL mark, shown on its spec sheet. A US-only UL listing is not enough here.", href: "/safety/csa-cul-certification" },
        { title: "Who said it can go on the pole?", body: "The pole owner does, in writing. We prepare the attachment application: pole list, photos, spec sheets, bracket details and wind data.", href: "/safety/utility-pole-permission" },
        { title: "How is it powered?", body: "Licensed electrical contractors connect to an approved receptacle, with GFCI protection and photocell or timer control. Streetlight circuits stay untouched without approval.", href: "/safety/electrical-connections" },
        { title: "What holds it on?", body: "Banding brackets sized for round, square or fluted poles, stainless hardware and a secondary safety tether, all detailed in the spec package.", href: "/safety/mounting-hardware" },
        { title: "Where does it go in January?", body: "Into dry indoor storage, labelled by pole number. Each motif is inspected, tested and repaired before it goes back up.", href: "/safety/installation-and-storage" },
      ],
    },
    callout: {
      title: "In every spec package, before you order.",
      items: [
        { value: "Drawing", label: "Scaled, with dimensions and weight" },
        { value: "Wind data", label: "Projected area and rated wind speed" },
        { value: "CSA · cUL", label: "Or cETL: the Canadian mark, on the sheet" },
        { value: "Bracket", label: "Detail for your exact pole type" },
      ],
      note: "Electrical rating and installation notes are included too. Send it straight to your pole owner, insurer or purchasing office.",
    },
    split: {
      eyebrow: "Streetscape decor",
      title: "Plan the street,",
      accent: "not just the pole.",
      paragraphs: [
        "A good holiday streetscape has rhythm. Motifs on alternating sides, a feature piece at each end of the block, tree wraps and lamp post displays that pick up the same colour of light.",
        "We lay the street out on paper first, pole by pole, so you can see the finished look, the budget and the power plan before a single bracket goes on.",
      ],
      links: [
        { label: "Plan streetscape decor", href: "/streetscape-decor" },
        { label: "Lamp post displays", href: "/lamp-post-displays" },
      ],
      photo: "downtown-street-people",
    },
    locations: {
      eyebrow: "Where we install",
      title: "Southwestern Ontario.",
      accent: "Supply across Canada.",
      text: "Our crews install from Windsor to Hamilton. Supply-only orders ship further afield, quoted case by case.",
      hub: "/locations",
    },
    faq: {
      eyebrow: "Frequently asked questions",
      title: "Good questions.",
      accent: "Straight answers.",
      text: "What buyers ask us most about light pole motifs, approvals and power.",
      count: 6,
    },
  },
  about: {
    title: "About Light Pole Motifs",
    metaDescription:
      "Light Pole Motifs supplies and installs LED pole motifs and lamp post displays from Thamesford, Ontario, with spec packages built for pole owners and risk managers.",
    eyebrow: "About us",
    h1: "Holiday lighting people",
    h1Accent: "who read the fine print.",
    intro: "We are a Southwestern Ontario holiday lighting company based in Thamesford. Light Pole Motifs is the part of our business that supplies and installs pole-mounted motifs for streets, downtowns and parks.",
    photo: "crew-downtown-tree",
    sections: [
      {
        heading: "Why we built this around paperwork",
        body: [
          "A pole motif is a simple thing until someone has to approve it. The pole owner wants to know the load. The risk manager wants the certification mark and an insurance certificate. Purchasing wants a clear scope. Council wants to see what it will look like.",
          "So every motif we supply comes with a spec package that answers those questions before they are asked: a scaled drawing, weight and wind data, the bracket for your pole type, the electrical rating and the Canadian certification mark.",
        ],
      },
      {
        heading: "Supply only, or supply and install",
        body: [
          "Some towns have their own crews and only need the motifs and the documents. Others want the whole job done. We do both. Our installation crews work across Southwestern Ontario, and supply-only orders can ship elsewhere in Ontario and Canada.",
          "If you want a contractor to own the whole season, from permits to storage, our turnkey municipal program is built for exactly that.",
        ],
      },
      {
        heading: "How we work",
        body: [
          "We carry commercial general liability insurance and can name your municipality as an additional insured. Electrical connections are made by licensed electrical contractors. Nothing goes on a pole without the pole owner's written approval.",
          "We reply to every enquiry within one business day, and you deal with the same person from first drawing to final removal.",
        ],
      },
    ],
  },
  contact: {
    title: "Request a Spec Package",
    metaDescription:
      "Request a light pole motif spec package or quote: designs, wind data, CSA or cUL marks and bracket details for your poles. Southwestern Ontario installs available.",
    eyebrow: "Spec packages and quotes",
    h1: "Tell us about your street.",
    h1Accent: "We'll send the paperwork.",
    intro: "Share a few details and we'll reply within one business day with design options, a spec package for your pole owner and a quote, supply only or installed.",
    interests: ["Light pole motifs", "Lamp post displays", "Streetscape plan for a whole street", "Spec package for an approval", "Installation, removal and storage", "Not sure yet"],
    orgTypes: ["Municipality", "BIA or downtown association", "Parks and recreation", "Commercial property", "Other"],
  },
  faqPage: {
    title: "Light Pole Motif FAQ",
    metaDescription:
      "Answers about light pole motifs: choosing designs, wind data, CSA and cUL marks, pole owner approvals, power, installation, lamp post displays and storage.",
    eyebrow: "Frequently asked questions",
    h1: "Good questions.",
    h1Accent: "Straight answers.",
    intro: "Everything buyers ask us about light pole motifs, from choosing a design to getting it approved, powered and stored.",
  },
  footer: {
    title: "Safe streets.",
    accent: "Bright seasons.",
    text: "Questions about a design, a spec sheet or a pole owner's requirements? Ask us. We reply within one business day.",
  },
};

export const phoneHref = site.phone ? `tel:+1${site.phone.replace(/\D/g, "")}` : null;
