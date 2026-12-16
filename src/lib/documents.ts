/** GetAxe commercial document helpers */

export type DocType = "quotation" | "invoice" | "cash_sale";

export type DocLine = {
  id: string;
  productId?: string;
  description: string;
  qty: number;
  unitPrice: number;
  unit?: string;
};

export type DocParty = {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  pin?: string;
};

export type CommercialDocument = {
  type: DocType;
  number: string;
  date: string;
  validUntil?: string;
  customer: DocParty;
  lines: DocLine[];
  notes?: string;
  paymentMethod?: string;
  amountPaid?: number;
  includeVat?: boolean;
  vatRate?: number;
};

export const COMPANY = {
  name: "GetAxe Technologies",
  tagline: "ICT hardware · software · labs · support",
  phone: "+254 736 889 880",
  email: "info@getaxekenya.com",
  web: "www.getaxekenya.com",
  location: "Kenya",
  logo: "/samples/mini1.png",
};

export const DOC_LABELS: Record<DocType, string> = {
  quotation: "Quotation",
  invoice: "Tax Invoice",
  cash_sale: "Cash Sale",
};

export function formatKes(n: number): string {
  return `KES ${Math.round(n).toLocaleString("en-KE")}`;
}

export function lineTotal(line: DocLine): number {
  return (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
}

export function subtotal(lines: DocLine[]): number {
  return lines.reduce((s, l) => s + lineTotal(l), 0);
}

export function docTotals(doc: CommercialDocument) {
  const sub = subtotal(doc.lines);
  const rate = doc.includeVat ? (doc.vatRate ?? 0.16) : 0;
  const vat = Math.round(sub * rate);
  const total = sub + vat;
  const paid = doc.type === "cash_sale" ? (doc.amountPaid ?? total) : doc.amountPaid ?? 0;
  const balance = Math.max(0, total - paid);
  return { sub, vat, total, paid, balance };
}

export function nextDocNumber(type: DocType, seq = 1): string {
  const y = new Date().getFullYear();
  const prefix = type === "quotation" ? "QT" : type === "invoice" ? "INV" : "CS";
  return `${prefix}-${y}-${String(seq).padStart(4, "0")}`;
}

export const DEFAULT_TERMS: Record<DocType, string> = {
  quotation:
    "This quotation is indicative and valid for 14 days unless otherwise stated. Final pricing, configuration and availability are confirmed on order. Goods remain the property of GetAxe Technologies until payment is received in full.",
  invoice:
    "Payment is due as agreed. Goods remain the property of GetAxe Technologies until payment is received in full. Please use the invoice number as payment reference.",
  cash_sale:
    "Goods sold are not returnable except where defective and reported within 7 days with proof of purchase. Warranty terms apply as stated on the product or invoice notes.",
};

/** Service categories for manual lines (not only stock products) */
export const SERVICE_LINE_PRESETS = [
  { description: "Computer / laptop repair labour", unitPrice: 0 },
  { description: "On-site IT support (half day)", unitPrice: 0 },
  { description: "On-site IT support (full day)", unitPrice: 0 },
  { description: "Computer lab installation & configuration", unitPrice: 0 },
  { description: "Network installation & cabling", unitPrice: 0 },
  { description: "School ERP setup & training", unitPrice: 0 },
  { description: "Business system / POS setup", unitPrice: 0 },
  { description: "Website / digital service package", unitPrice: 0 },
  { description: "Preventive maintenance visit", unitPrice: 0 },
];
