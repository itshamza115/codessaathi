import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './components/Toast';
import { ThemeProvider } from './components/ThemeProvider';
import './index.css';

// Note: StrictMode is intentionally omitted. Its dev-only double-invocation of
// effects would make the shared Socket.IO connection join/leave each room twice,
// producing spurious presence events. Production builds are unaffected either way.
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </BrowserRouter>,
);
