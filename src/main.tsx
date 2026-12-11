import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import App from './App';
import './styles.css';
import './editorial.css';
import './editorial-study.css';
import './experiment.css';
import './navigation.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
