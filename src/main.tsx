import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SermonApp } from './SermonApp';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SermonApp />
  </StrictMode>,
);
