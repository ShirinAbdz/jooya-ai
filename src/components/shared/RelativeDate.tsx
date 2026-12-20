"use client";

import { useEffect, useRef } from "react";
import { formatRelativeDate } from "@/lib/format-relative-date";

type Props = {
  value: string;
  locale: string;
  exactDate: string;
};

export function RelativeDate({ value, locale, exactDate }: Props) {
  const ref = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = formatRelativeDate(value, locale, new Date());
    }
  }, [locale, value]);

  return (
    <time ref={ref} dateTime={value} title={exactDate}>
      {exactDate}
    </time>
  );
}
