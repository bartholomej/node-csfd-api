import type { HTMLElement } from 'node-html-parser';
import { NodeType } from 'node-html-parser';
import type { CSFDCreatorRole, CSFDCreatorScreening, CSFDFilmography } from '../dto/creator';
import type { CSFDColorRating, CSFDFilmTypes } from '../dto/global';
import type { CSFDColors } from '../dto/user-ratings';
import { addProtocol, parseColor, parseDate, parseFilmType, parseIdFromUrl } from './global.helper';

const getCreatorColorRating = (el: HTMLElement | null): CSFDColorRating => {
  const classes: string[] = el?.classNames.split(' ') ?? [];
  const last = classes[classes.length - 1] as CSFDColors | undefined;
  return parseColor(last);
};

export const getCreatorId = (url: string | null | undefined): number | null => {
  return url ? parseIdFromUrl(url) : null;
};

export const getCreatorName = (el: HTMLElement | null): string | null => {
  const h1 = el?.querySelector('h1');
  return h1?.text.trim() ?? null;
};

export const getCreatorBirthdayInfo = (
  el: HTMLElement | null
): { birthday: string | null; age: number; birthPlace: string } => {
  const infoBlock = el?.querySelector('.creator-profile-details p');
  const text = infoBlock?.innerHTML.trim();
  const birthPlaceRow = infoBlock?.querySelector('.info-place')?.text.trim();
  const ageRow = infoBlock?.querySelector('.info')?.text.trim();

  let birthday: string | null = null;

  if (text) {
    const parts = text.split('\n');
    const birthdayRow = parts.find((x) => x.includes('nar.'));
    birthday = birthdayRow ? parseDate(parseBirthday(birthdayRow)) : null;
  }

  const age = ageRow ? +parseAge(ageRow) : null;
  const birthPlace = birthPlaceRow ? parseBirthPlace(birthPlaceRow) : '';
  return { birthday, age, birthPlace };
};

export const getCreatorBio = (el: HTMLElement | null): string | null => {
  const p = el?.querySelector('.article-content p');
  const first = p?.text?.trim().split('\n')[0]?.trim();
  return first || null;
};

export const getCreatorPhoto = (el: HTMLElement | null): string | null => {
  const src = el?.querySelector('img')?.getAttribute('src');
  return src ? addProtocol(src) : null;
};

const parseBirthday = (text: string): string => text.replace(/nar\./g, '').trim();

const parseAge = (text: string): number | null => {
  const digits = text.replace(/[^\d]/g, '');
  return digits ? Number(digits) : null;
};

const parseBirthPlace = (text: string): string => text.trim().replace(/<br>/g, '').trim();

// "a.z." is abbreviated, its title says "archivní záběry"
const getCreatorFilmNotes = (info: HTMLElement | null): string[] =>
  (info?.childNodes ?? [])
    .map((node) => {
      if (node.nodeType !== NodeType.ELEMENT_NODE) return node.text;
      const el = node as HTMLElement;
      if (el.classList.contains('info') || el.classList.contains('bullet')) return '';
      return el.attributes.title || el.text;
    })
    .join('')
    .replace(/^\s*-\s*/, '')
    .split(',')
    .map((note) => note.trim())
    .filter(Boolean);

// Each role's section has the same number in every language; its heading is translated and gendered
const CAREER_BOX_ROLES: Record<number, CSFDCreatorRole> = {
  1: 'actors',
  2: 'directors',
  3: 'music',
  4: 'writers',
  5: 'basedOn',
  6: 'cinematography',
  7: 'producers',
  8: 'filmEditing',
  9: 'sound',
  10: 'productionDesign',
  11: 'makeup',
  12: 'costumeDesign',
  13: 'createdBy',
  14: 'performers',
  15: 'casting'
};

const getCareerBoxFilms = (box: HTMLElement | null): CSFDCreatorScreening[] => {
  const filmNodes = box?.querySelectorAll('table tr') ?? [];
  const withEpisodes = new Set(
    (box?.querySelectorAll('tbody[id*="-episodes-"]') ?? []).map((tbody) =>
      Number(tbody.id.match(/-episodes-(\d+)-/)?.[1])
    )
  );
  let yearCache: number | null = null;

  const films = filmNodes.map((filmNode) => {
    const nameNode = filmNode.querySelector('td.name .film-title-name');
    const id = getCreatorId(nameNode?.attributes?.href);
    const title = nameNode?.text?.trim();
    const info = filmNode.querySelector('td.name .film-title-info');
    const label = info?.querySelector('.info')?.text.trim();
    // A series with the creator's episodes listed under it has no label
    const type: CSFDFilmTypes = label
      ? parseFilmType(label)
      : withEpisodes.has(id)
        ? 'series'
        : 'film';
    const yearText = filmNode.querySelector('.year')?.text?.trim();
    const year = yearText ? +yearText : null;
    const colorRating = getCreatorColorRating(filmNode.querySelector('.name .icon'));

    // Cache year from previous film because there is a gap between movies with same year
    if (typeof year === 'number' && !isNaN(year)) {
      yearCache = +year;
    }

    const finalYear = year ?? yearCache;
    if (id != null && title && finalYear != null) {
      return { id, title, year: finalYear, type, colorRating, notes: getCreatorFilmNotes(info) };
    }
    return null;
  });
  // Remove empty objects
  const filmsUnique = films.filter(Boolean) as CSFDCreatorScreening[];
  return filmsUnique;
};

export const getCreatorFilms = (el: HTMLElement | null): CSFDCreatorScreening[] =>
  // Optimization: Use querySelector instead of querySelectorAll(...)[0]
  getCareerBoxFilms(el?.querySelector('.updated-box') ?? null);

export const getCreatorFilmography = (el: HTMLElement | null): CSFDFilmography => {
  const filmography: CSFDFilmography = {};
  for (const box of el?.querySelectorAll('.updated-box') ?? []) {
    const number = box.querySelector('[id*="careerBox-"]')?.id.match(/careerBox-(\d+)/)?.[1];
    const role = CAREER_BOX_ROLES[Number(number)];
    if (role) filmography[role] = getCareerBoxFilms(box);
  }
  return filmography;
};
