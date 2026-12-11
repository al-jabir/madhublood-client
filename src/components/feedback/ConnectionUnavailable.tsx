import {
  ArrowUpRight,
  HeartPulse,
  MapPin,
  RefreshCw,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import "./connection-unavailable.css";

export function ConnectionUnavailable({
  busy,
  onRetry,
}: {
  busy?: boolean;
  onRetry: () => void;
}) {
  const { en } = usePrefs();
  return (
    <main className="connection-page" id="main">
      <div className="connection-topline">
        <Link to="/" className="connection-brand">
          <span className="connection-brand-mark">
            <HeartPulse size={23} />
          </span>
          <span>
            Madhu<span>Blood</span>
            <small>
              {t(
                en,
                "মধুপুরের রক্তদাতা নেটওয়ার্ক",
                "Madhupur blood donor network",
              )}
            </small>
          </span>
        </Link>
        <span className="connection-local">
          <MapPin size={14} />
          {t(en, "মধুপুর, টাঙ্গাইল", "Madhupur, Tangail")}
        </span>
      </div>

      <section className="connection-stage" aria-labelledby="connection-title">
        <div className="connection-story">
          <div className="story-topline">
            <span className="story-mark">
              <HeartPulse size={19} />
            </span>
            <span>
              MadhuBlood <i>/</i> Community Care
            </span>
          </div>
          <div className="story-art" aria-hidden="true">
            <div className="art-ring ring-a" />
            <div className="art-ring ring-b" />
            <div className="art-core">
              <WifiOff size={37} />
            </div>
            <span className="art-node node-a" />
            <span className="art-node node-b" />
            <span className="art-node node-c" />
            <div className="art-caption">
              <span />
              {t(en, "সংযোগ ফিরে আসার অপেক্ষায়", "Waiting for connection")}
            </div>
          </div>
          <div className="story-copy">
            <span>
              {t(en, "একটু বিরতি, পাশে আছি", "A short pause, still here")}
            </span>
            <h1>
              {t(en, "জীবনের পাশে, আবার শিগগিরই।", "Here for Life. Back Soon.")}
            </h1>
            <p>
              {t(
                en,
                "MadhuBlood-এর স্থানীয় রক্তদাতা নেটওয়ার্ক সাময়িকভাবে সংযোগ হারিয়েছে। সেবা ফিরলেই আবার চেষ্টা করুন।",
                "Our local blood donor network is temporarily offline. Please try again when service returns.",
              )}
            </p>
          </div>
          <div className="story-location">
            <MapPin size={15} />
            <span>
              {t(en, "মধুপুর উপজেলা, টাঙ্গাইল", "Madhupur Upazila, Tangail")}
            </span>
            <span className="story-location-rule" /> <ShieldCheck size={15} />
            <span>{t(en, "শুধু স্থানীয় সেবা", "Local Service")}</span>
          </div>
        </div>
        <div className="connection-panel">
          <span className="panel-kicker">
            {t(en, "সেবার অবস্থা", "Service Status")}
          </span>
          <span className="connection-status">
            <i />
            {t(en, "সাময়িকভাবে অনুপলব্ধ", "Temporarily unavailable")}
          </span>
          <h2 id="connection-title">
            {t(en, "সার্ভারে সংযোগ করা যাচ্ছে না", "We Can’t Reach the Server")}
          </h2>
          <p>
            {t(
              en,
              "কিছুক্ষণ পর আবার চেষ্টা করুন। সংযোগ ফিরে এলে আপনার কাজ আগের মতোই চালিয়ে যেতে পারবেন।",
              "Give us a moment, then check again. Once the connection is restored, you can continue as usual.",
            )}
          </p>
          <div className="connection-status-card">
            <span className="status-card-icon">
              <WifiOff size={18} />
            </span>
            <span>
              <strong>
                {t(en, "MadhuBlood সার্ভার", "MadhuBlood server")}
              </strong>
              <small>
                {t(en, "প্রতিক্রিয়ার অপেক্ষায়", "Waiting for a response")}
              </small>
            </span>
            <b>{t(en, "অফলাইন", "Offline")}</b>
          </div>
          <div className="connection-actions">
            <button
              type="button"
              className="connection-retry"
              disabled={busy}
              onClick={onRetry}
            >
              <RefreshCw
                size={17}
                className={busy ? "connection-spinning" : ""}
              />
              {busy
                ? t(en, "সংযোগ পরীক্ষা হচ্ছে…", "Checking connection…")
                : t(en, "আবার চেষ্টা করুন", "Check connection")}
            </button>
            <Link to="/" className="connection-home">
              {t(en, "হোমপেজে ফিরুন", "Return home")}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="connection-note">
            <ShieldCheck size={16} />
            <span>
              {t(
                en,
                "আপনার তথ্য নিরাপদে থাকবে। আবার চেষ্টা করলে কোনো তথ্য মুছে যাবে না।",
                "Your information stays safe. Retrying won’t remove your saved data.",
              )}
            </span>
          </div>
        </div>
      </section>
      <footer className="connection-footer">
        © {new Date().getFullYear()} MadhuBlood ·{" "}
        {t(en, "মানুষের পাশে, মধুপুর জুড়ে", "Here for the people of Madhupur")}
      </footer>
    </main>
  );
}
