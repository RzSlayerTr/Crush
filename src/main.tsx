import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import {
  canTriggerChunkReload,
  recordChunkReloadAttempt,
  safeGetSessionStorage,
} from './game/chunkRecovery';
import './index.css';

window.addEventListener('vite:preloadError', (event) => {
  const isGameplayActive = document.body?.dataset?.sessionActive === '1';
  if (isGameplayActive) {
    // Never interrupt an active puzzle board; LazyBoundary offers a safe manual reload/close prompt.
    event.preventDefault();
    return;
  }
  const storage = safeGetSessionStorage();
  const now = Date.now();
  if (canTriggerChunkReload(storage, now)) {
    recordChunkReloadAttempt(storage, now);
    event.preventDefault();
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
