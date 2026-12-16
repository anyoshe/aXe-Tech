/** GetAxe commercial document helpers */

export type DocType = "quotation" | "invoice" | "cash_sale";

export type DocLine = {
  id: string;
  productId?: string;
  /** Short title / product name */
  description: string;
  /** Extra specs or notes under the title */
  details?: string;
  qty: number;
  unitPrice: number;
  unit?: string;
  /**
   * When true (typically on quotations), this line is an alternative option.
   * It is shown for the customer to choose and does NOT add into document totals.
   * Invoices / cash sales should use isOption: false so lines total.
   */
  isOption?: boolean;
  /** Label e.g. A, B, C */
  optionLabel?: string;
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
  paymentTerms?: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
};

/** Primary blue from GetAxe logo (indigo) */
export const BRAND_BLUE = "#5046E5";
export const BRAND_BLUE_DARK = "#3B35B8";

export const COMPANY = {
  legalName: "GetAxe Technologies Ltd",
  name: "GetAxe Technologies",
  tagline: "ICT Solutions · Hardware · Software · Networking · Support",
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
  return `KES ${Math.round(n).toLocaleString("en-KE")}`;
}

export function lineTotal(line: DocLine): number {
  return (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
}

/** Only non-option lines count toward totals (options are choices, not a sum). */
export function billableLines(lines: DocLine[]): DocLine[] {
  return lines.filter((l) => !l.isOption);
}

export function subtotal(lines: DocLine[]): number {
  return billableLines(lines).reduce((s, l) => s + lineTotal(l), 0);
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

/** Self-generated document number, unique per browser session sequence */
export function generateDocNumber(type: DocType): string {
  const prefix = type === "quotation" ? "QT" : type === "invoice" ? "INV" : "CS";
  const y = new Date().getFullYear();
  const key = `getaxe_doc_seq_${prefix}_${y}`;
  let seq = 1;
  if (typeof window !== "undefined") {
    const prev = Number(window.localStorage.getItem(key) || "0");
    seq = prev + 1;
    window.localStorage.setItem(key, String(seq));
  } else {
    seq = Math.floor(Math.random() * 900) + 100;
  }
  return `${prefix}-${y}-${String(seq).padStart(4, "0")}`;
}

export const QUOTATION_WARRANTY_TERMS =
  "Supplied products carry a one-year warranty unless another term is stated. After-sales technical backup and maintenance support for supplied products and services are provided as agreed in the quotation; service support and warranty coverage follow the agreed scope and applicable manufacturer warranty conditions.";

export const DEFAULT_TERMS: Record<DocType, string> = {
  quotation: `• This quotation covers supply of the listed items, together with any separately selected items expressly priced above.
• Alternative options (if shown) are mutually exclusive. The customer is to select one option; quantities and totals must be revised if a different quantity is required.
• Installation, deployment, user training and on-site maintenance are included only when separately quoted and accepted in writing.
• Operating systems listed as Ubuntu or DOS do not include Windows. Installation labour and a genuine Windows licence are itemised separately when required.
• ${QUOTATION_WARRANTY_TERMS}
• Delivery period: within 14 working days from order confirmation unless otherwise agreed. Quotation validity as stated on this document. Prices are exclusive of applicable VAT unless VAT is shown.
• Payment terms as stated. Please use the quotation number as the payment reference.`,
  invoice:
    "Payment is due as agreed. Goods remain the property of GetAxe Technologies Ltd until payment is received in full. Please use the invoice number as payment reference. Warranty and returns are subject to the terms agreed at sale.",
  cash_sale:
    "Goods sold are not returnable except where defective and reported within 7 days with proof of purchase. Warranty terms apply as stated on the product or in the notes above.",
};

export const DEFAULT_PAYMENT_TERMS =
  "70% upon order confirmation; 30% upon delivery, unless otherwise agreed.";

export const SERVICE_LINE_PRESETS = [
  "Computer / laptop repair labour",
  "On-site IT support (half day)",
  "On-site IT support (full day)",
  "Computer lab installation & configuration",
  "Network installation & cabling",
  "Transportation and delivery",
  "Windows installation, drivers and basic setup – labour only",
  "Genuine Windows licence",
  "School ERP setup & training",
  "Business system / POS setup",
  "Website / digital service package",
  "Preventive maintenance visit",
];
