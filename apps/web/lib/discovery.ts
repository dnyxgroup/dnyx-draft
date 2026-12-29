import { translations } from './i18n';
export const site = 'https://app.draft.dnyxgroup.com';
export const languages = Object.keys(translations);
export const alternateLanguages: Record<string, string> = {
  'x-default': site,
  ...Object.fromEntries(
    languages.map((code) => [
      code === 'zh' ? 'zh-Hans' : code,
      code === 'en' ? site : site + '/' + code,
    ]),
  ),
};
