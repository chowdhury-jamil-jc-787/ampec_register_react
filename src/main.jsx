import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppRouter } from './router/AppRouter';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <ThemeProvider>
      <BrowserRouter>
        <ToastProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ThemeProvider>
  </ErrorBoundary>,
);
