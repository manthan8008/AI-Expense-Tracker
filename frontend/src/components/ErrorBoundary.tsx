import React from "react";

type State = { hasError: boolean };

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center p-6 text-slate-900 dark:text-white">
          <section className="glass max-w-lg rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Refresh the page or sign in again to continue.</p>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
