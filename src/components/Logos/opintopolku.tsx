import type { ImgHTMLAttributes } from 'react';

import srcEn from './opintopolku-en.svg';
import srcFi from './opintopolku-fi.svg';
import srcSv from './opintopolku-sv.svg';

const logos = {
  fi: { src: srcFi, width: 174 },
  sv: { src: srcSv, width: 167 },
  en: { src: srcEn, width: 152 },
};

type LogoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> & {
  language: string;
  alt: string;
};

export const LogoOpintopolku = ({ language, alt, ...props }: LogoProps) => {
  const { src, width } = logos[language as keyof typeof logos] ?? logos.fi;
  return <img alt={alt} src={src} width={width} height={29} {...props} />;
};
