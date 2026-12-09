import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SpeciesPage } from './components/SpeciesPage';
import { I18nProvider, applyLocale, getInitialLocale } from './i18n';
import './styles.css';
import './species.css';

applyLocale(getInitialLocale());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <SpeciesPage />
    </I18nProvider>
  </StrictMode>,
);
