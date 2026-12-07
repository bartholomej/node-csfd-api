import type { HTMLElement } from 'node-html-parser';
import { parse } from 'node-html-parser';
import type {
  CSFDChartCategory,
  CSFDChartConfig,
  CSFDChartItem,
  CSFDChartType
} from '../dto/chart';
import { fetchPage } from '../fetchers';
import {
  getChartColorRating,
  getChartCount,
  getChartGenres,
  getChartItems,
  getChartOrigins,
  getChartPeople,
  getChartPosition,
  getChartPoster,
  getChartRating,
  getChartTitle,
  getChartUrl,
  getChartYear
} from '../helpers/chart.helper';
import { parseIdFromUrl } from '../helpers/global.helper';
import type { CSFDLanguage, CSFDOptions } from '../types';
import { chartSelectionUrl, chartUrl, LIB_PREFIX, movieUrl } from '../vars';

const FIRST_PAGE = 99;
const CHART_LENGTH = 1000;
const PAGE_SIZE = 100;

export class ChartScraper {
  public async chart(
    type: CSFDChartType,
    category: CSFDChartCategory,
    config?: CSFDChartConfig,
    options?: CSFDOptions
  ): Promise<CSFDChartItem[]> {
    if (config?.yearFrom !== undefined || config?.yearTo !== undefined) {
      if (category !== 'best') {
        throw new Error(
          `${LIB_PREFIX} Only the best chart can be narrowed to years, not ${category}`
        );
      }
      return this.selection(type, config, options);
    }

    const limit = Math.min(config?.limit ?? FIRST_PAGE, CHART_LENGTH);
    const items: CSFDChartItem[] = [];

    // The first page holds places 1–99, every next one a hundred from ?from=100, the last 900–1000.
    // Past the end ČSFD serves the first page again, so each page has to start where it should.
    for (let from = 0; items.length < limit && from < CHART_LENGTH; from += PAGE_SIZE) {
      const url = chartUrl(type, category, from, { language: options?.language });
      const page = await this.page(url, type, category, options);
      if (!page.length || (from && page[0].position !== from)) break;
      items.push(...page);
    }

    return items.slice(0, limit);
  }

  // A hundred places a page, and past the end an empty page
  private async selection(
    type: CSFDChartType,
    { limit = PAGE_SIZE, yearFrom, yearTo }: CSFDChartConfig,
    options?: CSFDOptions
  ): Promise<CSFDChartItem[]> {
    const items: CSFDChartItem[] = [];
    for (let number = 1; items.length < limit; number++) {
      const url = chartSelectionUrl(type, { yearFrom, yearTo }, number, {
        language: options?.language
      });
      const page = await this.page(url, type, 'best', options);
      if (!page.length || page[0].position !== items.length + 1) break;
      items.push(...page);
      if (page.length < PAGE_SIZE) break;
    }
    return items.slice(0, limit);
  }

  private async page(
    url: string,
    type: CSFDChartType,
    category: CSFDChartCategory,
    options?: CSFDOptions
  ): Promise<CSFDChartItem[]> {
    const html = parse(await fetchPage(url, { ...options?.request }));
    return getChartItems(html).map((el) => this.parseItem(el, type, category, options?.language));
  }

  private parseItem(
    el: HTMLElement,
    type: CSFDChartType,
    category: CSFDChartCategory,
    language?: CSFDLanguage
  ): CSFDChartItem {
    const id = parseIdFromUrl(getChartUrl(el));
    const count = getChartCount(el);
    const byFans = category === 'favorite';
    return {
      position: getChartPosition(el),
      id,
      title: getChartTitle(el),
      year: getChartYear(el),
      url: movieUrl(id, { language }),
      type: type === 'series' ? 'series' : 'film',
      colorRating: getChartColorRating(el),
      poster: getChartPoster(el),
      origins: getChartOrigins(el),
      genres: getChartGenres(el),
      creators: {
        directors: getChartPeople(el, 'directors'),
        actors: getChartPeople(el, 'actors')
      },
      rating: getChartRating(el),
      ratingCount: byFans ? null : count,
      fans: byFans ? count : null
    };
  }
}
