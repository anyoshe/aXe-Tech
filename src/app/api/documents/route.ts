import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { requireAdminSession } from "@/lib/require-admin";
import { docTotals, type CommercialDocument, type DocType } from "@/lib/documents";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.error) return auth.error;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured", documents: [] }, { status: 503 });
  }

  const type = req.nextUrl.searchParams.get("type");
  const sb = getSupabaseAdmin();
  let q = sb
    .from("commercial_documents")
    .select(
      "id, doc_type, doc_number, doc_date, customer, total, subtotal, status, created_at, updated_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (type && ["quotation", "invoice", "cash_sale"].includes(type)) {
    q = q.eq("doc_type", type);
  }

  const { data, error } = await q;
  if (error) {
    if (error.message?.includes("commercial_documents") || error.code === "42P01") {
      return NextResponse.json({
        documents: [],
        hint: "Run supabase/commercial-documents.sql in the Supabase SQL Editor",
      });
    }
    return NextResponse.json({ error: error.message, documents: [] }, { status: 500 });
  }
  return NextResponse.json({ documents: data || [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (auth.error) return auth.error;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = await req.json();
  const doc = body.document as CommercialDocument | undefined;
  if (!doc?.number || !doc?.type || !Array.isArray(doc.lines)) {
    return NextResponse.json({ error: "Invalid document payload" }, { status: 400 });
  }
  if (doc.lines.length === 0) {
    return NextResponse.json({ error: "Document must have at least one line" }, { status: 400 });
  }

  const totals = docTotals(doc);
  const sb = getSupabaseAdmin();

  const row = {
    doc_type: doc.type as DocType,
    doc_number: doc.number,
    doc_date: doc.date || new Date().toISOString().slice(0, 10),
    valid_until: doc.validUntil || null,
    customer: doc.customer || {},
    lines: doc.lines,
    notes: doc.notes || null,
    payment_method: doc.paymentMethod || null,
    amount_paid: doc.amountPaid ?? null,
    include_vat: !!doc.includeVat,
    vat_rate: doc.vatRate ?? 0.16,
    payment_terms: doc.paymentTerms || null,
    bank_name: doc.bankName || null,
    bank_account_name: doc.bankAccountName || null,
    bank_account_number: doc.bankAccountNumber || null,
    subtotal: totals.sub,
    vat_amount: totals.vat,
    total: totals.total,
    status: body.status || "saved",
    created_by: auth.session?.user?.email || null,
    updated_at: new Date().toISOString(),
  };

  // Upsert by doc_number so re-saving the same number updates
  const { data: existing } = await sb
    .from("commercial_documents")
    .select("id")
    .eq("doc_number", doc.number)
    .maybeSingle();

  if (existing?.id) {
    const { data, error } = await sb
      .from("commercial_documents")
      .update(row)
      .eq("id", existing.id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ document: data, saved: true, updated: true });
  }

  const { data, error } = await sb.from("commercial_documents").insert(row).select().single();
  if (error) {
    if (error.message?.includes("commercial_documents") || error.code === "42P01") {
      return NextResponse.json(
        {
          error: "Table missing. Run supabase/commercial-documents.sql in Supabase SQL Editor.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ document: data, saved: true, updated: false }, { status: 201 });
}
