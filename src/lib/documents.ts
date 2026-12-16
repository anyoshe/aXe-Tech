/** GetAxe commercial document helpers */

export type DocType = "quotation" | "invoice" | "cash_sale";

export type DocLine = {
  id: string;
  productId?: string;
  /** Optional section heading shown above a group of lines */
  section?: string;
  /** e.g. A, B, C for alternative options */
  option?: string;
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
  currency?: string;
  customer: DocParty;
  lines: DocLine[];
  notes?: string;
  paymentMethod?: string;
  amountPaid?: number;
  includeVat?: boolean;
  vatRate?: number;
  /** Payment schedule text e.g. 70% deposit / 30% on delivery */
  paymentTerms?: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  /** Extra intro under title */
  intro?: string;
};

export const COMPANY = {
  legalName: "GetAxe Technologies Ltd",
  name: "GetAxe Technologies",
  tagline: "ICT Solutions  |  Hardware  |  Software  |  Networking  |  Technical Support",
  phone: "+254 736 889 880",
  email: "hello@getaxekenya.com",
  web: "www.getaxekenya.com",
  address: "5054-80200 Crown Plaza, Malindi–Msa Highway",
  location: "Kenya",
  logo: "/samples/mini1.png",
};

export const DOC_LABELS: Record<DocType, string> = {
  quotation: "Quotation",
  invoice: "Tax Invoice",
  cash_sale: "Cash Sale",
};

export function formatKes(n: number): string {
  return `KSh ${Math.round(n).toLocaleString("en-KE")}`;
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
  const paid =
    doc.type === "cash_sale" ? (doc.amountPaid ?? total) : doc.amountPaid ?? 0;
  const balance = Math.max(0, total - paid);
  return { sub, vat, total, paid, balance };
}

export function nextDocNumber(type: DocType, seq = 1): string {
  const y = new Date().getFullYear();
  const prefix = type === "quotation" ? "GAT" : type === "invoice" ? "INV" : "CS";
  return `${prefix}${String(seq).padStart(3, "0")}`;
}

export const DEFAULT_TERMS: Record<DocType, string> = {
  quotation: `• This quotation covers supply of the items listed, together with any separately selected items expressly priced above.
• Alternative options (if shown) are mutually exclusive unless otherwise stated; select one configuration where required.
• Installation, deployment, user training and ongoing technical support are excluded unless separately quoted and accepted in writing.
• Supplier/manufacturer warranty applies as stated; warranty documents are handed over with the equipment where applicable.
• Delivery period and validity are as stated on this quotation. Prices are exclusive of VAT unless VAT is shown on this document.
• Payment terms apply as stated. Please use the quotation number as the payment reference.`,
  invoice: `• Payment is due as agreed. Goods remain the property of GetAxe Technologies Ltd until payment is received in full.
• Please use the invoice number as the payment reference.
• Warranty and returns are subject to the terms agreed at sale.`,
  cash_sale: `• Goods sold are not returnable except where defective and reported within 7 days with proof of purchase.
• Warranty terms apply as stated on the product or in the notes above.`,
};

export const DEFAULT_PAYMENT_TERMS =
  "70% of the total order upon order confirmation; balance of 30% upon delivery, as agreed.";

export const SERVICE_LINE_PRESETS = [
  { description: "Computer / laptop repair labour", unitPrice: 0 },
  { description: "On-site IT support (half day)", unitPrice: 0 },
  { description: "On-site IT support (full day)", unitPrice: 0 },
  { description: "Computer lab installation & configuration", unitPrice: 0 },
  { description: "Network installation & cabling", unitPrice: 0 },
  { description: "Transportation and delivery", unitPrice: 0 },
  { description: "Windows installation, drivers and basic setup – labour only", unitPrice: 0 },
  { description: "Genuine Windows licence", unitPrice: 0 },
  { description: "School ERP setup & training", unitPrice: 0 },
  { description: "Business system / POS setup", unitPrice: 0 },
  { description: "Website / digital service package", unitPrice: 0 },
  { description: "Preventive maintenance visit", unitPrice: 0 },
];
