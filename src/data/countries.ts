import type { LanguageCode } from '../i18n/translations';

export interface CountryOption {
  code: string;
  flag: string;
  names: Record<LanguageCode, string>;
}

export const COUNTRIES: CountryOption[] = [
  {
    code: 'ES',
    flag: '🇪🇸',
    names: { es: 'España', en: 'Spain', fr: 'Espagne', de: 'Spanien', pt: 'Espanha' },
  },
  {
    code: 'MX',
    flag: '🇲🇽',
    names: { es: 'México', en: 'Mexico', fr: 'Mexique', de: 'Mexiko', pt: 'México' },
  },
  {
    code: 'AR',
    flag: '🇦🇷',
    names: { es: 'Argentina', en: 'Argentina', fr: 'Argentine', de: 'Argentinien', pt: 'Argentina' },
  },
  {
    code: 'CO',
    flag: '🇨🇴',
    names: { es: 'Colombia', en: 'Colombia', fr: 'Colombie', de: 'Kolumbien', pt: 'Colômbia' },
  },
  {
    code: 'CL',
    flag: '🇨🇱',
    names: { es: 'Chile', en: 'Chile', fr: 'Chili', de: 'Chile', pt: 'Chile' },
  },
  {
    code: 'PE',
    flag: '🇵🇪',
    names: { es: 'Perú', en: 'Peru', fr: 'Pérou', de: 'Peru', pt: 'Peru' },
  },
  {
    code: 'US',
    flag: '🇺🇸',
    names: { es: 'Estados Unidos', en: 'United States', fr: 'États-Unis', de: 'USA', pt: 'Estados Unidos' },
  },
  {
    code: 'GB',
    flag: '🇬🇧',
    names: { es: 'Reino Unido', en: 'United Kingdom', fr: 'Royaume-Uni', de: 'Großbritannien', pt: 'Reino Unido' },
  },
  {
    code: 'FR',
    flag: '🇫🇷',
    names: { es: 'Francia', en: 'France', fr: 'France', de: 'Frankreich', pt: 'França' },
  },
  {
    code: 'DE',
    flag: '🇩🇪',
    names: { es: 'Alemania', en: 'Germany', fr: 'Allemagne', de: 'Deutschland', pt: 'Alemanha' },
  },
  {
    code: 'PT',
    flag: '🇵🇹',
    names: { es: 'Portugal', en: 'Portugal', fr: 'Portugal', de: 'Portugal', pt: 'Portugal' },
  },
  {
    code: 'BR',
    flag: '🇧🇷',
    names: { es: 'Brasil', en: 'Brazil', fr: 'Brésil', de: 'Brasilien', pt: 'Brasil' },
  },
  {
    code: 'IT',
    flag: '🇮🇹',
    names: { es: 'Italia', en: 'Italy', fr: 'Italie', de: 'Italien', pt: 'Itália' },
  },
  {
    code: 'CA',
    flag: '🇨🇦',
    names: { es: 'Canadá', en: 'Canada', fr: 'Canada', de: 'Kanada', pt: 'Canadá' },
  },
  {
    code: 'JP',
    flag: '🇯🇵',
    names: { es: 'Japón', en: 'Japan', fr: 'Japon', de: 'Japan', pt: 'Japão' },
  },
];

export function getCountryByCode(code?: string | null): CountryOption {
  if (code) {
    const found = COUNTRIES.find((c) => c.code === code.toUpperCase());
    if (found) return found;
  }
  return COUNTRIES[0];
}

export function getDefaultCountryForLanguage(lang: LanguageCode): string {
  switch (lang) {
    case 'es':
      return 'ES';
    case 'en':
      return 'US';
    case 'fr':
      return 'FR';
    case 'de':
      return 'DE';
    case 'pt':
      return 'PT';
    default:
      return 'ES';
  }
}
