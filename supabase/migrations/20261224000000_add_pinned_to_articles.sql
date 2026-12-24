-- Article mis en avant sur l'accueil (« À la une »). Un seul à la fois : l'admin détache les autres.
alter table articles add column if not exists pinned boolean not null default false;
