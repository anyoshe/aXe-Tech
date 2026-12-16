import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { requireAdminSession } from "@/lib/require-admin";
import type { CommercialDocument, DocLine, DocType } from "@/lib/documents";

type Ctx = { params: Promise<{ id: string }> };

function rowToDoc(row: Record<string, unknown>): CommercialDocument {
  return {
    type: row.doc_type as DocType,
    number: String(row.doc_number),
    date: String(row.doc_date).slice(0, 10),
    validUntil: (row.valid_until as string) || undefined,
    customer: (row.customer as CommercialDocument["customer"]) || { name: "" },
    lines: (row.lines as DocLine[]) || [],
    notes: (row.notes as string) || undefined,
    paymentMethod: (row.payment_method as string) || undefined,
    amountPaid:
      row.amount_paid != null ? Number(row.amount_paid) : undefined,
    includeVat: !!row.include_vat,
    vatRate: row.vat_rate != null ? Number(row.vat_rate) : 0.16,
    paymentTerms: (row.payment_terms as string) || undefined,
    bankName: (row.bank_name as string) || undefined,
    bankAccountName: (row.bank_account_name as string) || undefined,
    bankAccountNumber: (row.bank_account_number as string) || undefined,
  };
}

export async function GET(_req: NextRequest, ctx: Ctx) {
  const auth = await requireAdminSession();
  if (auth.error) return auth.error;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }
  const { id } = await ctx.params;
  const sb = getSupabaseAdmin();
  const { data, error } = await sb.from("commercial_documents").select("*").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ row: data, document: rowToDoc(data) });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const auth = await requireAdminSession();
  if (auth.error) return auth.error;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }
  const { id } = await ctx.params;
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("commercial_documents").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
