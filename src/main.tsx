import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { I18nProvider, applyLocale, getInitialLocale } from './i18n';
import './styles.css';

applyLocale(getInitialLocale());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>,
);
