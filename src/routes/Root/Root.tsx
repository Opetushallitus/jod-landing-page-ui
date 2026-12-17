import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useHref, useLocation } from 'react-router';

import {
  Button,
  Chatbot,
  CookieConsentProvider,
  Footer,
  LanguageButton,
  MatomoTracker,
  MenuButton,
  NavigationBar,
  NoteStackProvider,
  pictureToImageSet,
  ServiceVariantProvider,
  SkipLink,
  useCookieConsent,
  useNoteStack,
} from '@jod/design-system';

import feedbackBg from '@/../assets/feedback.jpg?preset=bg';
import { FeedbackModal } from '@/components';
import { NavMenu } from '@/components/NavMenu/NavMenu';
import { Toaster } from '@/components/Toaster/Toaster';
import { useLocalizedRoutes } from '@/hooks/useLocalizedRoutes';
import { ModalProvider } from '@/hooks/useModal/ModalProvider';
import { langLabels, loadRemoteTranslations, supportedLanguageCodes, type LangCode } from '@/i18n/config';
import { getNotifications, loadNotifications } from '@/utils/notifications';
import { getLinkTo } from '@/utils/routeUtils';

const LanguageButtonWrapper = ({ responsive }: { responsive?: boolean }) => {
  const {
    i18n: { language },
  } = useTranslation();
  const { generateLocalizedPath } = useLocalizedRoutes();
  return (
    <LanguageButton
      serviceVariant="palveluportaali"
      testId="language-button"
      language={language as LangCode}
      supportedLanguageCodes={supportedLanguageCodes}
      generateLocalizedPath={generateLocalizedPath}
      linkComponent={Link}
      responsive={responsive}
      translations={{
        fi: { change: 'Vaihda kieli.', label: langLabels.fi },
        sv: { change: 'Andra språk.', label: langLabels.sv },
        en: { change: 'Change language.', label: langLabels.en },
      }}
    />
  );
};

const subscribeNothing = () => () => {};

const getSiteId = () => {
  const { hostname } = window.location;
  if (hostname === 'osaamispolku.fi') {
    return 36;
  } else if (hostname === 'jodtestaus.fi') {
    return 38;
  } else {
    return 37;
  }
};

const getNoSiteId = () => undefined;

const Root = () => {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const [navMenuOpen, setNavMenuOpen] = React.useState(false);
  const [feedbackVisible, setFeedbackVisible] = React.useState(false);
  const location = useLocation();
  const { addTemporaryNote } = useNoteStack();

  // The hostname is not known when the page is rendered on the server, so the tracker is rendered only after hydration.
  const siteId = React.useSyncExternalStore(subscribeNothing, getSiteId, getNoSiteId);

  const moreInfoLinks = [
    {
      href: `/${language}/${t('common:slugs.about-service')}`,
      label: t('common:footer.more-info-links.about-service'),
      testId: 'footer-about-service-link',
    },
    {
      href: `/${language}/${t('common:slugs.privacy-and-cookies')}`,
      label: t('common:footer.more-info-links.privacy-and-cookies'),
      testId: 'footer-privacy-and-cookies-link',
    },
    {
      href: `/${language}/${t('common:slugs.data-sources')}`,
      label: t('common:footer.more-info-links.data-sources'),
      testId: 'footer-data-sources-link',
    },
    {
      href: `/${language}/${t('common:slugs.ai-usage')}`,
      label: t('common:footer.more-info-links.ai-usage'),
      testId: 'footer-ai-usage-link',
    },
    {
      href: `/${language}/${t('common:slugs.accessibility')}`,
      label: t('common:footer.more-info-links.accessibility'),
      testId: 'footer-accessibility-link',
    },
  ];

  const socialMedia: React.ComponentProps<typeof Footer>['socialMedia'] = {
    facebook: {
      href: 'https://www.facebook.com/osaamispolku',
      label: t('common:footer.social-media.facebook'),
    },
    instagram: {
      href: 'https://www.instagram.com/osaamispolku/',
      label: t('common:footer.social-media.instagram'),
    },
    linkedin: {
      href: 'https://www.linkedin.com/company/osaamispolku',
      label: t('common:footer.social-media.linkedin'),
    },
  };

  React.useEffect(() => {
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  // Moves the focus after navigation, because the router only scrolls:
  // - focus the target of the hash, e.g. a heading in the page navigation or in a direct link
  // - on page change, focus the first h1 inside main content or the skip link if no h1 found
  const previousPathname = React.useRef<string | null>(null);
  React.useEffect(() => {
    const timeout = window.setTimeout(() => {
      const isFirstPage = previousPathname.current === null;
      const isPageChange = previousPathname.current !== location.pathname;
      previousPathname.current = location.pathname;

      // The server HTML is usable before hydration, so the user may already have moved the focus.
      if (isFirstPage && document.activeElement !== document.body) {
        return;
      }

      let hashTarget: HTMLElement | null = null;
      try {
        hashTarget = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      } catch {
        // Invalid hash, nothing to focus
      }

      if (hashTarget) {
        hashTarget.setAttribute('tabIndex', '-1');
        hashTarget.focus({ preventScroll: true });
        return;
      }

      if (!isPageChange) {
        return;
      }

      const mainElement = document.querySelector('#jod-main');
      const firstHeading = mainElement?.querySelector('h1') || document.querySelector('h1');

      if (firstHeading) {
        firstHeading.setAttribute('tabIndex', '-1');
        firstHeading.focus({ preventScroll: true });
      } else {
        const skipLink = document.querySelector<HTMLAnchorElement>('a[href="#jod-main"]');
        skipLink?.focus();
      }
    });
    return () => window.clearTimeout(timeout);
  }, [location.pathname, location.hash, location.key]);

  // The notifications are read from the remote translations, so they are loaded once after hydration.
  const [notificationsLoaded, setNotificationsLoaded] = React.useState(false);
  const notificationsRequested = React.useRef(false);
  React.useEffect(() => {
    if (notificationsRequested.current) {
      return;
    }
    notificationsRequested.current = true;
    void loadRemoteTranslations()
      .then(loadNotifications)
      .finally(() => setNotificationsLoaded(true));
  }, []);

  React.useEffect(() => {
    if (!notificationsLoaded) {
      return;
    }
    getNotifications().forEach((notification) => {
      addTemporaryNote(() => ({
        id: notification.id,
        title: notification.title[language as LangCode],
        description: notification.description[language as LangCode],
        variant: notification.variant,
        readMoreComponent: notification.link ? (
          <Button
            size="sm"
            variant="white"
            label={notification.link.label[language as LangCode]}
            linkComponent={getLinkTo(notification.link.url[language as LangCode], {
              useAnchor: true,
              target: '_blank',
            })}
          />
        ) : undefined,
        isCollapsed: false,
      }));
    });
  }, [notificationsLoaded, addTemporaryNote, t, language]);

  const { open: openCookieConsent } = useCookieConsent();

  return (
    <div
      className="bg-bg-gray text-primary-gray"
      style={{ '--feedback-bg': pictureToImageSet(feedbackBg) } as React.CSSProperties}
    >
      <link rel="manifest" href={`/manifest-${language}.json`} crossOrigin="use-credentials" />
      <header role="banner" className="sticky top-0 z-30 print:hidden">
        <SkipLink hash="#jod-main" label={t('common:skiplinks.main')} />
        <NavigationBar
          logo={{ to: `/${language}`, language, srText: t('common:osaamispolku') }}
          menuComponent={<MenuButton onClick={() => setNavMenuOpen(!navMenuOpen)} label={t('common:menu')} />}
          languageButtonComponent={<LanguageButtonWrapper />}
          renderLink={({ to, className, children }) => (
            <Link to={to} className={className}>
              {children as React.ReactNode}
            </Link>
          )}
          serviceBarVariant="palveluportaali"
          serviceBarTitle={t('service-banner')}
          translations={{
            showAllNotesLabel: t('common:show-all'),
            ariaLabelCloseNote: t('common:note.close'),
          }}
        />
      </header>
      <NavMenu open={navMenuOpen} onClose={() => setNavMenuOpen(false)} />
      <ServiceVariantProvider value="palveluportaali">
        <Outlet />
      </ServiceVariantProvider>
      <Chatbot ariaLabel={t('common:chatbot.name')} />
      <Footer
        language={language}
        okmLabel={t('common:footer.logos.okm-label')}
        temLabel={t('common:footer.logos.tem-label')}
        ophLabel={t('common:footer.logos.oph-label')}
        kehaLabel={t('common:footer.logos.keha-label')}
        cooperationTitle={t('common:footer.cooperation-title')}
        fundingTitle={t('common:footer.funding-title')}
        moreInfoTitle={t('common:footer.more-info-title')}
        moreInfoDescription={t('common:footer.more-info-description')}
        moreInfoLinks={moreInfoLinks}
        moreInfoComponent={Link}
        feedbackTitle={t('common:footer.feedback-title')}
        feedbackContent={t('common:footer.feedback-content')}
        feedbackButtonLabel={t('common:footer.feedback-button-label')}
        feedbackOnClick={() => setFeedbackVisible(true)}
        feedbackBgImageClassName="bg-(image:--feedback-bg) bg-cover bg-[50%_50%]"
        copyright={t('common:footer.copyright')}
        socialMedia={socialMedia}
        socialMediaLabel={t('common:footer.social-media-label')}
        externalLinkIconAriaLabel={t('common:external-link')}
        testId="footer"
        cookieSettingsLabel={t('common:footer.cookie-settings-label')}
        onCookieSettingsClick={() => openCookieConsent()}
      />
      <FeedbackModal
        isOpen={feedbackVisible}
        onClose={() => setFeedbackVisible(false)}
        section="Koko palvelu tai muu palaute"
        area="Alatunniste"
        language={language as LangCode}
      />
      <Toaster />
      {siteId && (
        <MatomoTracker trackerUrl="https://analytiikka.opintopolku.fi" siteId={siteId} pathname={location.pathname} />
      )}
    </div>
  );
};

const RootWithCookieConsentProvider = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const href = useHref(t('common:slugs.privacy-and-cookies'));

  return (
    <CookieConsentProvider
      automaticallyOpen={pathname !== href}
      languageButtonComponent={<LanguageButtonWrapper responsive={false} />}
      translations={{
        guard: {
          buttonLabel: t('common:cookie-consent.guard.buttonLabel'),
          description: t('common:cookie-consent.guard.description'),
          title: t('common:cookie-consent.guard.title'),
        },
        modal: {
          acceptAllLabel: t('common:cookie-consent.modal.acceptAllLabel'),
          cookiesCategoriesNecessary: t('common:cookie-consent.modal.cookiesCategoriesNecessary'),
          cookiesCategoriesThirdParty: t('common:cookie-consent.modal.cookiesCategoriesThirdParty'),
          cookieCategoriesLabel: t('common:cookie-consent.modal.cookieCategoriesLabel'),
          currentSelectionLabel: t('common:cookie-consent.modal.currentSelectionLabel'),
          declineOptionalLabel: t('common:cookie-consent.modal.declineOptionalLabel'),
          description: t('common:cookie-consent.modal.description'),
          name: t('common:cookie-consent.modal.name'),
          readMoreHref: t('common:cookie-consent.modal.readMoreHref'),
          readMoreLabel: t('common:cookie-consent.modal.readMoreLabel'),
          externalLinkIconAriaLabel: t('common:external-link'),
          statisticsDescription: t('common:cookie-consent.modal.statisticsDescription'),
          title: t('common:cookie-consent.modal.title'),
        },
      }}
    >
      <ModalProvider>
        <Root />
      </ModalProvider>
    </CookieConsentProvider>
  );
};

const RootRoute = () => (
  <NoteStackProvider>
    <ModalProvider>
      <RootWithCookieConsentProvider />
    </ModalProvider>
  </NoteStackProvider>
);

export { clientMiddleware, middleware } from './loader';
export default RootRoute;
