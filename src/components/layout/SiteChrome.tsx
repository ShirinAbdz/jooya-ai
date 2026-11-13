"use client";

import { usePathname } from "@/i18n/navigation";

type SiteChromeProps = {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
};

export function SiteChrome({
  children,
  header,
  footer,
}: SiteChromeProps) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <>
      {!isDashboard && header}
      {children}
      {!isDashboard && footer}
    </>
  );
}