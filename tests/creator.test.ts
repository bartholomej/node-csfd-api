import { parse } from 'node-html-parser';
import { describe, expect, test } from 'vitest';
import type { CSFDCreatorCategory, CSFDCreatorScreening } from '../src/dto/creator';
import type { CSFDFilmTypes } from '../src/dto/global';
import {
  getCreatorBio,
  getCreatorBirthdayInfo,
  getCreatorFilmography,
  getCreatorFilms,
  getCreatorName,
  getCreatorPhoto
} from '../src/helpers/creator.helper';
import { actorMock } from './mocks/creator-actor.html';
import { composerMock } from './mocks/creator-composer-empty.html';
import { directorMock } from './mocks/creator-director.html';

const html = parse(directorMock);
const asideNode = html.querySelector('.creator-about');
const filmsNode = html.querySelector('.creator-filmography');

const htmlActor = parse(actorMock);
const asideNodeActor = htmlActor.querySelector('.creator-about');
const filmsNodeActor = htmlActor.querySelector('.creator-filmography');

const htmlComposer = parse(composerMock);
const asideNodeComposer = htmlComposer.querySelector('.creator-about');
const filmsNodeComposer = htmlComposer.querySelector('.creator-filmography');

describe('Creator info', () => {
  test('Name', () => {
    const creator = getCreatorName(asideNode);
    expect(creator).toEqual<string>('Quentin Tarantino');
  });

  test('Bio', () => {
    const creator = getCreatorBio(asideNode);
    expect(creator).toEqual<string>(
      'Narodil se teprve šestnáctileté Connii McHugh, která mu dala křestní jméno podle své oblíbené postavy Quinta ze seriálu Gunsmoke. Jeho biologickým otcem byl jistý Tony Tarantino, který rodinu opustil když byl Quentin ještě malinký a nikdy o syna nejevil zájem (přesněji řečeno jen do doby, než se potomek stal slavným – pak se na jeho úspěchu pokoušel parazitovat). Jeho náhradním tatínkem se stal hudebník s československými kořeny, který si Connii vzal a Quentina…'
    );
  });

  test('Photo', () => {
    const creator = getCreatorPhoto(asideNode);
    expect(creator).toContain<string>(
      'https://image.pmgstatic.com/cache/resized/w100h132crop/files/images/creator/photos/'
    );
  });
});

describe('Creator birthday info', () => {
  test('Birthday', () => {
    const creator = getCreatorBirthdayInfo(asideNode)?.birthday;
    expect(creator).toEqual<string>('1963-03-27');
  });

  test('Birthplace', () => {
    const creator = getCreatorBirthdayInfo(asideNode)?.birthPlace;
    expect(creator).toEqual<string>('Knoxville, Tennessee, USA');
  });

  test('Age', () => {
    const creator = getCreatorBirthdayInfo(asideNode)?.age;
    expect(creator).toEqual<number>(63);
  });

  test('Handles null input gracefully', () => {
    const creator = getCreatorBirthdayInfo(null);
    expect(creator).toEqual({ birthday: null, age: null, birthPlace: '' });
  });
});

describe("Creator's films", () => {
  test('First film from first section', () => {
    const films = getCreatorFilms(filmsNode) as CSFDCreatorScreening[];
    expect(films[0].title).toEqual<string>('Tenkrát v Hollywoodu');
  });

  test('Last film from first section', () => {
    const films = getCreatorFilms(filmsNode) as CSFDCreatorScreening[];
    expect(films[films.length - 1].id).toEqual<number>(1051715);
  });

  test('Year second movie', () => {
    const films = getCreatorFilms(filmsNode) as CSFDCreatorScreening[];
    expect(films[1].year).toEqual<number>(2015);
  });
});

describe("Creator's filmography", () => {
  test('Every role in the order of the profile', () => {
    const filmography = getCreatorFilmography(filmsNode);
    expect(Object.keys(filmography)).toEqual<string[]>([
      'directors',
      'writers',
      'actors',
      'producers',
      'cinematography',
      'filmEditing',
      'performers'
    ]);
  });

  test('The first role is the films', () => {
    const filmography = getCreatorFilmography(filmsNode);
    expect(filmography.directors).toEqual(getCreatorFilms(filmsNode));
  });

  test('Films of another role', () => {
    const { writers } = getCreatorFilmography(filmsNode);
    expect(writers?.length).toEqual<number>(22);
    expect(writers?.[0].title).toEqual<string>('Další (ne)zdary Cliffa Boothe');
  });
});

// actor

describe('Actor info', () => {
  test('Name', () => {
    const creator = getCreatorName(asideNodeActor);
    expect(creator).toEqual<string>('Mads Mikkelsen');
  });

  test('Bio', () => {
    const creator = getCreatorBio(asideNodeActor);
    expect(creator).toEqual<string>(
      'Dánský herec, celým jménem Mads Dittmann Mikkelsen, se narodil v roce 1965 v kodaňské čtvrti Østerbro. Dříve než se vrhl na hereckou dráhu, pracoval 8 let jako profesionální tanečník. Herecké vzdělání získal Mikkelsen na herecké škole při divadle v Århusu. Školu zakončil v roce 1996. Co se týká soukromého života je Mads Mikkelsen, který za svůj nejoblíbenější film považuje Taxikáře od Martina Scorseseho, od roku 1987 ženatý s dánskou choreografkou Hanne Jacobsen.…'
    );
  });

  test('Photo', () => {
    const creator = getCreatorPhoto(asideNodeActor);
    expect(creator).toContain<string>(
      'https://image.pmgstatic.com/cache/resized/w100h132crop/files/images/creator/photos/'
    );
  });
});

describe('Actor birthday info', () => {
  test('Birthday', () => {
    const creator = getCreatorBirthdayInfo(asideNodeActor)?.birthday;
    expect(creator).toEqual<string>('1965-11-22');
  });

  test('Birthplace', () => {
    const creator = getCreatorBirthdayInfo(asideNodeActor)?.birthPlace;
    expect(creator).toEqual<string>('Østerbro, København, Dánsko');
  });

  test('Age', () => {
    const creator = getCreatorBirthdayInfo(asideNodeActor)?.age;
    expect(creator).toEqual<number>(60);
  });

  test('Empty age text', () => {
    const el = parse(`
      <div class="creator-profile-content">
        <div class="creator-profile-info">
          <span><strong>Věk:</strong></span>
        </div>
      </div>
    `);
    const result = getCreatorBirthdayInfo(el);
    expect(result.age).toEqual(null);
  });
});

describe("Creator's films", () => {
  test('First film from first section', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    expect(films[0].title).toEqual<string>('A.M.I.');
  });

  test('Last film from first section', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    expect(films[films.length - 1].id).toEqual<number>(88874);
  });

  test('Year second movie', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    expect(films[1].year).toEqual<number>(2027);
  });

  test('Type of a film', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    expect(films[0].type).toEqual<string>('film');
    expect(films[0].notes).toEqual<string[]>([]);
  });

  test('TV film keeps its type out of the title', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    const film = films.find((f) => f.id === 371388);
    expect(film?.title).toEqual<string>('Hannibal Post Mortem');
    expect(film?.type).toEqual<string>('tv-film');
    expect(film?.notes).toEqual<string[]>([]);
  });

  test('Series keeps its type out of the title', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    const film = films.find((f) => f.id === 410643);
    expect(film?.title).toEqual<string>('Pokerfjæs');
    expect(film?.type).toEqual<string>('series');
  });

  test('Series with episodes listed under it, archive footage out of the title', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    const film = films.find((f) => f.id === 742448);
    expect(film?.title).toEqual<string>('Loki');
    expect(film?.type).toEqual<string>('series');
    expect(film?.notes).toEqual<string[]>(['archivní záběry']);
  });

  test('No title carries a label', () => {
    const films = getCreatorFilms(filmsNodeActor) as CSFDCreatorScreening[];
    const labelled = films.filter((f) => /(TV film|seriál|studentský film|a\.z\.)$/.test(f.title));
    expect(labelled).toEqual([]);
  });

  test('Type and several notes', () => {
    const el = parse(`
      <div class="creator-filmography"><section class="updated-box"><table><tbody>
        <tr>
          <td class="year">2023</td>
          <td class="name"><h3 class="film-title-inline"><i class="icon icon-rounded-square red"></i><a href="/film/1461171-zazracna-planeta/prehled/" class="film-title-name">Zázračná planeta</a><span class="film-title-info"><span class="bullet"></span><span class="info">seriál</span> - vypravěč, průvodce</span></h3></td>
        </tr>
      </tbody></table></section></div>
    `);
    const [film] = getCreatorFilms(el) as CSFDCreatorScreening[];
    expect(film.title).toEqual<string>('Zázračná planeta');
    expect(film.type).toEqual<string>('series');
    expect(film.notes).toEqual<string[]>(['vypravěč', 'průvodce']);
  });
});

describe('Tables of a role', () => {
  const { actors } = getCreatorFilmography(filmsNodeActor);
  const { directors, performers } = getCreatorFilmography(filmsNode);
  const byId = (films: CSFDCreatorScreening[] | undefined, id: number) =>
    films?.find((f) => f.id === id);

  test('Every film has the table it is listed in, in the order of the profile', () => {
    expect([...new Set(actors?.map((f) => f.category))]).toEqual<CSFDCreatorCategory[]>([
      'film',
      'series',
      'documentary',
      'music-video',
      'short'
    ]);
  });

  test('Only feature films are in the films table', () => {
    expect(actors?.filter((f) => f.category === 'film').length).toEqual<number>(54);
    expect(byId(actors, 1106475)?.category).toEqual<CSFDCreatorCategory>('documentary');
    expect(byId(directors, 1052345)?.category).toEqual<CSFDCreatorCategory>('short');
  });

  test('An unlabelled music video and show take the type of their table', () => {
    expect(byId(actors, 54762)?.type).toEqual<CSFDFilmTypes>('music-video');
    expect(byId(performers, 1165725)?.type).toEqual<CSFDFilmTypes>('tv-show');
  });

  test("A row's own label wins over its table", () => {
    const film = byId(actors, 1784362);
    expect(film?.type).toEqual<CSFDFilmTypes>('tv-film');
    expect(film?.category).toEqual<CSFDCreatorCategory>('documentary');
  });

  const table = (heading: string) =>
    getCreatorFilms(
      parse(`
        <div class="creator-filmography"><section class="updated-box"><table>
          <thead><tr><th colspan="2">${heading}</th></tr></thead>
          <tbody><tr>
            <td class="year">1973</td>
            <td class="name"><h3 class="film-title-inline"><a href="/film/69853-kojak/prehled/" class="film-title-name">Kojak</a></h3></td>
          </tr></tbody>
        </table></section></div>
      `)
    )[0];

  test.each<[string, string, string, CSFDCreatorCategory, CSFDFilmTypes]>([
    ['Filmy', 'Movies', 'Filmy', 'film', 'film'],
    ['Krátkometrážní', 'Short', 'Krátkometrážny', 'short', 'film'],
    ['Seriály', 'Series', 'Seriály', 'series', 'series'],
    ['Pořady', 'Shows', 'Relácie', 'tv-show', 'tv-show'],
    ['Dokumentární', 'Documentaries', 'Dokumentárne', 'documentary', 'film'],
    ['Koncerty', 'Concerts', 'Koncerty', 'concert', 'concert'],
    ['Divadelní záznam', 'Theatrical recording', 'Divadelný záznam', 'theatrical', 'theatrical'],
    ['Hudební videoklipy', 'Music videos', 'Hudobné videoklipy', 'music-video', 'music-video'],
    [
      'Video kompilace',
      'Video compilation',
      'Video kompilácie',
      'video-compilation',
      'video-compilation'
    ]
  ])('%s / %s / %s → %s, unlabelled %s', (cs, en, sk, category, type) => {
    for (const heading of [cs, en, sk]) {
      expect(table(heading)).toMatchObject({ category, type });
    }
  });

  test('A heading we do not know', () => {
    expect(table('Festivalové')).toMatchObject({ category: null, type: 'film' });
  });
});

// composer

describe('Composer info', () => {
  test('Name', () => {
    const creator = getCreatorName(asideNodeComposer);
    expect(creator).toEqual<string>('Sven Mikkelsen');
  });

  test('Bio', () => {
    const creator = getCreatorBio(asideNodeComposer);
    expect(creator).toEqual<string | null>(null);
  });

  test('Photo', () => {
    const creator = getCreatorPhoto(asideNodeComposer);
    expect(creator).toEqual<string>(
      'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    );
  });
});

describe('Composer birthday info', () => {
  test('Birthday', () => {
    const creator = getCreatorBirthdayInfo(asideNodeComposer)?.birthday;
    expect(creator).toEqual<string | null>(null);
  });

  test('Birthplace', () => {
    const creator = getCreatorBirthdayInfo(asideNodeComposer)?.birthPlace;
    expect(creator).toEqual<string>('');
  });

  test('Birthplace', () => {
    const creator = getCreatorBirthdayInfo(asideNodeComposer)?.age;
    expect(creator).toEqual(null);
  });
});

describe("Creator's films", () => {
  test('First film from first section', () => {
    const films = getCreatorFilms(filmsNodeComposer) as CSFDCreatorScreening[];
    expect(films[0].title).toEqual<string>('Spolu');
  });

  test('Filmography of a composer', () => {
    const filmography = getCreatorFilmography(filmsNodeComposer);
    expect(Object.keys(filmography)).toEqual<string[]>(['music']);
  });
});

describe('Filmography edge cases', () => {
  test('Actor', () => {
    const filmography = getCreatorFilmography(filmsNodeActor);
    expect(Object.keys(filmography)).toEqual<string[]>(['actors', 'performers', 'writers']);
  });

  test('A section ČSFD numbers in a way we do not know is left out', () => {
    const el = parse(`
      <div class="creator-filmography"><section class="updated-box">
        <select id="frm-sort-careerBox-99-sort-sort"></select>
        <table><tbody><tr>
          <td class="year">2020</td>
          <td class="name"><h3 class="film-title-inline"><a href="/film/1-film/prehled/" class="film-title-name">Film</a></h3></td>
        </tr></tbody></table>
      </section></div>
    `);
    expect(getCreatorFilmography(el)).toEqual({});
  });

  test('Null', () => {
    expect(getCreatorFilmography(null)).toEqual({});
  });
});

describe('Creator edge cases', () => {
  test('getCreatorName null', () => {
    expect(getCreatorName(null)).toBeNull();
  });

  test('getCreatorPhoto null', () => {
    expect(getCreatorPhoto(null)).toBeNull();
    const el = parse('<img></img>');
    expect(getCreatorPhoto(el)).toBeNull();
  });

  test('getCreatorBirthdayInfo edge cases', () => {
    const el = parse(
      '<div class="creator-profile-details"><p><span class="info"></span><span class="info-place"></span>Some text without birthday</p></div>'
    );
    const info = getCreatorBirthdayInfo(el);
    expect(info.birthday).toEqual(null);
    expect(info.age).toEqual(null);
    expect(info.birthPlace).toEqual('');
  });

  test('getCreatorFilms edge cases', () => {
    expect(getCreatorFilms(null)).toEqual([]);
    const el = parse(
      '<div class="updated-box"><table><tr><td class="name"><h3>No link</h3></td></tr></table></div>'
    );
    expect(getCreatorFilms(el)).toEqual([]);
  });
});
