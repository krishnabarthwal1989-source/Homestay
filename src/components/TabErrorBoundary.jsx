import { Component } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';

/**
 * Tab-scoped ErrorBoundary so an unexpected error inside one tab (e.g. Rates)
 * can NEVER crash or replace the entire Harish Ji Homestay application.
 * Automatically resets when `resetKey` (activeTab) changes and offers a Retry button.
 */
export default class TabErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unable to display this section.',
    };
  }

  componentDidCatch(error, info) {
    console.error(`[TabErrorBoundary:${this.props.tabName || 'tab'}]`, error, info);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onRetry === 'function') {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-[rgba(227,182,91,0.35)] bg-[rgba(43,28,18,0.8)] backdrop-blur-[12px] p-6 text-center space-y-4 shadow-lg"
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[rgba(227,182,91,0.14)] border border-[rgba(227,182,91,0.35)] text-[#F6DFA4] flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#F5EBDD]">
              Unable to load {this.props.tabName || 'this section'} right now
            </h2>
            <p className="text-sm text-[#D8C7B1] max-w-md mx-auto leading-relaxed">
              The rest of Harish Ji Homestay is working normally. Tap Retry to reload this view.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E3B65B] px-5 py-2 text-sm font-semibold text-[#1B120C] hover:bg-[#F6DFA4] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
