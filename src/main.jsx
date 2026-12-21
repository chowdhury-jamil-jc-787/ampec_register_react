import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppearanceProvider } from './context/AppearanceContext';
import { MotionPreferencesProvider } from './context/MotionPreferencesContext';
import { AppRouter } from './router/AppRouter';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <AppearanceProvider>
      <MotionPreferencesProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <ToastProvider>
              <AuthProvider>
                <AppRouter />
              </AuthProvider>
            </ToastProvider>
          </BrowserRouter>
        </ErrorBoundary>
      </MotionPreferencesProvider>
    </AppearanceProvider>
  </ThemeProvider>,
);
