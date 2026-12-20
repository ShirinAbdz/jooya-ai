export const RIALS_PER_MILLION_TOMAN = 10_000_000;

type Salary = {
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_period: string | null;
};

export function formatSalary(salary: Salary, locale: string) {
  if (salary.salary_min === null && salary.salary_max === null) {
    return null;
  }

  const isFa = locale === "fa";
  const isRial = salary.salary_currency === "IRR";
  const formatter = new Intl.NumberFormat(isFa ? "fa-IR" : "en-US", {
    maximumFractionDigits: isRial ? 2 : 0,
  });
  const formatAmount = (value: number) =>
    formatter.format(isRial ? value / RIALS_PER_MILLION_TOMAN : value);
  const min =
    salary.salary_min !== null ? formatAmount(salary.salary_min) : null;
  const max =
    salary.salary_max !== null ? formatAmount(salary.salary_max) : null;
  const amount =
    min && max
      ? `${min} – ${max}`
      : min
        ? `${isFa ? "از" : "From"} ${min}`
        : `${isFa ? "تا" : "Up to"} ${max}`;
  const currency = isRial
    ? isFa
      ? "میلیون تومان"
      : "million toman"
    : salary.salary_currency ?? "USD";
  const periodLabels: Record<string, { fa: string; en: string }> = {
    hourly: { fa: "ساعتی", en: "hourly" },
    monthly: { fa: "ماهانه", en: "monthly" },
    yearly: { fa: "سالانه", en: "yearly" },
  };
  const period = salary.salary_period
    ? periodLabels[salary.salary_period]?.[isFa ? "fa" : "en"]
    : null;

  return `${amount} ${currency}${period ? ` / ${period}` : ""}`;
}
