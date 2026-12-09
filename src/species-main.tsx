import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SpeciesPage } from './components/SpeciesPage';
import './styles.css';
import './species.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SpeciesPage />
  </StrictMode>,
);
