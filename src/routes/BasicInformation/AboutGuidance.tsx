import type { TFunction } from 'i18next';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Picture } from '@jod/design-system';

import articleImageSrc from '@/../assets/landing-page-osaamispolku-ohjaajille.jpg?preset=article';
import { BasicArticleSectionContent } from '@/components/ArticleSectionContent/BasicArticleSectionContent';
import { ArticleSectionPage } from '@/components/ArticleSectionPage/ArticleSectionPage';
import { articleImageSizes, createArticleSectionData } from '@/utils';

import { ArticleSection } from '../types';

const AboutGuidance = () => {
  const { t } = useTranslation();

  const sections: ArticleSection[] = React.useMemo(() => {
    return [
      createArticleSectionData(
        '1',
        <Picture picture={articleImageSrc} alt="" className="h-auto w-full rounded" sizes={articleImageSizes} />,
        false,
        false,
      ),
      createArticleSectionData('2', <Trans i18nKey="about-guidance.sections.1.description" />, true, false),

      createArticleSectionData(
        t('about-guidance.sections.2.navTitle'),
        <Trans i18nKey="about-guidance.sections.2.description" />,
      ),
      createArticleSectionData(
        t('about-guidance.sections.3.navTitle'),
        <Trans
          i18nKey="about-guidance.sections.3.description"
          // oxlint-disable-next-line jsx_a11y/anchor-has-content, jsx_a11y/anchor-is-valid
          components={{ Link: <a className="inline-flex text-accent underline"></a> }}
        />,
      ),
      createArticleSectionData(
        t('about-guidance.sections.4.navTitle'),
        <Trans i18nKey="about-guidance.sections.4.description" />,
      ),
      createArticleSectionData(
        '3',
        <Trans
          i18nKey="about-guidance.sections.5.description"
          components={{
            List: <ul className="mt-4 ml-7 list-outside list-disc"></ul>,
            ListItem: <li></li>,
            // oxlint-disable-next-line jsx_a11y/anchor-has-content, jsx_a11y/anchor-is-valid
            Link: <a className="inline-flex text-accent underline"></a>,
          }}
        />,
        false,
        false,
      ),
    ].map((item) => {
      const { navTitle, text, onlyText, showNavTitle } = item;

      return {
        navTitle,
        content: <BasicArticleSectionContent key={navTitle} text={text} onlyText={onlyText} />,
        showNavTitle,
      };
    });
  }, [t]);

  return (
    <ArticleSectionPage
      title={t('about-guidance.title')}
      intro={t('about-guidance.intro')}
      sections={sections}
      hideNavigation
    />
  );
};

export const handle = { title: (t: TFunction) => t('about-guidance.title') };

export default AboutGuidance;
