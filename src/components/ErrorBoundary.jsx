import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Something went wrong.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#F1E4CD] text-[#3A2817] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#D9BF93] bg-[#FBF4E6] p-6 space-y-4 text-center shadow-[0_6px_22px_rgba(58,40,23,0.08)]">
            <h1 className="text-xl font-semibold text-[#3A2817]">Harish Ji Homestay</h1>
            <p className="text-sm text-[#6B5136] leading-relaxed">
              We encountered a temporary issue loading this view. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#8B5E34] text-[#FBF4E6] text-sm font-semibold hover:bg-[#734C28] cursor-pointer"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
