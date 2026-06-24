/**
 * ErrorBoundary — catches render-time crashes in any child component
 * and shows a visible error instead of silently blanking the page.
 *
 * Wrap this around <App /> (or around individual routes) so that
 * a bug like a misconfigured chart, a bad API shape, etc. shows up
 * clearly during development instead of producing a blank white page
 * with no console output.
 */

import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Always logs, even if the app's own console handling is suppressed
    console.error("ErrorBoundary caught a render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh", background: "#0a0a0a", color: "#e5e7eb",
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "2rem", textAlign: "center",
          fontFamily: "DM Sans, sans-serif",
        }}>
          <h1 style={{ fontFamily: "Syne,sans-serif", fontSize: "1.5rem", marginBottom: "1rem", color: "#f87171" }}>
            Something went wrong
          </h1>
          <pre style={{
            background: "#111827", padding: "1rem", borderRadius: "0.5rem",
            maxWidth: 700, overflow: "auto", fontSize: "0.8rem", color: "#fca5a5",
            textAlign: "left", border: "1px solid rgba(239,68,68,0.3)",
          }}>
            {this.state.error?.toString()}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
            style={{ marginTop: "1.5rem", padding: "0.6rem 1.5rem" }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
