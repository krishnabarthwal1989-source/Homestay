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
          className="rounded-2xl border border-[#D9BF93] bg-[#FBF4E6] p-6 text-center space-y-4 shadow-[0_6px_22px_rgba(58,40,23,0.08)]"
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-[#F4E5C8] border border-[#D9BF93] text-[#8B5E34] flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#3A2817]">
              Unable to load {this.props.tabName || 'this section'} right now
            </h2>
            <p className="text-sm text-[#6B5136] max-w-md mx-auto leading-relaxed">
              The rest of Harish Ji Homestay is working normally. Tap Retry to reload this view.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E34] px-5 py-2 text-sm font-semibold text-[#FBF4E6] hover:bg-[#734C28] transition-colors cursor-pointer"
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
