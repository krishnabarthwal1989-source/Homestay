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
        <div className="min-h-dvh bg-[#1B120C] text-[#F5EBDD] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[rgba(227,182,91,0.35)] bg-[rgba(43,28,18,0.85)] p-6 space-y-4 text-center shadow-2xl">
            <h1 className="text-xl font-semibold text-[#F6DFA4]">Harish Ji Homestay</h1>
            <p className="text-sm text-[#D8C7B1] leading-relaxed">
              We encountered a temporary issue loading this view. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#E3B65B] text-[#1B120C] text-sm font-semibold hover:bg-[#F6DFA4] cursor-pointer"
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
