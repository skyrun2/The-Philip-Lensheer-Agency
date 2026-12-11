import {
  AGENCY_EMAIL,
  AGENCY_PHONE_DISPLAY,
  AGENCY_PHONE_HREF,
  AGENCY_REGISTERED_ENTITY,
  AGENCY_STUDIO_ADDRESS,
  AGENCY_WHATSAPP_DISPLAY,
  AGENCY_WHATSAPP_URL,
} from "@/constants/app-constants";

interface ContactDirectoryRow {
  id: string;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  icon: "mail" | "phone" | "whatsapp" | "registered" | "studio";
}

const CONTACT_DIRECTORY_ROWS: ContactDirectoryRow[] = [
  {
    id: "email",
    label: "EMAIL",
    value: AGENCY_EMAIL,
    href: `mailto:${AGENCY_EMAIL}`,
    icon: "mail",
  },
  {
    id: "phone",
    label: "PHONE",
    value: AGENCY_PHONE_DISPLAY,
    href: AGENCY_PHONE_HREF,
    icon: "phone",
  },
  {
    id: "whatsapp",
    label: "WHATSAPP",
    value: AGENCY_WHATSAPP_DISPLAY,
    href: AGENCY_WHATSAPP_URL,
    external: true,
    icon: "whatsapp",
  },
  {
    id: "registered",
    label: "REGISTERED",
    value: AGENCY_REGISTERED_ENTITY,
    icon: "registered",
  },
  {
    id: "studio",
    label: "STUDIO",
    value: AGENCY_STUDIO_ADDRESS,
    icon: "studio",
  },
];

function DirectoryIcon({ kind }: { kind: ContactDirectoryRow["icon"] }) {
  switch (kind) {
    case "mail":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4 text-ink"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "phone":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4 text-ink"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4 text-ink"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "registered":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4 text-ink"
        >
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h6M10 21v-3h4v3" />
        </svg>
      );
    case "studio":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-4 w-4 text-ink"
        >
          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
  }
}

export function ContactChannels() {
  return (
    <div aria-label="Direct contact channels">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
        Direct Channels & Offices
      </p>
      <h2 className="mt-4 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
        Reach the studio directly.
      </h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary">
        Prefer direct correspondence or visiting in person? Use any of our
        verified desks below.
      </p>

      <div className="mt-10 divide-y divide-border border-y border-border">
        {CONTACT_DIRECTORY_ROWS.map((row) => (
          <div
            key={row.id}
            className="group flex items-start gap-4 py-5 transition-colors"
          >
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface transition-colors group-hover:border-border-strong group-hover:bg-surface-elevated">
              <DirectoryIcon kind={row.icon} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                {row.label}
              </p>
              {row.href ? (
                <a
                  href={row.href}
                  target={row.external ? "_blank" : undefined}
                  rel={row.external ? "noopener noreferrer" : undefined}
                  className="mt-1 inline-flex items-center gap-1.5 text-base font-medium text-ink transition-opacity hover:opacity-65 sm:text-lg"
                >
                  <span className="break-words">{row.value}</span>
                  {row.external && (
                    <span aria-hidden="true" className="text-xs text-ink-muted">
                      ↗
                    </span>
                  )}
                </a>
              ) : (
                <p className="mt-1 text-base font-medium text-ink sm:text-lg">
                  {row.value}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}