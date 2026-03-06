# Setup Plan: Antigravity E-commerce

Este plano detalha a inicialização do projeto **Antigravity**, migrando o sistema legado do Excel para uma arquitetura moderna Next.js + Supabase.

## Overview
- **Project Type:** WEB (Next.js App Router)
- **Infrastructure:** Supabase (DB/Auth/Functions), Vercel (Hosting), Stripe (Payments)
- **Key Link:** `sku` field from legacy Excel.

## File Structure (Next.js App Router)

```text
/
├── app/                    # App Router
│   ├── (admin)/            # Admin Dashboard (Group)
│   │   ├── dashboard/      # Main Admin View
│   │   ├── inventory/      # Stock Management
│   │   └── settings/       # System Settings
│   ├── (storefront)/       # Public Store (Group)
│   │   ├── products/       # [id] - Product Detail
│   │   ├── cart/           # Shopping Cart
│   │   └── checkout/       # Checkout Flow
│   ├── api/                # Route Handlers (Serverless)
│   │   ├── checkout/       # Stripe Checkout Sessions
│   │   ├── shipping/
│   │   └── webhooks/       # Stripe Webhooks (Stock Update Trigger)
│   ├── layout.tsx          # Root Layout
│   └── page.tsx            # Landing Page
├── components/             # Reusable UI Components
├── hooks/                  # Custom React Hooks
├── lib/                    # Shared Utilities
│   ├── stripe.ts           # Stripe Client Init
│   └── supabase.ts         # Supabase Client
├── supabase/               # SQL Migrations and Types
└── types/                  # TypeScript Definitions
```

## SQL Schema (Supabase / PostgreSQL)

```sql
-- Enable Extensions
create extension if not exists "uuid-ossp";

-- 1. Tables
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  sku text unique not null, -- Linking key with Excel
  name text not null,
  description text,
  category text,
  price numeric(10,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.product_variants (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  attribute_name text not null, -- e.g., 'Tamanho'
  attribute_value text not null, -- e.g., 'G'
  stock_quantity int default 0 not null check (stock_quantity >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  customer_id uuid references auth.users(id),
  status text not null default 'pending',
  total_amount numeric(10,2) not null,
  payment_method text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.inventory_log (
  id uuid default uuid_generate_v4() primary key,
  variant_id uuid references public.product_variants(id) on delete cascade not null,
  change_amount int not null,
  reason text, -- 'sale', 'restock', 'return'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Indexes for Performance
create index idx_products_sku on public.products(sku);
create index idx_variants_product on public.product_variants(product_id);

-- 3. Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;

-- Policies (Basic)
create policy "Public products are viewable by everyone" on public.products
  for select using (true);

create policy "Users can view their own orders" on public.orders
  for select using (auth.uid() = customer_id);

-- 4. Atomic Inventory Update Function (RPC)
create or replace function public.decrement_stock(p_variant_id uuid, p_amount int)
returns void as $$
begin
  update public.product_variants
  set stock_quantity = stock_quantity - p_amount
  where id = p_variant_id and stock_quantity >= p_amount;
  
  if not found then
    raise exception 'Estoque insuficiente ou variante não encontrada';
  end if;

  insert into public.inventory_log (variant_id, change_amount, reason)
  values (p_variant_id, -p_amount, 'sale');
end;
$$ language plpgsql;
```

## Task Breakdown

### Phase 1: Foundation
- **Task ID:** F-001
- **Name:** Supabase Local Init & Schema
- **Agent:** `database-architect`
- **Skill:** `database-design`
- **Output:** `supabase/migrations/` structure.

### Phase 2: Core Web
- **Task ID:** CW-001
- **Name:** Next.js App Router Scaffolding
- **Agent:** `frontend-specialist`
- **Skill:** `nextjs-react-expert`
- **Output:** Working layout and basic routes.

## Phase X: Verification
- [ ] Run `npm run lint`
- [ ] Execute `security_scan.py`
- [ ] Verify `decrement_stock` function with test data
