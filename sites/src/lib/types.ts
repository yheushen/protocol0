// The shape of 1 page. Every file in src/pages/<site>/ exports 1 Page (or a list of them) as default.
export type SiteId = 'pubstad' | 'protocol0';

export interface Page {
  site: SiteId;
  /** The address on the site: '/' or '/download/' (a folder) or '/404.html' (a file). */
  path: string;
  /** The text of the browser tab and of the social preview. */
  title: string;
  /** 1 or 2 sentences for search engines and the social preview. */
  description: string;
  /** The key of the top bar item to mark as the current one, for example 'docs'. */
  nav?: string;
  /** File names in src/css/pages/ whose rules this page adds after the shared CSS. */
  css?: string[];
  /** pubstad.com only: 'full' is the footer of the home board, 'short' the footer of the download board. */
  footer?: 'full' | 'short';
  /** The HTML inside <main>. */
  body: () => string;
}
