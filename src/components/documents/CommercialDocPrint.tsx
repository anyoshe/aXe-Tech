"use client";

import {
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
    <div id="getaxe-print-doc" className="bg-white text-slate-900 print:shadow-none">
      {/* Accent bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 print:h-2" />

      <div className="px-8 py-8 max-w-[210mm] mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={COMPANY.logo} alt="GetAxe" className="h-12 w-12 object-contain" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">{COMPANY.name}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{COMPANY.tagline}</p>
              <p className="text-xs text-slate-500 mt-2">
                {COMPANY.phone} · {COMPANY.email}
              </p>
              <p className="text-xs text-slate-500">
                {COMPANY.web} · {COMPANY.location}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold uppercase tracking-wide text-emerald-700">{title}</p>
            <p className="mt-2 text-sm font-semibold text-slate-800">{doc.number}</p>
            <p className="text-xs text-slate-500 mt-1">Date: {doc.date}</p>
            {doc.type === "quotation" && doc.validUntil && (
              <p className="text-xs text-slate-500">Valid until: {doc.validUntil}</p>
            )}
          </div>
        </div>

        {/* Bill to */}
        <div className="mt-6 grid grid-cols-2 gap-6">
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              {doc.type === "cash_sale" ? "Customer" : "Bill to"}
            </p>
            <p className="mt-1 font-semibold text-slate-900">{doc.customer.name || "—"}</p>
            {doc.customer.phone && <p className="text-sm text-slate-600">{doc.customer.phone}</p>}
            {doc.customer.email && <p className="text-sm text-slate-600">{doc.customer.email}</p>}
            {doc.customer.address && <p className="text-sm text-slate-600">{doc.customer.address}</p>}
            {doc.customer.pin && <p className="text-xs text-slate-500 mt-1">PIN: {doc.customer.pin}</p>}
          </div>
          <div className="rounded-lg border border-slate-100 p-4 text-sm text-slate-600">
            {doc.type === "cash_sale" && (
              <p>
                <span className="font-medium text-slate-800">Payment:</span>{" "}
                {doc.paymentMethod || "Cash"}
              </p>
            )}
            {doc.type === "invoice" && (
              <p className="text-xs text-slate-500">
                Please quote invoice number on payment. Bank / M-Pesa details as advised by GetAxe.
              </p>
            )}
            {doc.type === "quotation" && (
              <p className="text-xs text-slate-500">
                Prices are indicative where marked. Confirm stock and final configuration before purchase.
              </p>
            )}
          </div>
        </div>

        {/* Lines */}
        <table className="mt-8 w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="text-left font-medium px-3 py-2.5 rounded-tl-lg">#</th>
              <th className="text-left font-medium px-3 py-2.5">Description</th>
              <th className="text-right font-medium px-3 py-2.5">Qty</th>
              <th className="text-right font-medium px-3 py-2.5">Unit price</th>
              <th className="text-right font-medium px-3 py-2.5 rounded-tr-lg">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((line, i) => (
              <tr key={line.id} className={i % 2 ? "bg-slate-50" : "bg-white"}>
                <td className="px-3 py-2.5 text-slate-500 align-top">{i + 1}</td>
                <td className="px-3 py-2.5 text-slate-800 align-top">{line.description}</td>
                <td className="px-3 py-2.5 text-right tabular-nums align-top">{line.qty}</td>
                <td className="px-3 py-2.5 text-right tabular-nums align-top">
                  {formatKes(line.unitPrice)}
                </td>
                <td className="px-3 py-2.5 text-right font-medium tabular-nums align-top">
                  {formatKes(lineTotal(line))}
                </td>
              </tr>
            ))}
            {doc.lines.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                  No line items
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <div className="w-64 space-y-1.5 text-sm">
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
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span className="tabular-nums text-emerald-700">{formatKes(t.total)}</span>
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

        {/* Notes */}
        {(doc.notes || true) && (
          <div className="mt-10 border-t border-slate-200 pt-4">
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
            <p className="border-t border-slate-300 pt-2 w-48 ml-auto">For GetAxe Technologies</p>
          </div>
        </div>

        <p className="mt-8 text-center text-[10px] text-slate-400">
          Generated by GetAxe Technologies · {COMPANY.web}
        </p>
      </div>
    </div>
  );
}
