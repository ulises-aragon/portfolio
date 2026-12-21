import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { site } from '../data/site';
import { langOf, localePath } from '../i18n/ui';

export type Project = CollectionEntry<'projects'>;
export type LocalProject = Project & { text: Project | CollectionEntry<'projectsEs'> };

export const isExternal = (p: Project) => p.data.external && Boolean(p.data.repo || p.data.live);
export const workHref = (p: Project, lang?: string) =>
  isExternal(p) ? (p.data.live ?? p.data.repo)! : localePath(lang, `/work/${p.id}/`);

export async function localize(p: Project, lang?: string): Promise<LocalProject> {
  if (langOf(lang) !== 'es') return { ...p, text: p };
  const es = await getEntry('projectsEs', p.id);
  if (!es) return { ...p, text: p };
  const t = es.data;
  return {
    ...p,
    data: {
      ...p.data,
      title: t.title ?? p.data.title,
      summary: t.summary ?? p.data.summary,
      coverAlt: t.coverAlt ?? p.data.coverAlt,
      tags: t.tags ?? p.data.tags,
      media: p.data.media.map((m, i) => ({
        ...m,
        alt: t.media?.[i]?.alt ?? m.alt,
        caption: t.media?.[i]?.caption ?? m.caption,
      })),
    },
    text: es.body?.trim() ? es : p,
  };
}

export async function getWorkByTab(lang?: string) {
  const [tabs, projects] = await Promise.all([
    getCollection('tabs'),
    getCollection('projects', (p) => !p.data.draft),
  ]);
  const local = await Promise.all(projects.map((p) => localize(p, lang)));
  return tabs
    .sort((a, b) => a.data.order - b.data.order)
    .map((tab) => ({
      id: tab.id,
      label: langOf(lang) === 'es' ? (tab.data.labelEs ?? tab.data.label) : tab.data.label,
      items: local.filter((p) => p.data.tab.id === tab.id).sort((a, b) => a.data.order - b.data.order),
    }))
    .filter((t) => t.items.length > 0);
}

/** The YouTube id of a youtu.be or youtube.com link, if it is one. */
export function youtubeId(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** A media path as written in a project: full links and /public paths stay as they are, anything else is in the R2 bucket. */
export function mediaUrl(src: string): string;
export function mediaUrl(src?: string): string | undefined;
export function mediaUrl(src?: string) {
  if (!src) return src;
  return /^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `${site.media}/${src}`;
}

const VIDEO = /\.(mp4|webm|mov|m4v)$/i;

/** A project's media list with full links, and whether each item is a video or an image (GIFs are images). */
export function projectMedia(p: Project) {
  return p.data.media.map((m) => ({
    ...m,
    src: mediaUrl(m.src),
    poster: mediaUrl(m.poster),
    isVideo: VIDEO.test(m.src.split('?')[0]),
    mime: m.src.split('?')[0].toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4',
  }));
}
