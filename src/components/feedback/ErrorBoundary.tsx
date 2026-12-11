import React, { Component } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Droplets,
  Home,
  RefreshCw,
} from "lucide-react";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";

function ErrorFallback() {
  const { en } = usePrefs();

  return (
    <main className="app-error-screen">
      <div className="app-error-glow app-error-glow-one" />
      <div className="app-error-glow app-error-glow-two" />

      <section className="app-error-card" aria-labelledby="app-error-title">
        <a className="app-error-brand" href="/" aria-label="MadhuBlood home">
          <span className="app-error-brand-icon">
            <Droplets size={22} fill="currentColor" />
          </span>
          <span>
            Madhu<span>Blood</span>
            <small>
              {t(en, "মধুপুরের রক্তদাতা নেটওয়ার্ক", "Madhupur donor network")}
            </small>
          </span>
        </a>

        <div className="app-error-symbol" aria-hidden="true">
          <span className="app-error-symbol-halo" />
          <AlertTriangle size={34} strokeWidth={1.8} />
        </div>

        <span className="app-error-eyebrow">
          {t(en, "সাময়িক সমস্যা", "TEMPORARY ISSUE")}
        </span>
        <h1 id="app-error-title">
          {t(en, "পৃষ্ঠাটি লোড করা যায়নি", "We couldn’t load this page")}
        </h1>
        <p className="app-error-description">
          {t(
            en,
            "একটি অপ্রত্যাশিত সমস্যা হয়েছে। আবার চেষ্টা করুন, অথবা MadhuBlood-এর হোম পেজে ফিরে যান।",
            "Something unexpected happened. Try again, or return to the MadhuBlood home page.",
          )}
        </p>

        <div className="app-error-actions">
          <button
            className="app-error-retry"
            type="button"
            onClick={() => window.location.reload()}
          >
            <RefreshCw size={17} />
            {t(en, "আবার চেষ্টা করুন", "Try again")}
          </button>
          <a className="app-error-home" href="/">
            <Home size={17} />
            {t(en, "হোম পেজে ফিরুন", "Go to home")}
            <ArrowRight size={15} />
          </a>
        </div>

        <div className="app-error-footnote">
          {t(
            en,
            "সমস্যাটি চলতে থাকলে কিছুক্ষণ পর আবার চেষ্টা করুন।",
            "If the problem continues, please try again in a little while.",
          )}
        </div>
      </section>
    </main>
  );
}

export class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("MadhuBlood rendering error:", error, info.componentStack);
  }

  render() {
    return this.state.failed ? <ErrorFallback /> : this.props.children;
  }
}
