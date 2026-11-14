import { StrictMode } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app); // dev-server: nog geen voorgerenderde HTML
