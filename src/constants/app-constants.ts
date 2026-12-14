export const AGENCY_NAME = "The Philip Lensheer Agency";
export const AGENCY_SHORT_NAME = "TPLA";
export const AGENCY_EMAIL = "hello@thephilip.agency";
export const AGENCY_PHONE_DISPLAY = "+1 (555) 010-9988";
export const AGENCY_PHONE_HREF = "tel:+15550109988";
export const AGENCY_WHATSAPP_DISPLAY = "+234 916 059 1000";
export const AGENCY_WHATSAPP_URL =
  "https://wa.me/2349160591000?text=Hello%20The%20Philip%20Lensheer%20Agency%2C%20I%E2%80%99d%20like%20to%20discuss%20a%20project.";
export const AGENCY_REGISTERED_ENTITY =
  "The Philip Lensheer Agency LLC, Wyoming, United States";
export const AGENCY_STUDIO_ADDRESS =
  "Mulliner Towers, 39 Alfred Rewane Road, Ikoyi, Lagos";
export const AGENCY_OFFICE_HOURS = [
  { days: "Monday - Friday", hours: "09:00 - 17:00" },
  { days: "Saturday - Sunday", hours: "Closed" },
] as const;
export const CMS_API_BASE_URL = process.env.NEXT_PUBLIC_CMS_API_URL ?? "";

export interface NavigationItem {
  label: string;
  href: string;
  children?: NavigationItem[];
}

export const SERVICE_SUB_BRANCH_ITEMS: NavigationItem[] = [
  { label: "Build", href: "/services/build" },
  { label: "Brand", href: "/services/brand" },
  { label: "Automate", href: "/services/automate" },
];

export const PRIMARY_NAVIGATION_ITEMS: NavigationItem[] = [
  {
    label: "Services",
    href: "/services",
    children: SERVICE_SUB_BRANCH_ITEMS,
  },
  { label: "Our Work", href: "/our-work" },
  { label: "Digital Blog", href: "/digital-blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const SOCIAL_LINKS: NavigationItem[] = [
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "GitHub", href: "https://github.com" },
  { label: "X.com", href: "https://x.com" },
];

export const LEGAL_LINKS: NavigationItem[] = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];