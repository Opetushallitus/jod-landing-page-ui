import { type MiddlewareFunction, redirect, replace } from 'react-router';

import i18n, { defaultLang, LangCode, supportedLanguageCodes } from '@/i18n/config';

const isSupported = (lng?: string) => supportedLanguageCodes.includes(lng as LangCode);

export const middleware: MiddlewareFunction[] = [
  async ({ params: { lng } }, next) => {
    if (lng && !isSupported(lng)) {
      throw redirect(`/${defaultLang}`);
    }

    await next();
  },
];

export const clientMiddleware: MiddlewareFunction[] = [
  async ({ params: { lng } }, next) => {
    if (lng && !isSupported(lng)) {
      throw replace(`/${defaultLang}`);
    }

    // Change language if it is different from the current language
    if (lng && lng !== i18n.language) {
      await i18n.changeLanguage(lng);
    }

    await next();
  },
];
