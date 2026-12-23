"use client";

import { Link } from "@/i18n/navigation";
import { BOOKING_URL } from "@/lib/contact";
import { trackEvent } from "@/lib/events";

/**
 * "Book a call": opens the calendar when NEXT_PUBLIC_BOOKING_URL is set,
 * otherwise the contact form. `place` says where on the site it was clicked.
 */
export default function CallLink({
  className,
  place,
  children,
  onClick,
}: {
  className?: string;
  place: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const handle = () => {
    trackEvent("call_clicked", { place });
    onClick?.();
  };
  if (BOOKING_URL) {
    return (
      <a href={BOOKING_URL} className={className} target="_blank" rel="noopener" onClick={handle}>
        {children}
      </a>
    );
  }
  return (
    <Link href="/contact" className={className} onClick={handle}>
      {children}
    </Link>
  );
}
