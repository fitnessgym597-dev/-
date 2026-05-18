-- ================================================================
-- جمال هول — Supabase Database Schema
-- ================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Auth (built-in Supabase auth, nothing to create) ──────────────

-- ── Products ───────────────────────────────────────────────────────
create table products (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  category      text not null,
  purchase_price numeric(10,2) not null,
  selling_price  numeric(10,2) not null,
  stock          integer not null default 0,
  supplier       text,
  alert_at       integer default 10,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- ── Customers ──────────────────────────────────────────────────────
create table customers (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  phone      text,
  created_at timestamptz default now()
);

-- ── Sales Orders ───────────────────────────────────────────────────
create table orders (
  id             uuid primary key default uuid_generate_v4(),
  customer_id    uuid references customers(id),
  customer_name  text,           -- denormalized for speed
  customer_phone text,
  shipping_cost  numeric(10,2) default 0,
  payment_method text check (payment_method in ('نقدي','فودافون كاش','إنستاباي','تحويل بنكي')),
  status         text default 'معلق' check (status in ('معلق','تم الشحن','تم التوصيل','مرتجع','ملغي')),
  order_date     date default current_date,
  notes          text,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- ── Order Items ────────────────────────────────────────────────────
create table order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid references orders(id) on delete cascade,
  product_id  uuid references products(id),
  product_name text,              -- denormalized snapshot
  qty         integer not null,
  unit_price  numeric(10,2) not null,
  created_at  timestamptz default now()
);

-- ── Expenses ───────────────────────────────────────────────────────
create table expenses (
  id         uuid primary key default uuid_generate_v4(),
  type       text check (type in ('إعلانات','شحن','تغليف','نقل','متنوع')),
  amount     numeric(10,2) not null,
  note       text,
  expense_date date default current_date,
  created_at timestamptz default now()
);

-- ── Vodafone Cash Transactions ─────────────────────────────────────
create table vodafone_transactions (
  id           uuid primary key default uuid_generate_v4(),
  type         text check (type in ('وارد','صادر')),
  amount       numeric(10,2) not null,
  from_to      text,              -- sender or recipient name
  note         text,
  order_id     uuid references orders(id) on delete set null,
  tx_date      date default current_date,
  created_at   timestamptz default now()
);

-- ── Returns ────────────────────────────────────────────────────────
create table returns (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid references orders(id),
  customer_name text,
  product_name  text,
  qty         integer not null,
  reason      text,
  loss        numeric(10,2) default 0,
  return_date date default current_date,
  created_at  timestamptz default now()
);

-- ================================================================
-- VIEWS (for dashboard analytics)
-- ================================================================

-- Monthly Sales Summary
create or replace view monthly_summary as
select
  date_trunc('month', order_date) as month,
  sum(oi.qty * oi.unit_price) + sum(o.shipping_cost) as total_sales,
  count(distinct o.id) as order_count
from orders o
join order_items oi on oi.order_id = o.id
where o.status not in ('مرتجع','ملغي')
group by 1
order by 1;

-- Product Profit Report
create or replace view product_profit as
select
  p.id,
  p.name,
  p.category,
  p.stock,
  sum(oi.qty) as total_sold,
  sum(oi.qty * oi.unit_price) as total_revenue,
  sum(oi.qty * p.purchase_price) as total_cost,
  sum(oi.qty * (oi.unit_price - p.purchase_price)) as gross_profit
from products p
left join order_items oi on oi.product_id = p.id
left join orders o on o.id = oi.order_id and o.status not in ('مرتجع','ملغي')
group by p.id, p.name, p.category, p.stock;

-- Low Stock Alert View
create or replace view low_stock as
select * from products where stock <= alert_at;

-- ================================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================================
alter table products               enable row level security;
alter table orders                 enable row level security;
alter table order_items            enable row level security;
alter table expenses               enable row level security;
alter table vodafone_transactions  enable row level security;
alter table returns                enable row level security;
alter table customers              enable row level security;

-- Allow authenticated users full access (single-tenant app)
create policy "auth_all" on products               for all using (auth.role() = 'authenticated');
create policy "auth_all" on orders                 for all using (auth.role() = 'authenticated');
create policy "auth_all" on order_items            for all using (auth.role() = 'authenticated');
create policy "auth_all" on expenses               for all using (auth.role() = 'authenticated');
create policy "auth_all" on vodafone_transactions  for all using (auth.role() = 'authenticated');
create policy "auth_all" on returns                for all using (auth.role() = 'authenticated');
create policy "auth_all" on customers              for all using (auth.role() = 'authenticated');

-- ================================================================
-- TRIGGERS — auto-update updated_at
-- ================================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_products_updated before update on products for each row execute function set_updated_at();
create trigger trg_orders_updated   before update on orders   for each row execute function set_updated_at();

-- ================================================================
-- INDEXES
-- ================================================================
create index idx_orders_status    on orders(status);
create index idx_orders_date      on orders(order_date);
create index idx_order_items_order on order_items(order_id);
create index idx_order_items_product on order_items(product_id);
create index idx_expenses_type    on expenses(type);
create index idx_vodafone_type    on vodafone_transactions(type);
