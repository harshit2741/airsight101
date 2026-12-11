import { createRoot } from 'react-dom/client';
import { AppProvider } from './store/AppStore.jsx';
import App from './App.jsx';
import './styles/app.css';

createRoot(document.getElementById('root')).render(
  <AppProvider>
    <App />
  </AppProvider>
);
