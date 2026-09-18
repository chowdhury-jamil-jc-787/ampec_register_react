import { Component } from 'react';
import { CircleAlert, RefreshCw } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { Button } from './Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('AMPEC Register UI error', error, info);
    }
  }

  reload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="fatal-error-page">
        <div className="fatal-error-card">
          <AppLogo />
          <span className="fatal-error-card__icon"><CircleAlert size={24} /></span>
          <h1>Something needs a refresh</h1>
          <p>The interface encountered an unexpected error. Your account data remains managed by the AMPEC backend.</p>
          <Button onClick={this.reload} icon={RefreshCw}>Reload application</Button>
        </div>
      </main>
    );
  }
}
