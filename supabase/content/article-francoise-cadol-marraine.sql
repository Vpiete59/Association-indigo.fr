-- Article « Françoise Cadol devient la marraine de l'Association Indigo » (24/12/2026)
-- À exécuter dans Supabase > SQL Editor, APRÈS la mise en ligne du code (la vidéo est dans le site).
-- Le texte est celui du post de l'association, sans ajout. Relancer l'exécution ne crée pas de doublon.
-- Ajoute aussi l'option « Épingler sur l'accueil » et épingle cet article.

alter table articles add column if not exists pinned boolean not null default false;
update articles set pinned = false where pinned and slug <> 'francoise-cadol-marraine-association-indigo';

insert into articles (slug, title, subtitle, category, image_url, poster_image_url, paragraph_1, paragraph_2, meta_description, meta_keywords, published, pinned)
values (
  $indigo$francoise-cadol-marraine-association-indigo$indigo$,
  $indigo$Françoise Cadol devient la marraine de l'Association Indigo$indigo$,
  '',
  'Autre',
  $indigo$https://association-indigo.fr/videos/francoise-cadol-marraine-carte.jpg$indigo$,
  '',
  $indigo$💙 Une belle nouvelle pour l'Association Indigo ! 💙

C'est avec une immense joie et beaucoup de fierté que nous vous annonçons que Françoise Cadol devient la marraine de notre Association Indigo ! 🌸

[vidéo](/videos/francoise-cadol-marraine.mp4)

Son engagement à nos côtés est un véritable cadeau et une belle reconnaissance de nos valeurs, de nos actions et de notre combat pour accompagner les enfants atypiques et soutenir leurs parents.

Nous souhaitons lui adresser un immense merci pour sa confiance, sa générosité de cœur et son engagement auprès de notre association.

Parce que chaque nuance compte, chaque lumière mérite d'être révélée… et ensemble, nous pouvons faire briller encore plus de belles lumières. ✨

Bienvenue dans la famille Indigo, Françoise ! 💙

Avec toute notre gratitude,
L'équipe de l'Association Indigo 🦋$indigo$,
  '',
  $indigo$C'est avec une immense joie et beaucoup de fierté que nous vous annonçons que Françoise Cadol devient la marraine de notre Association Indigo !$indigo$,
  $indigo$associationindigo, françoisecadol, laracroft, marraineassociation, TND, enfantsatypiques, gratitude$indigo$,
  true,
  true
)
on conflict (slug) do update set
  title = excluded.title,
  image_url = excluded.image_url,
  paragraph_1 = excluded.paragraph_1,
  meta_description = excluded.meta_description,
  meta_keywords = excluded.meta_keywords,
  published = true,
  pinned = true,
  updated_at = now();
