import React from 'react';

interface SocialLinksProps {
  variant?: 'dark' | 'light';
}

interface SocialPlatform {
  name: string;
  href: string;
  ariaLabel: string;
  icon: React.ReactNode;
}

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    name: 'Facebook',
    href: 'https://web.facebook.com/profile.php?id=61584133364962',
    ariaLabel: 'Follow Lavishing Love Church on Facebook',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.25v2.35H7.4v3.2h2.78V22h3.32Z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/lavishinglove_church',
    ariaLabel: 'Follow Lavishing Love Church on Instagram',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Telegram',
    href: 'https://t.me/+M4MAGI3Y8v85MTM8',
    ariaLabel: 'Join Lavishing Love Church on Telegram',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <path d="M21.48 3.62a1.2 1.2 0 0 0-1.26-.18L2.88 10.22a1.15 1.15 0 0 0 .06 2.16l4.46 1.46 1.72 5.44a1.05 1.05 0 0 0 1.72.46l2.58-2.46 4.74 3.48a1.22 1.22 0 0 0 1.92-.72l2.6-15.16a1.2 1.2 0 0 0-.2-1.26ZM9.36 13.78l8.12-5.14-6.36 6.26-.28 3.06-1.48-4.18Z" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp',
    href: 'https://wa.me/2348120064277',
    ariaLabel: 'Message Lavishing Love Church on WhatsApp',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <path d="M12.04 2a9.92 9.92 0 0 0-8.6 14.88L2 22l5.28-1.38A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.24 8.24 0 0 1-4.2-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.24 8.24 0 1 1 7 3.87Zm4.52-6.17c-.25-.12-1.47-.73-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.98-.14.16-.29.19-.54.06a6.77 6.77 0 0 1-2-1.23 7.5 7.5 0 0 1-1.38-1.72c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31 2.79 2.79 0 0 0-.87 2.08 4.86 4.86 0 0 0 1.02 2.57 11.1 11.1 0 0 0 4.25 3.76 14.3 14.3 0 0 0 1.42.52 3.4 3.4 0 0 0 1.57.1 2.57 2.57 0 0 0 1.68-1.18 2.08 2.08 0 0 0 .14-1.18c-.06-.1-.23-.17-.48-.29Z" />
      </svg>
    ),
  },
];

export default function SocialLinks({ variant = 'dark' }: SocialLinksProps) {
  const linkClass =
    variant === 'dark'
      ? 'inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-md bg-white/[0.05] border border-white/12 text-xs font-medium text-[#E5D8D3] hover:bg-crimson hover:border-gold-light/60 hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light'
      : 'inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-md bg-alabaster border border-hairline text-xs font-medium text-ink hover:bg-crimson hover:border-crimson hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {SOCIAL_PLATFORMS.map((platform) => (
        <a
          key={platform.name}
          href={platform.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={platform.ariaLabel}
          className={linkClass}
        >
          {platform.icon}
          <span>{platform.name}</span>
        </a>
      ))}
    </div>
  );
}
