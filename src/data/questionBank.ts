import type { CoreTopicId, LanguageCode } from '../i18n/translations';
import type { BankQuestion } from './questions';
import { BANK_ES } from './bank_es';
import { BANK_EN } from './bank_en';
import { BANK_FR } from './bank_fr';
import { BANK_DE } from './bank_de';
import { BANK_PT } from './bank_pt';

export const QUESTION_BANK: Record<LanguageCode, Record<CoreTopicId, BankQuestion[]>> = {
  es: BANK_ES,
  en: BANK_EN,
  fr: BANK_FR,
  de: BANK_DE,
  pt: BANK_PT,
};
