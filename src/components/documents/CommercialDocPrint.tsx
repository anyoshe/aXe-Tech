"use client";

import {
  COMPANY,
  DOC_LABELS,
  docTotals,
  formatKes,
  lineTotal,
  type CommercialDocument,
  type DocLine,
} from "@/lib/documents";

function groupLines(lines: DocLine[]) {
  const groups: { section: string; lines: DocLine[] }[] = [];
  for (const line of lines) {
    const section = line.section?.trim() || "Items";
    const last = groups[groups.length - 1];
    if (last && last.section === section) last.lines.push(line);
    else groups.push({ section, lines: [line] });
  }
  return groups;
}

export default function CommercialDocPrint({ doc }: { doc: CommercialDocument }) {
  const t = docTotals(doc);
  const title = DOC_LABELS[doc.type];
  const groups = groupLines(doc.lines);
  const currency = doc.currency || "KES (KSh)";

  return (
    <div
      id="getaxe-print-doc"
      className="bg-white text-slate-900 print:bg-white"
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
    >
      <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#059669,#14b8a6,#34d399)" }} />

      <div className="px-8 py-7 max-w-[210mm] mx-auto bg-white">
        {/* Company header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-start gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={COMPANY.logo} alt="GetAxe" className="h-11 w-11 object-contain shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 uppercase">
                {COMPANY.legalName}
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{COMPANY.tagline}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p
              className="text-xl font-bold uppercase tracking-wide"
              style={{ color: "#047857" }}
            >
              {title}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {doc.type === "quotation" ? "Quotation No." : "No."} {doc.number}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Date: {doc.date}</p>
            {doc.type === "quotation" && doc.validUntil && (
              <p className="text-[11px] text-slate-500">Validity: {doc.validUntil}</p>
            )}
            <p className="text-[11px] text-slate-500">Currency: {currency}</p>
          </div>
        </div>

        {/* Quote to / Quoted by */}
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              {doc.type === "cash_sale" ? "Customer" : "Quote to"}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {doc.customer.name || "—"}
            </p>
            {doc.customer.phone && (
              <p className="text-xs text-slate-600">Tel: {doc.customer.phone}</p>
            )}
            {doc.customer.email && (
              <p className="text-xs text-slate-600">{doc.customer.email}</p>
            )}
            {doc.customer.address && (
              <p className="text-xs text-slate-600 whitespace-pre-wrap">{doc.customer.address}</p>
            )}
            {doc.customer.pin && (
              <p className="text-[11px] text-slate-500 mt-1">PIN: {doc.customer.pin}</p>
            )}
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Quoted by
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{COMPANY.legalName}</p>
            <p className="text-xs text-slate-600">{COMPANY.address}</p>
            <p className="text-xs text-slate-600">Tel: {COMPANY.phone}</p>
            <p className="text-xs text-slate-600">
              {COMPANY.email} · {COMPANY.web}
            </p>
          </div>
        </div>

        {doc.intro && (
          <p className="mt-4 text-xs text-slate-600 leading-relaxed">{doc.intro}</p>
        )}

        {/* Grouped line tables */}
        {groups.map((group, gi) => (
          <div key={gi} className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              {gi + 1}. {group.section}
            </h2>
            <table className="w-full text-[12px] border-collapse">
              <thead>
                <tr style={{ backgroundColor: "#0f172a", color: "#ffffff" }}>
                  {group.lines.some((l) => l.option) && (
                    <th className="text-left font-medium px-2 py-2 w-12">Option</th>
                  )}
                  <th className="text-left font-medium px-2 py-2">Item / specification</th>
                  <th className="text-right font-medium px-2 py-2 w-14">Qty</th>
                  <th className="text-right font-medium px-2 py-2 w-24">Unit price (KSh)</th>
                  <th className="text-right font-medium px-2 py-2 w-24">Total (KSh)</th>
                </tr>
              </thead>
              <tbody>
                {group.lines.map((line, i) => (
                  <tr
                    key={line.id}
                    style={{ backgroundColor: i % 2 ? "#f8fafc" : "#ffffff" }}
                  >
                    {group.lines.some((l) => l.option) && (
                      <td className="px-2 py-2 align-top font-bold text-slate-800">
                        {line.option || ""}
                      </td>
                    )}
                    <td className="px-2 py-2 align-top text-slate-800 whitespace-pre-wrap">
                      {line.description}
                    </td>
                    <td className="px-2 py-2 text-right align-top tabular-nums">{line.qty}</td>
                    <td className="px-2 py-2 text-right align-top tabular-nums">
                      {Math.round(line.unitPrice).toLocaleString("en-KE")}
                    </td>
                    <td className="px-2 py-2 text-right align-top font-medium tabular-nums">
                      {Math.round(lineTotal(line)).toLocaleString("en-KE")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {doc.lines.length === 0 && (
          <p className="mt-8 text-center text-slate-400 text-sm">No line items</p>
        )}

        {/* Summary */}
        <div className="mt-7 rounded-md border border-slate-200 overflow-hidden">
          <div
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: "#0f172a" }}
          >
            {doc.type === "quotation" ? "Quotation summary" : "Amount summary"}
          </div>
          <div className="p-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium">{formatKes(t.sub)}</span>
            </div>
            {doc.includeVat && (
              <div className="flex justify-between text-slate-600">
                <span>VAT ({Math.round((doc.vatRate ?? 0.16) * 100)}%)</span>
                <span className="tabular-nums">{formatKes(t.vat)}</span>
              </div>
            )}
            {!doc.includeVat && (
              <p className="text-[11px] text-slate-500">Prices exclusive of applicable VAT unless stated.</p>
            )}
            <div
              className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"
              style={{ color: "#047857" }}
            >
              <span>Total quotation value</span>
              <span className="tabular-nums">{formatKes(t.total)}</span>
            </div>
            {doc.type === "cash_sale" && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Amount paid ({doc.paymentMethod || "Cash"})</span>
                  <span className="tabular-nums">{formatKes(t.paid)}</span>
                </div>
                <div className="flex justify-between font-medium text-slate-800">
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
          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800 mb-2">
              Scope, terms and conditions
            </h2>
            <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-wrap">
              {doc.notes}
            </p>
          </div>
        )}

        {/* Bank */}
        {(doc.bankName || doc.bankAccountNumber) && (
          <div className="mt-6 rounded-md border border-slate-200 p-3">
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
                Please use the {doc.type === "invoice" ? "invoice" : "quotation"} number as the
                payment reference. Confirm account details before payment.
              </p>
            </div>
          </div>
        )}

        {/* Acceptance */}
        {doc.type === "quotation" && (
          <div className="mt-6">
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
              <p className="border-t border-slate-300 pt-2 mt-4">Signature</p>
              <p className="border-t border-slate-300 pt-2 mt-4">Official stamp</p>
              <p className="border-t border-slate-300 pt-2 mt-4">Selected option</p>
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

        <p className="mt-8 text-center text-[10px] text-slate-400 bg-white">
          {COMPANY.legalName} · {COMPANY.web} · {COMPANY.phone}
        </p>
      </div>
    </div>
  );
}
