"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { adminCrmNav } from "@/lib/admin-nav";
import CommercialDocPrint from "@/components/documents/CommercialDocPrint";
import {
  DEFAULT_TERMS,
  SERVICE_LINE_PRESETS,
  docTotals,
  formatKes,
  nextDocNumber,
  type CommercialDocument,
  type DocLine,
  type DocType,
} from "@/lib/documents";

type Product = {
  id: string;
  title: string;
  price: number;
  category?: string;
  short?: string;
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function AdminDocumentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [type, setType] = useState<DocType>("quotation");
  const [number, setNumber] = useState(nextDocNumber("quotation"));
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState("");
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    pin: "",
  });
  const [lines, setLines] = useState<DocLine[]>([]);
  const [notes, setNotes] = useState(DEFAULT_TERMS.quotation);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [includeVat, setIncludeVat] = useState(false);
  const [productPick, setProductPick] = useState("");
  const [servicePick, setServicePick] = useState("");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/partners/login");
    if (status === "authenticated" && session?.user?.role !== "admin") {
      router.push("/partners/dashboard");
    }
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d) ? d : d.products || [];
        setProducts(list);
      })
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    setNumber(nextDocNumber(type));
    setNotes(DEFAULT_TERMS[type]);
  }, [type]);

  const doc: CommercialDocument = useMemo(
    () => ({
      type,
      number,
      date,
      validUntil: type === "quotation" ? validUntil || undefined : undefined,
      customer,
      lines,
      notes,
      paymentMethod: type === "cash_sale" ? paymentMethod : undefined,
      amountPaid:
        type === "cash_sale"
          ? amountPaid === ""
            ? undefined
            : Number(amountPaid)
          : undefined,
      includeVat,
      vatRate: 0.16,
    }),
    [
      type,
      number,
      date,
      validUntil,
      customer,
      lines,
      notes,
      paymentMethod,
      amountPaid,
      includeVat,
    ]
  );

  const totals = docTotals(doc);

  const addProduct = useCallback(() => {
    const p = products.find((x) => x.id === productPick);
    if (!p) return;
    setLines((prev) => [
      ...prev,
      {
        id: uid(),
        productId: p.id,
        description: p.title,
        qty: 1,
        unitPrice: Number(p.price) > 0 ? Number(p.price) : 0,
      },
    ]);
    setProductPick("");
  }, [productPick, products]);

  const addService = useCallback(() => {
    const s = SERVICE_LINE_PRESETS.find((x) => x.description === servicePick);
    if (!s) return;
    setLines((prev) => [
      ...prev,
      {
        id: uid(),
        description: s.description,
        qty: 1,
        unitPrice: s.unitPrice,
      },
    ]);
    setServicePick("");
  }, [servicePick]);

  const addBlank = () =>
    setLines((prev) => [
      ...prev,
      { id: uid(), description: "", qty: 1, unitPrice: 0 },
    ]);

  const updateLine = (id: string, patch: Partial<DocLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const removeLine = (id: string) =>
    setLines((prev) => prev.filter((l) => l.id !== id));

  const handlePrint = () => {
    setPreview(true);
    setTimeout(() => window.print(), 200);
  };

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen bg-[#0a0f14] text-white flex items-center justify-center">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f14] text-white">
      <Navbar />
      <div className="print:hidden max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Documents</h1>
            <p className="text-sm text-white/50 mt-1">
              Quotation · Invoice · Cash sale — pick products or type lines, then print
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["quotation", "Quotation"],
                ["invoice", "Invoice"],
                ["cash_sale", "Cash sale"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setType(k)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium border transition ${
                  type === k
                    ? "bg-emerald-400 text-black border-emerald-300"
                    : "border-white/15 text-white/70 hover:border-white/30"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* CRM nav strip */}
        <div className="flex flex-wrap gap-2 mb-6 text-xs">
          {adminCrmNav("documents").map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-1.5 border ${
                item.active
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-100"
                  : "border-white/10 text-white/50 hover:text-white/80"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Form */}
          <div className="lg:col-span-3 space-y-5">
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-emerald-200/90">Document</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="text-xs text-white/50">
                  Number
                  <input
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="text-xs text-white/50">
                  Date
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                  />
                </label>
                {type === "quotation" && (
                  <label className="text-xs text-white/50">
                    Valid until
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                )}
              </div>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={includeVat}
                  onChange={(e) => setIncludeVat(e.target.checked)}
                />
                Include VAT 16%
              </label>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-emerald-200/90">Customer</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {(
                  [
                    ["name", "Name / organisation"],
                    ["phone", "Phone"],
                    ["email", "Email"],
                    ["address", "Address"],
                    ["pin", "KRA PIN (optional)"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="text-xs text-white/50 sm:col-span-1">
                    {label}
                    <input
                      value={customer[key]}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, [key]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                ))}
              </div>
              {type === "cash_sale" && (
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="text-xs text-white/50">
                    Payment method
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    >
                      <option>Cash</option>
                      <option>M-Pesa</option>
                      <option>Bank transfer</option>
                      <option>Card</option>
                      <option>Mixed</option>
                    </select>
                  </label>
                  <label className="text-xs text-white/50">
                    Amount paid (blank = full total)
                    <input
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      placeholder={String(totals.total || "")}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-emerald-200/90">Line items</h2>

              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={productPick}
                  onChange={(e) => setProductPick(e.target.value)}
                  className="flex-1 rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                >
                  <option value="">Pick from catalogue…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                      {p.price > 0 ? ` — ${formatKes(p.price)}` : " — quote"}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addProduct}
                  disabled={!productPick}
                  className="rounded-lg bg-emerald-400 text-black font-semibold px-4 py-2 text-sm disabled:opacity-40"
                >
                  Add product
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={servicePick}
                  onChange={(e) => setServicePick(e.target.value)}
                  className="flex-1 rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                >
                  <option value="">Add service line…</option>
                  {SERVICE_LINE_PRESETS.map((s) => (
                    <option key={s.description} value={s.description}>
                      {s.description}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addService}
                  disabled={!servicePick}
                  className="rounded-lg border border-white/20 px-4 py-2 text-sm disabled:opacity-40"
                >
                  Add service
                </button>
                <button
                  type="button"
                  onClick={addBlank}
                  className="rounded-lg border border-white/20 px-4 py-2 text-sm"
                >
                  Blank line
                </button>
              </div>

              <div className="space-y-2">
                {lines.map((line) => (
                  <div
                    key={line.id}
                    className="grid grid-cols-12 gap-2 items-start rounded-xl border border-white/10 p-2"
                  >
                    <input
                      value={line.description}
                      onChange={(e) =>
                        updateLine(line.id, { description: e.target.value })
                      }
                      placeholder="Description"
                      className="col-span-12 sm:col-span-6 rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      value={line.qty}
                      onChange={(e) =>
                        updateLine(line.id, { qty: Number(e.target.value) })
                      }
                      className="col-span-3 sm:col-span-2 rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm"
                      title="Qty"
                    />
                    <input
                      type="number"
                      min={0}
                      value={line.unitPrice}
                      onChange={(e) =>
                        updateLine(line.id, { unitPrice: Number(e.target.value) })
                      }
                      className="col-span-6 sm:col-span-3 rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm"
                      title="Unit price"
                    />
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="col-span-3 sm:col-span-1 text-xs text-red-300 py-1.5"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2 className="text-sm font-semibold text-emerald-200/90 mb-2">Terms & notes</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
              />
            </section>
          </div>

          {/* Summary + actions */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sticky top-4">
              <p className="text-xs uppercase tracking-wide text-white/40">Summary</p>
              <p className="mt-2 text-3xl font-bold text-emerald-300 tabular-nums">
                {formatKes(totals.total)}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-white/60">
                <li className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatKes(totals.sub)}</span>
                </li>
                {includeVat && (
                  <li className="flex justify-between">
                    <span>VAT 16%</span>
                    <span>{formatKes(totals.vat)}</span>
                  </li>
                )}
                <li className="flex justify-between">
                  <span>Lines</span>
                  <span>{lines.length}</span>
                </li>
              </ul>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setPreview((p) => !p)}
                  className="rounded-xl border border-white/20 py-2.5 text-sm font-medium"
                >
                  {preview ? "Hide preview" : "Preview document"}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={lines.length === 0}
                  className="rounded-xl bg-emerald-400 text-black py-2.5 text-sm font-bold disabled:opacity-40"
                >
                  Generate / Print
                </button>
              </div>
              <p className="mt-3 text-[11px] text-white/40 leading-relaxed">
                Opens the browser print dialog. Choose Save as PDF or your printer. Document is not
                stored on the server yet — print or save PDF when ready.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preview / print surface */}
      <div
        className={`${
          preview ? "block" : "hidden"
        } print:block bg-slate-200 print:bg-white py-8 print:py-0`}
      >
        <div className="print:hidden max-w-[210mm] mx-auto mb-4 px-4 flex justify-end">
          <button
            type="button"
            onClick={handlePrint}
            className="rounded-lg bg-emerald-500 text-black font-semibold px-4 py-2 text-sm"
          >
            Print this document
          </button>
        </div>
        <div className="shadow-2xl print:shadow-none max-w-[210mm] mx-auto">
          <CommercialDocPrint doc={doc} />
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #getaxe-print-doc,
          #getaxe-print-doc * {
            visibility: visible;
          }
          #getaxe-print-doc {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          nav,
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
