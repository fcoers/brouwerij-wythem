// Vaste gegevens en teksten van de site. Teksten in de stijl van Frits: kort, feitelijk, geen beeldspraak.
import videosData from './videos.json';

export const SITE = {
  naam: 'Hobbybrouwerij Wythem',
  url: 'https://brouwerij-wythem.nl/',
  youtube: 'https://www.youtube.com/@brouwerijwythem',
  instagram: 'https://www.instagram.com/brouwerij_wythem/',
  facebook: 'https://www.facebook.com/brouwerijwythem/',
  coco: 'https://coco-craftbeers.nl/',
} as const;

export interface Video {
  id: string;
  titel: string;
  datum: string | null;
  duurSeconden: number | null;
  beschrijving: string;
  breedtes: number[];
}

export const VIDEOS: Video[] = videosData.videos;

export const datumNL = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')) : '';

export const duur = (s: number | null) => (s == null ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
export const duurVoluit = (s: number | null) => {
  if (s == null) return '';
  const m = Math.floor(s / 60), r = s % 60;
  return [m ? `${m} ${m === 1 ? 'minuut' : 'minuten'}` : '', r ? `${r} seconden` : ''].filter(Boolean).join(' en ');
};
