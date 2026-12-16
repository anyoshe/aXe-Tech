"use client";

import {
  BRAND_BLUE,
  BRAND_BLUE_DARK,
  COMPANY,
  DOC_LABELS,
  docTotals,
  formatKes,
  lineTotal,
  type CommercialDocument,
} from "@/lib/documents";

export default function CommercialDocPrint({ doc }: { doc: CommercialDocument }) {
  const t = docTotals(doc);
  const title = DOC_LABELS[doc.type];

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
        {/* Header — former clean design */}
        <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={COMPANY.logo} alt="GetAxe" className="h-12 w-12 object-contain" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">{COMPANY.legalName}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{COMPANY.tagline}</p>
              <p className="text-xs text-slate-500 mt-2">
                {COMPANY.phone} · {COMPANY.email}
              </p>
              <p className="text-xs text-slate-500">
                {COMPANY.web} · {COMPANY.address}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold uppercase tracking-wide" style={{ color: BRAND_BLUE }}>
              {title}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-800">{doc.number}</p>
            <p className="text-xs text-slate-500 mt-1">Date: {doc.date}</p>
            {doc.type === "quotation" && doc.validUntil && (
              <p className="text-xs text-slate-500">Valid until: {doc.validUntil}</p>
            )}
          </div>
        </div>

        {/* Parties */}
        <div className="mt-6 grid grid-cols-2 gap-6">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: BRAND_BLUE }}
            >
              {doc.type === "cash_sale" ? "Customer" : "Bill to"}
            </p>
            <p className="mt-1 font-semibold text-slate-900">{doc.customer.name || "—"}</p>
            {doc.customer.phone && <p className="text-sm text-slate-600">{doc.customer.phone}</p>}
            {doc.customer.email && <p className="text-sm text-slate-600">{doc.customer.email}</p>}
            {doc.customer.address && (
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{doc.customer.address}</p>
            )}
            {doc.customer.pin && (
              <p className="text-xs text-slate-500 mt-1">PIN: {doc.customer.pin}</p>
            )}
          </div>
          <div className="rounded-xl border border-slate-100 p-4 text-sm text-slate-600">
            {doc.type === "cash_sale" && (
              <p>
                <span className="font-medium text-slate-800">Payment:</span>{" "}
                {doc.paymentMethod || "Cash"}
              </p>
            )}
            {doc.type === "invoice" && (
              <p className="text-xs text-slate-500">
                Please quote the invoice number on payment. Bank / M-Pesa details as advised by
                GetAxe.
              </p>
            )}
            {doc.type === "quotation" && (
              <p className="text-xs text-slate-500">
                Prices are indicative where marked. Confirm stock and final configuration before
                purchase.
              </p>
            )}
            {doc.paymentTerms && doc.type !== "cash_sale" && (
              <p className="text-xs text-slate-600 mt-2">
                <span className="font-semibold text-slate-800">Payment terms: </span>
                {doc.paymentTerms}
              </p>
            )}
          </div>
        </div>

        {/* Lines — blue header (logo colour), not black */}
        {doc.lines.some((l) => l.isOption) && (
          <p className="mt-6 text-xs text-slate-500 leading-relaxed">
            Rows marked <span className="font-semibold text-slate-700">Option</span> are alternatives
            for the customer to choose. Only confirmed items (not options) are included in the total
            below. On the invoice we will bill the option you select.
          </p>
        )}

        <table className="mt-4 w-full text-sm border-collapse">
          <thead>
            <tr style={{ backgroundColor: BRAND_BLUE, color: "#ffffff" }}>
              <th className="text-left font-medium px-3 py-2.5 rounded-tl-lg w-10">#</th>
              <th className="text-left font-medium px-3 py-2.5 w-16">Type</th>
              <th className="text-left font-medium px-3 py-2.5">Item / description</th>
              <th className="text-right font-medium px-3 py-2.5 w-14">Qty</th>
              <th className="text-right font-medium px-3 py-2.5 w-24">Unit price</th>
              <th className="text-right font-medium px-3 py-2.5 rounded-tr-lg w-24">Amount</th>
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

        {/* Bank (optional) */}
        {(doc.bankName || doc.bankAccountNumber) && doc.type !== "cash_sale" && (
          <div className="mt-8 rounded-xl border border-slate-200 p-4 text-xs text-slate-600">
            <p className="font-semibold text-slate-800 mb-1">Bank transfer</p>
            {doc.bankName && <p>Bank: {doc.bankName}</p>}
            {doc.bankAccountName && <p>Account name: {doc.bankAccountName}</p>}
            {doc.bankAccountNumber && <p>Account number: {doc.bankAccountNumber}</p>}
            <p className="mt-1 text-slate-500">
              Use document number <span className="font-medium text-slate-700">{doc.number}</span> as
              payment reference.
            </p>
          </div>
        )}

        {/* Notes */}
        {doc.notes && (
          <div className="mt-8 border-t border-slate-200 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Terms & notes
            </p>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
              {doc.notes}
            </p>
          </div>
        )}

        <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-500">
          <div>
            <p className="border-t border-slate-300 pt-2 w-48">Customer signature</p>
          </div>
          <div className="text-right">
            <p className="border-t border-slate-300 pt-2 w-48 ml-auto">For {COMPANY.legalName}</p>
          </div>
        </div>

        <p className="mt-8 text-center text-[10px] text-slate-400">
          Generated by {COMPANY.legalName} · {COMPANY.web}
        </p>
      </div>
    </div>
  );
}
