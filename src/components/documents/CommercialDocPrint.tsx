"use client";

import {
  BRAND_BLUE,
  BRAND_BLUE_DARK,
  COMPANY,
  DOC_LABELS,
  QUOTATION_WARRANTY_TERMS,
  docTotals,
  formatKes,
  lineTotal,
  type CommercialDocument,
} from "@/lib/documents";

export default function CommercialDocPrint({ doc }: { doc: CommercialDocument }) {
  const t = docTotals(doc);
  const title = DOC_LABELS[doc.type];
  const hasBankDetails = Boolean(
    (doc.bankName || doc.bankAccountNumber) && doc.type !== "cash_sale"
  );
  const legacyWarrantyTerms =
    "• Supplier/manufacturer warranty: typically one year unless stated otherwise. Warranty documents are handed over with the equipment where applicable.";
  const notesText =
    doc.type === "quotation"
      ? doc.notes
          ?.split(`• ${QUOTATION_WARRANTY_TERMS}`)
          .join("")
          .split(QUOTATION_WARRANTY_TERMS)
          .join("")
          .split(legacyWarrantyTerms)
          .join("")
          .replace(/\n{2,}/g, "\n")
          .trim()
      : doc.notes;
  const hasTerms = Boolean(notesText);
  const hasBankAndTerms = hasBankDetails && hasTerms;

  return (
    <div
      id="getaxe-print-doc"
      className="bg-white text-slate-900"
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
    >
      <div
        className="h-1.5 w-full"
        style={{ background: `linear-gradient(90deg, ${BRAND_BLUE}, #6366f1, ${BRAND_BLUE_DARK})` }}
      />

      <div className="px-8 py-8 max-w-[210mm] mx-auto bg-white">
        <div className="grid min-h-28 grid-cols-2 items-stretch gap-6 border-b border-slate-200 pb-6">
          <div className="flex h-full min-h-28 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={COMPANY.logo} alt="GetAxe" className="h-12 w-12 object-contain" />
            <div className="flex h-full flex-1 flex-col justify-between py-1">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-tight">{COMPANY.legalName}</h1>
              <p className="text-xs text-slate-500 leading-snug">
                {COMPANY.phone} · {COMPANY.email}
              </p>
              <p className="text-xs text-slate-500 leading-snug">{COMPANY.web}</p>
              <p className="text-xs text-slate-500 leading-snug">
                {COMPANY.address}
              </p>
            </div>
          </div>
          <div className="flex h-full min-h-28 flex-col justify-between py-1 text-right">
            <p className="text-2xl font-bold uppercase tracking-wide" style={{ color: BRAND_BLUE }}>
              {title}
            </p>
            <p className="text-sm font-semibold text-slate-800 leading-snug">{doc.number}</p>
            <p className="text-xs text-slate-500 leading-snug">Date: {doc.date}</p>
            {doc.type === "quotation" && doc.validUntil && (
              <p className="text-xs text-slate-500 leading-snug">Valid until: {doc.validUntil}</p>
            )}
          </div>
        </div>

        {/* Parties — former layout */}
        <div className="mt-6 grid grid-cols-2 auto-rows-fr items-stretch gap-6">
          <div className="flex h-full min-h-32 flex-col rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: BRAND_BLUE }}
            >
              {doc.type === "cash_sale" ? "Customer" : "Quote to"}
            </p>
            <p className="mt-1 font-semibold text-slate-900">{doc.customer.name || "—"}</p>
            <div className="mt-2 flex flex-1 flex-col justify-between border-t border-slate-200 pt-2">
              <p className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">Phone:</span>{" "}
                {doc.customer.phone || "—"}
              </p>
              <p className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">Email:</span>{" "}
                {doc.customer.email || "—"}
              </p>
              <p className="whitespace-pre-wrap text-xs text-slate-600">
                <span className="font-medium text-slate-800">Address:</span>{" "}
                {doc.customer.address || "—"}
              </p>
              {doc.customer.pin && (
                <p className="text-xs text-slate-500">PIN: {doc.customer.pin}</p>
              )}
            </div>
          </div>
          <div className="flex h-full min-h-32 flex-col rounded-xl border border-slate-100 p-4 text-sm text-slate-600">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider mb-1"
              style={{ color: BRAND_BLUE }}
            >
              Quoted by
            </p>
            <p className="font-medium text-slate-800">{COMPANY.legalName}</p>
            <div className="mt-2 flex flex-1 flex-col justify-between border-t border-slate-100 pt-2">
              <p className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">Website:</span>{" "}
                {COMPANY.web}
              </p>
              <p className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">Currency:</span> KES (KSh)
              </p>
              {doc.type === "cash_sale" && (
                <p className="text-xs">
                  <span className="font-medium text-slate-800">Payment:</span>{" "}
                  {doc.paymentMethod || "Cash"}
                </p>
              )}
              {doc.paymentTerms && doc.type !== "cash_sale" && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Payment terms: </span>
                  {doc.paymentTerms}
                </p>
              )}
            </div>
          </div>
        </div>

        <table className="mt-6 w-full text-sm border-collapse">
          <thead>
            <tr style={{ backgroundColor: BRAND_BLUE, color: "#ffffff" }}>
              <th className="text-left font-medium px-3 py-2.5 rounded-tl-lg w-10">#</th>
              <th className="text-left font-medium px-3 py-2.5 w-16">Type</th>
              <th className="text-left font-medium px-3 py-2.5">Item / description</th>
              <th className="text-right font-medium px-3 py-2.5 w-16">Qty</th>
              <th className="text-right font-medium px-3 py-2.5 w-28">Unit price</th>
              <th className="text-right font-medium px-3 py-2.5 rounded-tr-lg w-28">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((line, i) => (
              <tr key={line.id} className={i % 2 ? "bg-slate-50" : "bg-white"}>
                <td className="px-3 py-3 text-slate-500 align-top">{i + 1}</td>
                <td className="px-3 py-3 align-top">
                  {line.isOption ? (
                    <span
                      className="inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                      style={{ backgroundColor: BRAND_BLUE }}
                    >
                      Opt {line.optionLabel || ""}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium uppercase text-slate-400">Item</span>
                  )}
                </td>
                <td className="px-3 py-3 text-slate-800 align-top">
                  <span className="font-medium">{line.description}</span>
                  {line.details?.trim() && (
                    <span className="block mt-1 text-xs text-slate-500 whitespace-pre-wrap leading-relaxed">
                      {line.details}
                    </span>
                  )}
                </td>
                <td className="px-3 py-3 text-right tabular-nums align-top">{line.qty}</td>
                <td className="px-3 py-3 text-right tabular-nums align-top">
                  {formatKes(line.unitPrice)}
                </td>
                <td className="px-3 py-3 text-right font-medium tabular-nums align-top">
                  {line.isOption ? (
                    <span className="text-slate-400 text-xs font-normal">Choice — not in total</span>
                  ) : (
                    formatKes(lineTotal(line))
                  )}
                </td>
              </tr>
            ))}
            {doc.lines.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                  No line items
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <div className="w-72 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatKes(t.sub)}</span>
            </div>
            {doc.includeVat && (
              <div className="flex justify-between text-slate-600">
                <span>VAT ({Math.round((doc.vatRate ?? 0.16) * 100)}%)</span>
                <span className="tabular-nums">{formatKes(t.vat)}</span>
              </div>
            )}
            {!doc.includeVat && doc.type === "quotation" && (
              <p className="text-[10px] text-slate-400">Exclusive of applicable VAT</p>
            )}
            <div
              className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"
              style={{ color: BRAND_BLUE_DARK }}
            >
              <span>Total</span>
              <span className="tabular-nums">{formatKes(t.total)}</span>
            </div>
            {doc.type === "cash_sale" && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Amount paid</span>
                  <span className="tabular-nums">{formatKes(t.paid)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Balance</span>
                  <span className="tabular-nums">{formatKes(t.balance)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {(hasBankDetails || hasTerms) && (
          <div
            className={`mt-8 grid auto-rows-fr items-stretch gap-4 ${
              hasBankAndTerms ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {hasBankDetails && (
              <div className="h-full rounded-xl border border-slate-200 p-4 text-xs text-slate-600">
                <p className="mb-1 font-semibold text-slate-800">Bank transfer</p>
                {doc.bankName && <p>Bank: {doc.bankName}</p>}
                {doc.bankAccountName && <p>Account name: {doc.bankAccountName}</p>}
                {doc.bankAccountNumber && <p>Account number: {doc.bankAccountNumber}</p>}
                <p className="mt-1 text-slate-500">
                  Use document number <span className="font-medium text-slate-700">{doc.number}</span> as
                  payment reference. Confirm account details before payment.
                </p>
              </div>
            )}

            {hasTerms && (
              <div className="h-full rounded-xl border border-slate-200 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Terms & notes
                </p>
                {notesText && (
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                    {notesText}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {doc.type === "quotation" && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Warranty & after-sales support
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {QUOTATION_WARRANTY_TERMS}
            </p>
          </div>
        )}

        {/* Customer acceptance — info from formal quote, same visual language */}
        {doc.type === "quotation" && (
          <div className="mt-8">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Customer acceptance
            </p>
            <p className="text-[11px] text-slate-600 mb-3">
              I/We accept the selected option (if any) and the terms stated in this quotation and
              authorize {COMPANY.legalName} to proceed.
            </p>
            <div className="grid grid-cols-3 gap-4 text-xs text-slate-500">
              <p className="border-t border-slate-300 pt-2">Name</p>
              <p className="border-t border-slate-300 pt-2">Designation</p>
              <p className="border-t border-slate-300 pt-2">Date</p>
              <p className="border-t border-slate-300 pt-2 mt-4">Signature</p>
              <p className="border-t border-slate-300 pt-2 mt-4">Official stamp</p>
              <p className="border-t border-slate-300 pt-2 mt-4">Selected option</p>
            </div>
          </div>
        )}

        {doc.type !== "quotation" && (
          <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-500">
            <div>
              <p className="border-t border-slate-300 pt-2 w-48">Customer signature</p>
            </div>
            <div className="text-right">
              <p className="border-t border-slate-300 pt-2 w-48 ml-auto">For {COMPANY.legalName}</p>
            </div>
          </div>
        )}

        <p className="document-print-footer mt-8 whitespace-nowrap text-center text-[9px] text-slate-400">
          {COMPANY.tagline} · Generated by {COMPANY.legalName} · {COMPANY.web}
        </p>
      </div>
    </div>
  );
}
