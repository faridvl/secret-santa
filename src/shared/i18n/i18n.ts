import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18N_OPTIONS } from './i18n-config';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init(I18N_OPTIONS);
}

export default i18n;
