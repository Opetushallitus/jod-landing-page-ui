import type { TFunction } from 'i18next';
import { Outlet } from 'react-router';

export const handle = { title: (t: TFunction) => t('about-service.title') };

const AboutServiceLayout = () => <Outlet />;

export default AboutServiceLayout;
