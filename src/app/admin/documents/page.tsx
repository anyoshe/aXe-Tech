"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { adminCrmNav } from "@/lib/admin-nav";
import CommercialDocPrint from "@/components/documents/CommercialDocPrint";
import {
  COMPANY,
  DEFAULT_PAYMENT_TERMS,
  DEFAULT_TERMS,
  SERVICE_LINE_PRESETS,
  docTotals,
  formatKes,
  generateDocNumber,
  type CommercialDocument,
  type DocLine,
  type DocType,
} from "@/lib/documents";

type Product = {
  id: string;
  title: string;
  price: number;
  short?: string;
  description?: string;
};

type SavedDoc = {
  id: string;
  doc_type: string;
  doc_number: string;
  doc_date: string;
  customer?: { name?: string };
  total?: number;
  status?: string;
  created_at?: string;
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function AdminDocumentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [type, setType] = useState<DocType>("quotation");
  const [number, setNumber] = useState("");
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
  const [paymentTerms, setPaymentTerms] = useState(DEFAULT_PAYMENT_TERMS);
  const [bankName, setBankName] = useState("DTB Bank");
  const [bankAccountName, setBankAccountName] = useState("Anyoka Eliud James Anyoka");
  const [bankAccountNumber, setBankAccountNumber] = useState("0845427906001");
  const [productPick, setProductPick] = useState("");
  const [servicePick, setServicePick] = useState("");
  /** Draft line before adding (catalogue, service, or fully custom) */
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDetails, setDraftDetails] = useState("");
  const [draftQty, setDraftQty] = useState(1);
  const [draftPrice, setDraftPrice] = useState(0);
  const [draftProductId, setDraftProductId] = useState<string | undefined>();
  const [draftIsOption, setDraftIsOption] = useState(false);
  const [draftOptionLabel, setDraftOptionLabel] = useState("");
  const [preview, setPreview] = useState(false);
  const [savedDocs, setSavedDocs] = useState<SavedDoc[]>([]);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [listHint, setListHint] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const skipNumberRegen = useRef(false);

  useEffect(() => {
    if (!preview) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreview(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [preview]);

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

  async function loadSavedDocs() {
    try {
      const r = await fetch("/api/documents");
      const d = await r.json();
      setSavedDocs(d.documents || []);
      if (d.hint) setListHint(d.hint);
      else setListHint(null);
    } catch {
      setSavedDocs([]);
    }
  }

  useEffect(() => {
    if (session?.user?.role === "admin") loadSavedDocs();
  }, [session]);

  // Self-generate document number when type changes (unless loading a saved doc)
  useEffect(() => {
    if (skipNumberRegen.current) {
      skipNumberRegen.current = false;
      return;
    }
    setNumber(generateDocNumber(type));
    setNotes(DEFAULT_TERMS[type]);
    if (type !== "quotation") {
      setLines((prev) =>
        prev.map((l) => ({ ...l, isOption: false, optionLabel: undefined }))
      );
      setDraftIsOption(false);
    }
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
      paymentTerms: type !== "cash_sale" ? paymentTerms : undefined,
      bankName: type !== "cash_sale" && bankName ? bankName : undefined,
      bankAccountName:
        type !== "cash_sale" && bankAccountName ? bankAccountName : undefined,
      bankAccountNumber:
        type !== "cash_sale" && bankAccountNumber ? bankAccountNumber : undefined,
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
      paymentTerms,
      bankName,
      bankAccountName,
      bankAccountNumber,
    ]
  );

  const totals = docTotals(doc);

  const loadProductIntoDraft = (id: string) => {
    setProductPick(id);
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setDraftProductId(p.id);
    setDraftTitle(p.title);
    setDraftDetails([p.short, p.description].filter(Boolean).join("\n").slice(0, 500));
    setDraftQty(1);
    setDraftPrice(Number(p.price) > 0 ? Number(p.price) : 0);
    setServicePick("");
  };

  const loadServiceIntoDraft = (label: string) => {
    setServicePick(label);
    setDraftProductId(undefined);
    setDraftTitle(label);
    setDraftDetails("");
    setDraftQty(1);
    setDraftPrice(0);
    setProductPick("");
  };

  const clearDraft = () => {
    setDraftTitle("");
    setDraftDetails("");
    setDraftQty(1);
    setDraftPrice(0);
    setDraftProductId(undefined);
    setDraftIsOption(false);
    setDraftOptionLabel("");
    setProductPick("");
    setServicePick("");
  };

  const addDraftLine = () => {
    const title = draftTitle.trim();
    if (!title) return;
    // Invoices / cash sales always bill the line; options only on quotations
    const asOption = type === "quotation" && draftIsOption;
    setLines((prev) => [
      ...prev,
      {
        id: uid(),
        productId: draftProductId,
        description: title,
        details: draftDetails.trim() || undefined,
        qty: Number(draftQty) || 1,
        unitPrice: Number(draftPrice) || 0,
        isOption: asOption,
        optionLabel: asOption ? (draftOptionLabel.trim() || undefined) : undefined,
      },
    ]);
    clearDraft();
  };

  const updateLine = (id: string, patch: Partial<DocLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const removeLine = (id: string) =>
    setLines((prev) => prev.filter((l) => l.id !== id));

  async function saveDocument(): Promise<boolean> {
    if (lines.length === 0) {
      setSaveMsg("Add at least one line before saving.");
      return false;
    }
    setSaving(true);
    setSaveMsg(null);
    try {
      const r = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document: doc }),
      });
      const d = await r.json();
      if (!r.ok) {
        setSaveMsg(d.error || "Save failed");
        setSaving(false);
        return false;
      }
      setSaveMsg(
        d.updated
          ? `Updated ${doc.number} in database`
          : `Saved ${doc.number} to database`
      );
      await loadSavedDocs();
      setSaving(false);
      return true;
    } catch {
      setSaveMsg("Network error while saving");
      setSaving(false);
      return false;
    }
  }

  const handlePrint = async () => {
    const ok = await saveDocument();
    if (!ok) return;
    setPreview(true);
    setTimeout(() => window.print(), 300);
  };

  async function openSaved(id: string) {
    const r = await fetch(`/api/documents/${id}`);
    const d = await r.json();
    if (!r.ok || !d.document) {
      setSaveMsg(d.error || "Could not load document");
      return;
    }
    const loaded = d.document as CommercialDocument;
    skipNumberRegen.current = true;
    setEditingId(id);
    setType(loaded.type);
    // avoid useEffect regenerating number wiping load — set after small delay by batching
    setNumber(loaded.number);
    setDate(loaded.date);
    setValidUntil(loaded.validUntil || "");
    setCustomer({
      name: loaded.customer?.name || "",
      phone: loaded.customer?.phone || "",
      email: loaded.customer?.email || "",
      address: loaded.customer?.address || "",
      pin: loaded.customer?.pin || "",
    });
    setLines(loaded.lines || []);
    setNotes(loaded.notes || DEFAULT_TERMS[loaded.type]);
    setIncludeVat(!!loaded.includeVat);
    setPaymentTerms(loaded.paymentTerms || DEFAULT_PAYMENT_TERMS);
    setBankName(loaded.bankName || "");
    setBankAccountName(loaded.bankAccountName || "");
    setBankAccountNumber(loaded.bankAccountNumber || "");
    setPaymentMethod(loaded.paymentMethod || "Cash");
    setAmountPaid(
      loaded.amountPaid != null ? String(loaded.amountPaid) : ""
    );
    setPreview(true);
    setNumber(loaded.number);
    setSaveMsg(`Loaded ${loaded.number}`);
  }

  async function deleteSaved(id: string, num: string) {
    if (!confirm(`Delete saved document ${num}?`)) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    loadSavedDocs();
  }

  const newNumber = () => setNumber(generateDocNumber(type));

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen bg-[#0a0f14] text-white flex items-center justify-center">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f14] text-white print:bg-white">
      <div className="print:hidden">
        <Navbar />
      </div>

      <div className="print:hidden max-w-6xl mx-auto px-4 pt-24 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Documents</h1>
            <p className="text-sm text-white/50 mt-1">
              Pick a product or type a custom line · add details · save &amp; print
            </p>
            {editingId && (
              <p className="mt-2 text-xs text-indigo-200 bg-[#5046E5]/20 border border-[#5046E5]/30 rounded-lg px-3 py-1.5 inline-block">
                Editing saved document <strong>{number}</strong> — change fields then Save to update
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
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
                onClick={() => {
                  setEditingId(null);
                  setType(k);
                }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium border transition ${
                  type === k
                    ? "bg-[#5046E5] text-white border-[#6366f1]"
                    : "border-white/15 text-white/70 hover:border-white/30"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setLines([]);
                setCustomer({ name: "", phone: "", email: "", address: "", pin: "" });
                setNumber(generateDocNumber(type));
                setNotes(DEFAULT_TERMS[type]);
                setPreview(false);
                setSaveMsg(null);
              }}
              className="rounded-full px-4 py-1.5 text-sm font-medium border border-white/20 text-white/80 hover:bg-white/5"
            >
              + New document
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6 text-xs">
          {adminCrmNav("documents").map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-1.5 border ${
                item.active
                  ? "border-[#5046E5]/50 bg-[#5046E5]/15 text-indigo-100"
                  : "border-white/10 text-white/50 hover:text-white/80"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-5">
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-indigo-200">Document</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="text-xs text-white/50 sm:col-span-1">
                  Number (auto)
                  <div className="mt-1 flex gap-2">
                    <input
                      value={number}
                      readOnly
                      className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white/90"
                    />
                    <button
                      type="button"
                      onClick={newNumber}
                      className="shrink-0 rounded-lg border border-white/20 px-2 text-xs text-white/70 hover:text-white"
                      title="Generate new number"
                    >
                      New
                    </button>
                  </div>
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
              <h2 className="text-sm font-semibold text-indigo-200">Customer</h2>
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
                  <label key={key} className="text-xs text-white/50">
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
                    Amount paid (blank = full)
                    <input
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Add line — pick or type */}
            <section className="rounded-2xl border border-[#5046E5]/30 bg-[#5046E5]/5 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-indigo-200">Add item</h2>
              <p className="text-xs text-white/45">
                Choose from the catalogue or a service, or type a custom item. Add extra specs in
                details before adding to the document.
              </p>

              <div className="grid sm:grid-cols-2 gap-2">
                <select
                  value={productPick}
                  onChange={(e) => loadProductIntoDraft(e.target.value)}
                  className="rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                >
                  <option value="">From catalogue…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                      {p.price > 0 ? ` — ${formatKes(p.price)}` : ""}
                    </option>
                  ))}
                </select>
                <select
                  value={servicePick}
                  onChange={(e) => loadServiceIntoDraft(e.target.value)}
                  className="rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                >
                  <option value="">Or service preset…</option>
                  {SERVICE_LINE_PRESETS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <label className="text-xs text-white/50 block">
                Item name *
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Product or service name"
                  className="mt-1 w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
                />
              </label>
              <label className="text-xs text-white/50 block">
                Extra details / specifications
                <textarea
                  value={draftDetails}
                  onChange={(e) => setDraftDetails(e.target.value)}
                  placeholder="e.g. Core i5, 8GB RAM, 512GB SSD, 22&quot; monitor, keyboard & mouse…"
                  rows={3}
                  className="mt-1 w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs text-white/50">
                  Qty
                  <input
                    type="number"
                    min={0}
                    value={draftQty}
                    onChange={(e) => setDraftQty(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="text-xs text-white/50">
                  Unit price (KES)
                  <input
                    type="number"
                    min={0}
                    value={draftPrice}
                    onChange={(e) => setDraftPrice(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </label>
              </div>
              {type === "quotation" && (
                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
                  <label className="flex items-center gap-2 text-sm text-white/80">
                    <input
                      type="checkbox"
                      checked={draftIsOption}
                      onChange={(e) => setDraftIsOption(e.target.checked)}
                    />
                    Offer as option (customer chooses — not added to total)
                  </label>
                  {draftIsOption && (
                    <label className="text-xs text-white/50 flex items-center gap-2">
                      Label
                      <input
                        value={draftOptionLabel}
                        onChange={(e) => setDraftOptionLabel(e.target.value)}
                        placeholder="A / B / C"
                        className="w-20 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-sm text-white"
                      />
                    </label>
                  )}
                </div>
              )}
              {type !== "quotation" && (
                <p className="text-[11px] text-white/40">
                  Invoice and cash sale lines are always billed (included in total).
                </p>
              )}
              <button
                type="button"
                onClick={addDraftLine}
                disabled={!draftTitle.trim()}
                className="w-full rounded-xl bg-[#5046E5] hover:bg-[#3B35B8] text-white font-semibold py-2.5 text-sm disabled:opacity-40 transition"
              >
                Add to document
              </button>
            </section>

            {/* Lines on document */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-indigo-200">
                Lines on document ({lines.length})
              </h2>
              {lines.length === 0 && (
                <p className="text-sm text-white/40">No items yet — add from the form above.</p>
              )}
              <div className="space-y-3">
                {lines.map((line, idx) => (
                  <div
                    key={line.id}
                    className="rounded-xl border border-white/10 p-3 space-y-2 bg-black/20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-white/40">#{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeLine(line.id)}
                        className="text-xs text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      value={line.description}
                      onChange={(e) => updateLine(line.id, { description: e.target.value })}
                      className="w-full rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm font-medium"
                    />
                    <textarea
                      value={line.details || ""}
                      onChange={(e) => updateLine(line.id, { details: e.target.value })}
                      placeholder="More details / specs…"
                      rows={2}
                      className="w-full rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm text-white/80"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-[10px] text-white/40">
                        Qty
                        <input
                          type="number"
                          min={0}
                          value={line.qty}
                          onChange={(e) =>
                            updateLine(line.id, { qty: Number(e.target.value) })
                          }
                          className="mt-0.5 w-full rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm"
                        />
                      </label>
                      <label className="text-[10px] text-white/40">
                        Unit price
                        <input
                          type="number"
                          min={0}
                          value={line.unitPrice}
                          onChange={(e) =>
                            updateLine(line.id, { unitPrice: Number(e.target.value) })
                          }
                          className="mt-0.5 w-full rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm"
                        />
                      </label>
                    </div>
                    {type === "quotation" && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <label className="flex items-center gap-2 text-xs text-white/70">
                          <input
                            type="checkbox"
                            checked={!!line.isOption}
                            onChange={(e) =>
                              updateLine(line.id, {
                                isOption: e.target.checked,
                                optionLabel: e.target.checked
                                  ? line.optionLabel || ""
                                  : undefined,
                              })
                            }
                          />
                          Option (not in total)
                        </label>
                        {line.isOption && (
                          <input
                            value={line.optionLabel || ""}
                            onChange={(e) =>
                              updateLine(line.id, { optionLabel: e.target.value })
                            }
                            placeholder="A / B / C"
                            className="w-16 rounded-lg bg-black/40 border border-white/10 px-2 py-1 text-xs text-white"
                          />
                        )}
                        {!line.isOption && (
                          <span className="text-[10px] text-emerald-300/80">In total</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {type !== "cash_sale" && (
              <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
                <h2 className="text-sm font-semibold text-indigo-200">Payment (optional)</h2>
                <label className="text-xs text-white/50 block">
                  Payment terms
                  <input
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                  />
                </label>
                <div className="grid sm:grid-cols-3 gap-3">
                  <label className="text-xs text-white/50">
                    Bank
                    <input
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-white/50">
                    Account name
                    <input
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-white/50">
                    Account number
                    <input
                      value={bankAccountNumber}
                      onChange={(e) => setBankAccountNumber(e.target.value)}
                      className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h2 className="text-sm font-semibold text-indigo-200 mb-2">Terms & notes</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-white"
              />
            </section>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sticky top-4">
              <p className="text-xs uppercase tracking-wide text-white/40">Total</p>
              <p className="mt-2 text-3xl font-bold tabular-nums" style={{ color: "#a5b4fc" }}>
                {formatKes(totals.total)}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-white/60">
                <li className="flex justify-between">
                  <span>Subtotal (billable)</span>
                  <span>{formatKes(totals.sub)}</span>
                </li>
                {includeVat && (
                  <li className="flex justify-between">
                    <span>VAT 16%</span>
                    <span>{formatKes(totals.vat)}</span>
                  </li>
                )}
                {type === "quotation" && (
                  <li className="text-[11px] text-white/40 pt-1">
                    Option lines are excluded from this total. Invoice only the chosen option later.
                  </li>
                )}
              </ul>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setPreview(true)}
                  className="rounded-xl border border-white/20 py-2.5 text-sm font-medium"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => saveDocument()}
                  disabled={lines.length === 0 || saving}
                  className="rounded-xl border border-[#5046E5]/50 text-indigo-100 py-2.5 text-sm font-semibold disabled:opacity-40"
                >
                  {saving ? "Saving…" : editingId ? "Save changes" : "Save to database"}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={lines.length === 0 || saving}
                  className="rounded-xl bg-[#5046E5] text-white py-2.5 text-sm font-bold disabled:opacity-40"
                >
                  Save & Print
                </button>
              </div>
              {saveMsg && (
                <p className="mt-3 text-xs text-indigo-200/90 leading-relaxed">{saveMsg}</p>
              )}
            </div>

            {/* Saved documents */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-semibold text-indigo-200">Saved documents</h2>
                <button
                  type="button"
                  onClick={loadSavedDocs}
                  className="text-[11px] text-white/50 hover:text-white/80"
                >
                  Refresh
                </button>
              </div>
              {listHint && (
                <p className="text-[11px] text-amber-200/80 mb-2 leading-relaxed">{listHint}</p>
              )}
              {savedDocs.length === 0 ? (
                <p className="text-xs text-white/40">No saved documents yet.</p>
              ) : (
                <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {savedDocs.map((s) => (
                    <li
                      key={s.id}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs flex items-start justify-between gap-2"
                    >
                      <button
                        type="button"
                        className="text-left min-w-0 flex-1"
                        onClick={() => openSaved(s.id)}
                      >
                        <span className="font-semibold text-white/90">{s.doc_number}</span>
                        <span className="text-white/40"> · {s.doc_type}</span>
                        {editingId === s.id && (
                          <span className="ml-1 text-[10px] text-indigo-300">· editing</span>
                        )}
                        <span className="block text-white/50 truncate">
                          {s.customer?.name || "—"} ·{" "}
                          {s.total != null
                            ? formatKes(Number(s.total))
                            : ""}
                        </span>
                        <span className="block text-[10px] text-indigo-300/80 mt-0.5">Click to edit / reprint</span>
                      </button>
                      <button
                        type="button"
                        className="text-red-300/80 shrink-0"
                        onClick={() => deleteSaved(s.id, s.doc_number)}
                      >
                        Del
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {preview && (
        <div
          className="preview-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreview(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-preview-title"
            className="preview-modal-panel flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-100 shadow-2xl"
          >
            <div className="print:hidden flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
              <div>
                <h2 id="document-preview-title" className="font-semibold text-slate-900">
                  {doc.number || "Document preview"}
                </h2>
                <p className="text-xs capitalize text-slate-500">{doc.type.replace("_", " ")}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="rounded-lg bg-[#5046E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338ca]"
                >
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="min-h-0 overflow-y-auto py-4 print:overflow-visible print:py-0">
              <div className="mx-auto max-w-[210mm] bg-white shadow-sm">
                <CommercialDocPrint doc={doc} />
              </div>
            </div>
          </section>
        </div>
      )}

      <style jsx global>{`
        @page {
          size: A4;
          margin: 12mm 10mm 18mm;

          @bottom-center {
            content: "${COMPANY.tagline} · Generated by ${COMPANY.legalName} · ${COMPANY.web}";
            color: #94a3b8;
            font-family: Arial, sans-serif;
            font-size: 8pt;
            line-height: 1.2;
            text-align: center;
            vertical-align: bottom;
            padding-bottom: 4mm;
            white-space: nowrap;
          }
        }

        @media print {
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body * {
            visibility: hidden;
          }
          #getaxe-print-doc,
          #getaxe-print-doc * {
            visibility: visible;
          }
          #getaxe-print-doc {
            position: static !important;
            width: 100%;
            background: #ffffff !important;
          }
          .document-print-footer {
            display: none !important;
          }
          .preview-modal {
            position: static !important;
            display: block !important;
            overflow: visible !important;
            background: #ffffff !important;
            padding: 0 !important;
          }
          .preview-modal-panel {
            display: block !important;
            max-height: none !important;
            overflow: visible !important;
            border-radius: 0 !important;
            box-shadow: none !important;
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
