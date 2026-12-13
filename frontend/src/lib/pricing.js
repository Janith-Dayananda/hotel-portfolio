export function formatPlanPrice(amount, currency = "lkr") {
  if (amount == null) return null;
  const code = currency === "usd" ? "USD" : "LKR";
  return `${code} ${Number(amount).toLocaleString("en-US")}`;
}

/** Uses only explicitly saved monthly/annual prices; it never derives an unapproved discount. */
export function getPlanPrice(plan, period = "monthly", currency = "lkr") {
  const suffix = currency === "usd" ? "Usd" : "Lkr";
  const monthly = plan[currency];
  const annual = plan[`annual${suffix}`];
  const hasAnyPrice = [plan.lkr, plan.usd, plan.annualLkr, plan.annualUsd].some((value) => value != null);
  if (!hasAnyPrice) return { primary: "Custom pricing", secondary: "Discuss requirements with the product team", effectiveMonthly: null, annualTotal: null };
  if (period === "annual") {
    if (annual == null) return { primary: "Annual pricing on request", secondary: "Contact the product team for annual pricing", effectiveMonthly: null, annualTotal: null };
    return {
      primary: formatPlanPrice(annual / 12, currency),
      secondary: `${formatPlanPrice(annual, currency)} billed annually`,
      effectiveMonthly: annual / 12,
      annualTotal: annual,
    };
  }
  if (monthly == null) return { primary: "Pricing on request", secondary: "Contact the product team for pricing", effectiveMonthly: null, annualTotal: null };
  return { primary: formatPlanPrice(monthly, currency), secondary: "Billed monthly", effectiveMonthly: monthly, annualTotal: null };
}
