// Transforme le texte brut d'un article (paragraph_1 puis paragraph_2) en blocs structurés :
// intertitres (H2), paragraphes et listes. Les articles sont saisis dans l'admin
// sans mise en forme : un intertitre y est une ligne courte sans point final ou
// terminée par « ... », une puce commence par « • » ou « - », et une vidéo est une ligne
// seule : [vidéo : légende](/videos/fichier.mp4) (l'image d'aperçu est le même nom en .jpg).

export type Block =
  | { type: 'lead'; text: string }
  | { type: 'h2'; text: string; id: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'video'; src: string; poster?: string; caption: string };

const VIDEO = /^\[(?:vid[ée]o)\s*:?\s*([^\]]*)\]\(((?:\/|https?:\/\/)\S+\.(?:mp4|webm))\)$|^((?:https?:\/\/|\/)\S+\.(?:mp4|webm))$/i;

// Image d'aperçu d'une vidéo du site : même nom, en .jpg
export const videoPoster = (src: string) => (src.startsWith('/videos/') ? src.replace(/\.(mp4|webm)$/i, '.jpg') : undefined);

const BULLET = /^\s*(?:[•\-–*·▪►✔✅👉]|\d+[.)])\s+/u;

function slugify(t: string) {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

function looksLikeHeading(t: string) {
  const words = t.split(/\s+/).length;
  if (words < 2 || t.length > 110) return false;
  if (/^sources?\s*:/i.test(t)) return false; // « source : … » reste une mention, pas un intertitre
  if (/(\.\.\.|…)$/.test(t)) return true; // « Le cerveau TDAH et le filtre verbal... »
  if (/\?$/.test(t)) return t.length <= 90; // « Comment l'aider ? »
  // « Bienvenue, Françoise ! 💙 » : la ponctuation finale se lit avant les émojis
  const bare = t.replace(/[\s\p{Extended_Pictographic}\u{FE0F}\u{200D}]+$/u, '');
  return !/[.!:;,]$/.test(bare) && t.length <= 80;
}

function tidyHeading(t: string) {
  let h = t
    .replace(/[\p{Extended_Pictographic}⤴⤵️‼]/gu, '')
    .replace(/\s*(\.\.\.|…)$/, '')
    .trim();
  // « TROUBLES DE L'OPPOSITION » -> « Troubles de l'opposition »
  if (h === h.toUpperCase() && /[A-ZÀ-Ý]/.test(h)) h = h.charAt(0) + h.slice(1).toLowerCase();
  return h;
}

export function parseArticle(raw: string): Block[] {
  const lines = (raw || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    // Les séparateurs « --- » ou « ⸻ » des publications Facebook deviennent des respirations
    .map((l) => (/^(?:[-–—_*=~\s]{3,}|[⸻—\s]+)$/.test(l) ? '' : l));
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const l of lines) {
    if (!l) {
      if (cur.length) groups.push(cur);
      cur = [];
    } else cur.push(l);
  }
  if (cur.length) groups.push(cur);

  const blocks: Block[] = [];
  const used = new Set<string>();
  for (const g of groups) {
    let para: string[] = [];
    let items: string[] = [];
    const flushP = () => {
      if (!para.length) return;
      const text = para.join(' ');
      if (para.length === 1 && looksLikeHeading(text)) {
        if (blocks.length === 0) blocks.push({ type: 'lead', text: tidyHeading(text) });
        else {
          const h = tidyHeading(text);
          let id = slugify(h) || 'partie';
          while (used.has(id)) id += '-2';
          used.add(id);
          blocks.push({ type: 'h2', text: h, id });
        }
      } else blocks.push({ type: 'p', text });
      para = [];
    };
    const flushL = () => {
      if (items.length) blocks.push({ type: 'ul', items });
      items = [];
    };
    for (const l of g) {
      const v = l.match(VIDEO);
      if (v) {
        flushP();
        flushL();
        const src = v[2] || v[3];
        blocks.push({ type: 'video', src, poster: videoPoster(src), caption: (v[1] || '').trim() });
      } else if (BULLET.test(l)) {
        flushP();
        items.push(l.replace(BULLET, ''));
      } else {
        flushL();
        para.push(l);
      }
    }
    flushP();
    flushL();
  }
  return blocks;
}

// Texte complet d'un article : introduction (paragraph_1) puis développement (paragraph_2)
export function articleText(a: { paragraph_1?: string | null; paragraph_2?: string | null }) {
  return [a.paragraph_1, a.paragraph_2].filter((t) => t && t.trim()).join('\n\n');
}

export function wordCount(raw: string) {
  return (raw || '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

// Liens dans le texte : [texte du lien](/articles/dys) ou [texte](https://...)
export const INLINE_LINK = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]+)\)/g;

export function readingMinutes(raw: string) {
  return Math.max(1, Math.round(wordCount(raw) / 200));
}
