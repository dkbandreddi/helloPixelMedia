import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/tokens.css';
import './styles/global.css';
import './styles/aero.css';
import './styles/glass.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/about.css';
import './styles/services.css';
import './styles/process.css';
import './styles/clients.css';
import './styles/reviews.css';
import './styles/contact.css';
import './styles/footer.css';
import './styles/buttons.css';
import './styles/obsidian.css';
import App from './App.jsx';
import { startPreloader } from './lib/preloader.js';
import { startPixelButtons } from './lib/pixelButtons.js';

startPreloader();
startPixelButtons();

createRoot(document.getElementById('root')).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
