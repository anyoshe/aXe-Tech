-- Commercial documents: quotations, invoices, cash sales
-- Run in Supabase SQL Editor

create table if not exists public.commercial_documents (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null check (doc_type in ('quotation', 'invoice', 'cash_sale')),
  doc_number text not null,
  doc_date date not null default current_date,
  valid_until text,
  customer jsonb not null default '{}'::jsonb,
  lines jsonb not null default '[]'::jsonb,
  notes text,
  payment_method text,
  amount_paid numeric(14, 2),
  include_vat boolean not null default false,
  vat_rate numeric(6, 4) default 0.16,
  payment_terms text,
  bank_name text,
  bank_account_name text,
  bank_account_number text,
  subtotal numeric(14, 2) not null default 0,
  vat_amount numeric(14, 2) not null default 0,
  total numeric(14, 2) not null default 0,
  status text not null default 'saved'
    check (status in ('saved', 'sent', 'accepted', 'cancelled')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists commercial_documents_doc_number_uidx
  on public.commercial_documents (doc_number);

create index if not exists commercial_documents_type_date_idx
  on public.commercial_documents (doc_type, doc_date desc);

create index if not exists commercial_documents_created_at_idx
  on public.commercial_documents (created_at desc);

alter table public.commercial_documents enable row level security;

-- No public access; API uses service role
drop policy if exists "No public commercial documents" on public.commercial_documents;

comment on table public.commercial_documents is 'Saved GetAxe quotations, invoices and cash sales from /admin/documents';
