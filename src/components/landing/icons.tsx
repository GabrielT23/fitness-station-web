import type { SVGProps } from "react";

/** Landing icons: 24px grid, 2px stroke, round caps. */
function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconCheck = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const IconArrowRight = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
export const IconChevronLeft = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M15 5l-7 7 7 7" /></Icon>;
export const IconChevronRight = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M9 5l7 7-7 7" /></Icon>;
export const IconChevronDown = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M6 9l6 6 6-6" /></Icon>;
export const IconMenu = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
export const IconClose = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const IconPause = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M9 6v12M15 6v12" /></Icon>;
export const IconPlay = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M8 5.5v13l10-6.5z" /></Icon>;
export const IconUser = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="12" cy="8" r="4" /><path d="M4.5 20c1.5-3.5 4.2-5 7.5-5s6 1.5 7.5 5" /></Icon>;
export const IconLogout = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10" /></Icon>;
export const IconShare = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></Icon>;
export const IconPlusSquare = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" /></Icon>;
export const IconSafari = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></Icon>;
export const IconWhatsapp = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-3.9-1z" /><path d="M9 9.5c.3 2.3 2.2 4.2 4.5 4.5l1-1.2 1.8.8c-.3 1.1-1.2 1.6-2.3 1.4-2.8-.5-4.9-2.6-5.4-5.4-.2-1.1.3-2 1.4-2.3l.8 1.8z" strokeWidth={1.4} /></Icon>;

export const IconSearch = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></Icon>;
export const IconPlus = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const IconEdit = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></Icon>;
export const IconTrash = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" /></Icon>;
export const IconUsers = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.3 3.4-5 6.5-5s5.5 1.7 6.5 5M16 4.5a3.5 3.5 0 010 7M18 15c1.9.6 3 2.3 3.5 5" /></Icon>;
export const IconUserMinus = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.3 3.4-5 6.5-5s5.5 1.7 6.5 5M16 11h6" /></Icon>;
export const IconClipboard = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><rect x="5" y="4" width="14" height="17" rx="2.5" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" /></Icon>;
export const IconDumbbell = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></Icon>;
export const IconHome = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 01-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 014 19z" /></Icon>;
export const IconChart = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Icon>;
export const IconPrinter = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M7 9V3h10v6M7 18H5a2 2 0 01-2-2v-5a2 2 0 012-2h14a2 2 0 012 2v5a2 2 0 01-2 2h-2" /><rect x="7" y="14" width="10" height="7" rx="1" /></Icon>;
export const IconMore = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="12" cy="5" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="12" cy="19" r="1.2" /></Icon>;
export const IconAlert = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></Icon>;
export const IconVideo = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="M16 10.5l5-3v9l-5-3" /></Icon>;
export const IconLink = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></Icon>;
export const IconCalendar = (p: SVGProps<SVGSVGElement>) => <Icon {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Icon>;

export function IconGooglePlay(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" focusable="false" {...props}>
      <path d="M4.3 2.6l10 9.4-10 9.4c-.4-.2-.6-.6-.6-1.1V3.7c0-.5.2-.9.6-1.1z" fill="#00C3FF" />
      <path d="M17.6 15.1L14.3 12l3.3-3.1 3.6 2c1 .6 1 1.6 0 2.2z" fill="#FFCE00" />
      <path d="M14.3 12l-10 9.4c.3.2.8.2 1.3-.1l12-6.2z" fill="#FF3A44" />
      <path d="M14.3 12L4.3 2.6c.3-.2.8-.2 1.3.1l12 6.2z" fill="#00E676" />
    </svg>
  );
}
