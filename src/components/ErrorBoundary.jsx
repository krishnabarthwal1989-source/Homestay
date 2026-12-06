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
        <div className="min-h-dvh bg-[#FAF9F6] text-[#1F2937] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E6E3DC] bg-[#FFFFFF] p-6 space-y-4 text-center">
            <h1 className="text-xl font-semibold text-[#1F2937]">Harish Ji Homestay</h1>
            <p className="text-sm text-[#52606D] leading-relaxed">
              We encountered a temporary issue loading this view. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1E4620] text-white text-sm font-medium hover:bg-[#163618] cursor-pointer"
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
