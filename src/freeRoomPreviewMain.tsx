import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FreeRoomPreview } from './components/FreeRoomPreview';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FreeRoomPreview />
  </StrictMode>
);
