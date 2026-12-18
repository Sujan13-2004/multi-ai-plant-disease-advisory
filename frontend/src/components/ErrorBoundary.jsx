import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * React Error Boundary protecting PlantAI route views from unexpected UI crashes.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PlantAI UI ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const isKn = this.props.language === 'kn';
      return (
        <div className="plant-error-boundary" role="alert">
          <div className="eb-card">
            <div className="eb-icon">
              <AlertTriangle size={28} />
            </div>
            <h2>
              {isKn
                ? 'ಈ ವಿಭಾಗವನ್ನು ಲೋಡ್ ಮಾಡುವಲ್ಲಿ ದೋಷ ಕಂಡುಬಂದಿದೆ'
                : 'Something went wrong loading this view'}
            </h2>
            <p>{this.state.errorMessage}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={this.handleRetry}
            >
              <RotateCcw size={16} />
              <span>{isKn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Retry View'}</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
