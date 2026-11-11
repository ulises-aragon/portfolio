import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** A card or planet with `external: true` opens its repository or site; every other one opens its own page. */
export const isExternal = (p: Project) => p.data.external && Boolean(p.data.repo || p.data.live);
export const workHref = (p: Project) => (isExternal(p) ? (p.data.live ?? p.data.repo)! : `/work/${p.id}/`);

/** Published projects grouped under their tabs, both in their `order`. Empty tabs are left out. */
export async function getWorkByTab() {
  const [tabs, projects] = await Promise.all([
    getCollection('tabs'),
    getCollection('projects', (p) => !p.data.draft),
  ]);
  return tabs
    .sort((a, b) => a.data.order - b.data.order)
    .map((tab) => ({
      id: tab.id,
      label: tab.data.label,
      items: projects.filter((p) => p.data.tab.id === tab.id).sort((a, b) => a.data.order - b.data.order),
    }))
    .filter((t) => t.items.length > 0);
}

/** The YouTube id of a youtu.be or youtube.com link, if it is one. */
export function youtubeId(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}
