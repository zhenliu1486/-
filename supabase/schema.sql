-- F22 社区 · Supabase 数据表参考
-- 与前端数据模型对齐；迁移时按实际 SDK 调用调整字段名。

-- 用户资料（auth.users 之外的扩展资料表）
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null default '访客',
  phone text default '',
  bio text default '',
  color text default '#8a8277',
  created_at timestamptz default now()
);

-- 作品
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text default '',
  category text not null,
  tags text[] default '{}',
  location text default '',
  image_url text not null,
  status text not null default 'published',
  created_at timestamptz default now()
);

-- 评论
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

-- 点赞
create table if not exists public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);

-- 收藏
create table if not exists public.favorites (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);

-- 行级权限（示例：作品公开可读；仅本人可写自己的内容）
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.favorites enable row level security;

create policy "posts are public" on public.posts for select using (true);
create policy "author inserts own post" on public.posts for insert with check (auth.uid() = author_id);

create policy "comments are public" on public.comments for select using (true);
create policy "author inserts own comment" on public.comments for insert with check (auth.uid() = author_id);

create policy "likes are public" on public.likes for select using (true);
create policy "user toggles own like" on public.likes for insert with check (auth.uid() = user_id);
create policy "user removes own like" on public.likes for delete using (auth.uid() = user_id);

create policy "favorites are public" on public.favorites for select using (true);
create policy "user toggles own favorite" on public.favorites for insert with check (auth.uid() = user_id);
create policy "user removes own favorite" on public.favorites for delete using (auth.uid() = user_id);
