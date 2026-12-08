create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null,
  price numeric(10,2) not null check (price >= 0),
  image_url text not null default '',
  is_vegetarian boolean not null default true,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  table_number integer not null check (table_number > 0),
  customer_name text not null default 'Guest',
  notes text not null default '',
  total_amount numeric(10,2) not null check (total_amount >= 0),
  status text not null default 'new'
    check (status in ('new','accepted','preparing','ready','served','bill_requested','billed','paid','rejected')),
  prep_minutes integer,
  payment_method text check (payment_method in ('cash','upi')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0)
);

-- Backend uses the server-only Supabase secret key. Do not expose it to browsers.
-- Disable direct anonymous table access by enabling RLS and creating no anon policies.
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Sample menu. Replace or edit these from Supabase Table Editor.
insert into public.menu_items(name,description,category,price,image_url,is_vegetarian)
values
('Veg Fried Rice','Fresh vegetables tossed with seasoned rice.','Chinese',140,'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=900',true),
('Chicken Biryani','Aromatic rice cooked with spiced chicken.','Biryani',220,'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=900',false),
('Paneer Butter Masala','Paneer in creamy tomato gravy.','Veg',190,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=900',true),
('Chicken 65','Crispy chicken starter.','Starters',180,'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=900',false)
on conflict do nothing;
