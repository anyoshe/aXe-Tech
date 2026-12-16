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
  type DocLine,
} from "@/lib/documents";

export default function CommercialDocPrint({ doc }: { doc: CommercialDocument }) {
  const t = docTotals(doc);
  const title = DOC_LABELS[doc.type];
  const optionLines = doc.lines.filter((l) => l.isOption);
  const fixedLines = doc.lines.filter((l) => !l.isOption);

  function renderTable(lines: DocLine[], showOptionCol: boolean) {
    return (
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ backgroundColor: BRAND_BLUE, color: "#ffffff" }}>
            {showOptionCol && (
              <th className="text-left font-medium px-3 py-2.5 rounded-tl-lg w-16">Option</th>
            )}
            <th
              className={`text-left font-medium px-3 py-2.5 ${!showOptionCol ? "rounded-tl-lg" : ""}`}
            >
              Item / specification
            </th>
            <th className="text-right font-medium px-3 py-2.5 w-14">Qty</th>
            <th className="text-right font-medium px-3 py-2.5 w-24">Unit price (KSh)</th>
            <th className="text-right font-medium px-3 py-2.5 rounded-tr-lg w-24">Total (KSh)</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, i) => (
            <tr key={line.id} className={i % 2 ? "bg-slate-50" : "bg-white"}>
              {showOptionCol && (
                <td className="px-3 py-3 align-top font-bold text-slate-800">
                  {line.optionLabel || "—"}
                </td>
              )}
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
                {Math.round(line.unitPrice).toLocaleString("en-KE")}
              </td>
              <td className="px-3 py-3 text-right font-medium tabular-nums align-top">
                {line.isOption
                  ? Math.round(lineTotal(line)).toLocaleString("en-KE")
                  : Math.round(lineTotal(line)).toLocaleString("en-KE")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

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
        {/* Header */}
        <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-5">
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={COMPANY.logo} alt="GetAxe" className="h-12 w-12 object-contain" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 uppercase">
                {COMPANY.legalName}
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">{COMPANY.tagline}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold uppercase tracking-wide" style={{ color: BRAND_BLUE }}>
              {title}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {doc.type === "quotation" ? "Quotation No." : "No."} {doc.number}
            </p>
            <p className="text-xs text-slate-500 mt-1">Date: {doc.date}</p>
            {doc.type === "quotation" && (
              <p className="text-xs text-slate-500">
                Validity: {doc.validUntil || "14 days"}
              </p>
            )}
            <p className="text-xs text-slate-500 font-medium">Currency: KES (KSh)</p>
          </div>
        </div>

        {/* Quote to / Quoted by */}
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
            <p
              className="text-[10px] font-bold uppercase tracking-wider"
              style={{ color: BRAND_BLUE }}
            >
              {doc.type === "cash_sale" ? "Customer" : "Quote to"}
            </p>
            <p className="mt-1 font-semibold text-slate-900">{doc.customer.name || "—"}</p>
            {doc.customer.phone && (
              <p className="text-sm text-slate-600">Tel: {doc.customer.phone}</p>
            )}
            {doc.customer.email && <p className="text-sm text-slate-600">{doc.customer.email}</p>}
            {doc.customer.address && (
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{doc.customer.address}</p>
            )}
            {doc.customer.pin && (
              <p className="text-xs text-slate-500 mt-1">PIN: {doc.customer.pin}</p>
            )}
          </div>
          <div className="rounded-xl border border-slate-100 p-4">
            <p
              className="text-[10px] font-bold uppercase tracking-wider"
              style={{ color: BRAND_BLUE }}
            >
              Quoted by
            </p>
            <p className="mt-1 font-semibold text-slate-900">{COMPANY.legalName}</p>
            <p className="text-sm text-slate-600">{COMPANY.address}</p>
            <p className="text-sm text-slate-600">Tel: {COMPANY.phone}</p>
            <p className="text-sm text-slate-600">
              {COMPANY.email} · {COMPANY.web}
            </p>
          </div>
        </div>

        {/* Alternative options */}
        {optionLines.length > 0 && (
          <div className="mt-7">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-1">
              1. Alternative options — please select one
            </h2>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              Please select ONE of the following configurations. Option totals are for comparison
              only and are not added together. Confirm any outstanding components before accepting.
            </p>
            {renderTable(optionLines, true)}
            <p className="mt-3 text-xs text-slate-700 font-medium">
              Selection:{" "}
              {optionLines.map((l) => (
                <span key={l.id} className="mr-4 whitespace-nowrap">
                  ☐ Option {l.optionLabel || "—"}
                  {l.description ? ` – ${l.description.slice(0, 40)}${l.description.length > 40 ? "…" : ""}` : ""}
                </span>
              ))}
            </p>
          </div>
        )}

        {/* Fixed / included items */}
        {fixedLines.length > 0 && (
          <div className="mt-7">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              {optionLines.length > 0 ? "2. Additional items (included in total)" : "Items"}
            </h2>
            {renderTable(fixedLines, false)}
          </div>
        )}

        {doc.lines.length === 0 && (
          <p className="mt-8 text-center text-slate-400 text-sm">No line items</p>
        )}

        {/* Summary */}
        <div className="mt-8 rounded-xl border border-slate-200 overflow-hidden">
          <div
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: BRAND_BLUE }}
          >
            {doc.type === "quotation"
              ? "Quotation summary and payment schedule"
              : "Amount summary"}
          </div>
          <div className="p-4 space-y-2 text-sm">
            {doc.type === "quotation" && optionLines.length > 0 && (
              <div className="flex justify-between text-slate-600 gap-4">
                <span>Selected option (fill after choice)</span>
                <span className="tabular-nums text-slate-400 border-b border-dotted border-slate-300 min-w-[7rem] text-right">
                  KSh ________
                </span>
              </div>
            )}
            {fixedLines.map((l) => (
              <div key={l.id} className="flex justify-between text-slate-600 gap-4">
                <span className="truncate pr-2">{l.description}</span>
                <span className="tabular-nums shrink-0">{formatKes(lineTotal(l))}</span>
              </div>
            ))}
            <div className="flex justify-between text-slate-600">
              <span>Subtotal (confirmed items)</span>
              <span className="tabular-nums">{formatKes(t.sub)}</span>
            </div>
            {doc.includeVat && (
              <div className="flex justify-between text-slate-600">
                <span>VAT ({Math.round((doc.vatRate ?? 0.16) * 100)}%)</span>
                <span className="tabular-nums">{formatKes(t.vat)}</span>
              </div>
            )}
            {!doc.includeVat && (
              <p className="text-[11px] text-slate-500">
                Prices are exclusive of applicable VAT unless VAT is shown above.
              </p>
            )}
            <div
              className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"
              style={{ color: BRAND_BLUE_DARK }}
            >
              <span>
                {doc.type === "quotation" ? "Total quotation value*" : "Total"}
              </span>
              <span className="tabular-nums">{formatKes(t.total)}</span>
            </div>
            {doc.type === "quotation" && optionLines.length > 0 && (
              <p className="text-[10px] text-slate-400">
                * Total above includes confirmed items only. Add the selected option amount for the
                full order value.
              </p>
            )}
            {doc.type === "quotation" && (
              <div className="flex flex-wrap gap-6 pt-1 text-xs text-slate-600">
                <span>
                  Deposit: KSh ____________
                </span>
                <span>
                  Balance on delivery: KSh ____________
                </span>
              </div>
            )}
            {doc.type === "cash_sale" && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Amount paid ({doc.paymentMethod || "Cash"})</span>
                  <span className="tabular-nums">{formatKes(t.paid)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Balance</span>
                  <span className="tabular-nums">{formatKes(t.balance)}</span>
                </div>
              </>
            )}
            {doc.paymentTerms && doc.type !== "cash_sale" && (
              <p className="text-[11px] text-slate-600 pt-1">
                <span className="font-semibold text-slate-800">Payment terms: </span>
                {doc.paymentTerms}
              </p>
            )}
          </div>
        </div>

        {/* Terms */}
        {doc.notes && (
          <div className="mt-7">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              Scope, terms and conditions
            </h2>
            <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-wrap">
              {doc.notes}
            </p>
          </div>
        )}

        {/* Bank */}
        {(doc.bankName || doc.bankAccountNumber) && doc.type !== "cash_sale" && (
          <div className="mt-6 rounded-xl border border-slate-200 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              Bank transfer details
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs text-slate-700">
              <div>
                {doc.bankName && (
                  <p>
                    <span className="font-semibold">Bank: </span>
                    {doc.bankName}
                  </p>
                )}
                {doc.bankAccountName && (
                  <p>
                    <span className="font-semibold">Account name: </span>
                    {doc.bankAccountName}
                  </p>
                )}
                {doc.bankAccountNumber && (
                  <p>
                    <span className="font-semibold">Account number: </span>
                    {doc.bankAccountNumber}
                  </p>
                )}
              </div>
              <p className="text-slate-500">
                Please use the {doc.type === "invoice" ? "invoice" : "quotation"} number (
                <span className="font-medium text-slate-700">{doc.number}</span>) as the payment
                reference. Confirm account details before payment.
              </p>
            </div>
          </div>
        )}

        {/* Acceptance */}
        {doc.type === "quotation" && (
          <div className="mt-7">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              Customer acceptance
            </h2>
            <p className="text-[11px] text-slate-600 mb-3">
              I/We accept the selected option (if any) and the terms stated in this quotation and
              authorize {COMPANY.legalName} to proceed.
            </p>
            <div className="grid grid-cols-3 gap-4 text-[11px] text-slate-600">
              <p className="border-t border-slate-300 pt-2">Name</p>
              <p className="border-t border-slate-300 pt-2">Designation</p>
              <p className="border-t border-slate-300 pt-2">Date</p>
              <p className="border-t border-slate-300 pt-2 mt-5">Signature</p>
              <p className="border-t border-slate-300 pt-2 mt-5">Official stamp</p>
              <p className="border-t border-slate-300 pt-2 mt-5">Selected option</p>
            </div>
          </div>
        )}

        {doc.type !== "quotation" && (
          <div className="mt-10 grid grid-cols-2 gap-8 text-xs text-slate-500">
            <p className="border-t border-slate-300 pt-2 w-48">Customer signature</p>
            <p className="border-t border-slate-300 pt-2 w-48 ml-auto text-right">
              For {COMPANY.legalName}
            </p>
          </div>
        )}

        <p className="mt-8 text-center text-[10px] text-slate-400">
          {COMPANY.legalName} · {COMPANY.web} · {COMPANY.phone}
        </p>
      </div>
    </div>
  );
}
