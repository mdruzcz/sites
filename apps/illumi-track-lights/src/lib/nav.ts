// One list of links for the header rows, the mobile menu and the footer.

export interface NavLink {
  label: string;
  href: string;
}

/** Top strip, left side. */
export const UTILITY_LINKS: NavLink[] = [
  { label: "Trade Account", href: "/trade-account" },
  { label: "Install Guides", href: "/resources" },
  { label: "Shipping & Pickup", href: "/shipping-returns" },
  { label: "Warranty", href: "/warranty" },
  { label: "Contact", href: "/contact-us" }
];

/** Small-caps row: where a contractor starts. */
export const PRIMARY_LINKS: NavLink[] = [
  { label: "Trade Pricing", href: "/trade-account" },
  { label: "Kits by Run Length", href: "/diy-kits" },
  { label: "Components", href: "/shop" },
  { label: "System Overview", href: "/how-it-works" },
  { label: "Installer Program", href: "/professional-installer" },
  { label: "Job Photos", href: "/gallery" }
];

/** Grey strip: straight to a shelf. */
export const SHELF_LINKS: NavLink[] = [
  { label: "50 ft Kit", href: "/product/led-housing-package-50" },
  { label: "75 ft", href: "/product/led-housing-package-75" },
  { label: "100 ft", href: "/product/led-housing-package-100" },
  { label: "150 ft", href: "/product/led-housing-package-150" },
  { label: "200 ft", href: "/product/led-housing-package-200" },
  { label: "250 ft", href: "/product/led-housing-package-250" },
  { label: "Pucks", href: "/product-category/lights" },
  { label: "Track & Fasteners", href: "/product-category/hardware" },
  { label: "Controllers", href: "/product-category/controllers" },
  { label: "Power", href: "/product-category/power-supplies" },
  { label: "Jumpers & Tees", href: "/product-category/connectors" }
];

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Trade Desk",
    links: [
      { label: "Apply for a trade account", href: "/trade-account" },
      { label: "Installer program", href: "/professional-installer" },
      { label: "Contact the desk", href: "/contact-us" },
      { label: "Track an order", href: "/track-order" },
      { label: "Shipping & pickup", href: "/shipping-returns" },
      { label: "Warranty & returns", href: "/warranty" }
    ]
  },
  {
    title: "Stock",
    links: [
      { label: "Kits by run length", href: "/diy-kits" },
      { label: "RGBW pucks", href: "/product-category/lights" },
      { label: "Track & fasteners", href: "/product-category/hardware" },
      { label: "Controllers", href: "/product-category/controllers" },
      { label: "Power supplies", href: "/product-category/power-supplies" },
      { label: "Jumpers & tees", href: "/product-category/connectors" },
      { label: "Every component", href: "/shop" }
    ]
  },
  {
    title: "Technical",
    links: [
      { label: "System overview", href: "/how-it-works" },
      { label: "Install guides", href: "/resources" },
      { label: "Power injection", href: "/resources/what-is-power-injection" },
      { label: "Wiring layouts", href: "/resources/wiring-layouts-single-run-t-branch-and-multi-zone" },
      { label: "Questions & answers", href: "/faq" }
    ]
  },
  {
    title: "Company",
    links: [
      { label: "About Illumi", href: "/about" },
      { label: "Job photos", href: "/gallery" },
      { label: "Brands compared", href: "/brands" },
      { label: "Installation in SW Ontario", href: "/installation" },
      { label: "Find an installer", href: "/installers" }
    ]
  }
];
