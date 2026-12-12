import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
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
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
