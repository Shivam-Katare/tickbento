import type { Currency, Workspace } from "../domain/types.js";

const PLAN_PRICE_CENTS = { free: 0, pro: 800, enterprise: 2400 } as const;

/** Default currency per billing country, for workspaces created before currency selection existed. */
const COUNTRY_CURRENCY: Record<string, Currency> = { DE: "EUR", FR: "EUR", NL: "EUR", GB: "GBP" };

export interface InvoiceLine {
  readonly description: string;
  readonly amount: string;
}

export function formatMoney(cents: number, currency: Currency, locale = "en-US"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}

/** The currency printed on the invoice PDF. */
export function invoiceCurrency(workspace: Workspace): Currency {
  return COUNTRY_CURRENCY[workspace.country] ?? "USD";
}

export function invoiceLines(workspace: Workspace, seats: number): InvoiceLine[] {
  const currency = invoiceCurrency(workspace);
  const perSeat = PLAN_PRICE_CENTS[workspace.plan];
  return [
    { description: `${workspace.plan} plan, ${seats} seats`, amount: formatMoney(perSeat * seats, currency) },
  ];
}
