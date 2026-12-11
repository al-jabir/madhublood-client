import { useState } from "react";
import { Clock, Calendar } from "lucide-react";
import { t } from "@/i18n/translate";
import { donorsApi } from "../api/donors.api";
import { toast } from "sonner";
import { qc } from "@/lib/query-client";
import { errorText } from "@/utils/error-text";

interface DonorEligibilityProps {
  lastDonation?: string;
  available?: boolean;
  bloodGroup?: string;
  en: boolean;
  onNavigateToDonorTab?: () => void;
}

export function DonorEligibilityCard({
  lastDonation,
  available,
  bloodGroup,
  en,
  onNavigateToDonorTab,
}: DonorEligibilityProps) {
  const [busy, setBusy] = useState(false);

  // Display-only reminder; this never gates availability or confirms eligibility.
  const REQUIRED_INTERVAL_DAYS = 90;

  let daysRemaining = 0;
  let daysPassed = 0;
  let nextDateStr = "";
  let nextDateIso = "";
  let progressPercent = 100;

  if (lastDonation) {
    const lastDate = new Date(lastDonation);
    if (!isNaN(lastDate.getTime())) {
      const nextDate = new Date(
        lastDate.getTime() + REQUIRED_INTERVAL_DAYS * 24 * 60 * 60 * 1000,
      );
      nextDateStr = nextDate.toLocaleDateString(en ? "en-BD" : "bn-BD", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      nextDateIso = nextDate.toISOString().slice(0, 10).replaceAll("-", "");
      const now = new Date();
      const diffMs = now.getTime() - lastDate.getTime();
      daysPassed = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
      daysRemaining = Math.max(0, REQUIRED_INTERVAL_DAYS - daysPassed);
      progressPercent = Math.min(
        100,
        Math.max(5, Math.round((daysPassed / REQUIRED_INTERVAL_DAYS) * 100)),
      );
    }
  }

  function saveCalendarReminder() {
    if (!nextDateIso) return;
    const next = new Date(
      `${nextDateIso.slice(0, 4)}-${nextDateIso.slice(4, 6)}-${nextDateIso.slice(6, 8)}T00:00:00Z`,
    );
    next.setUTCDate(next.getUTCDate() + 1);
    const endDate = next.toISOString().slice(0, 10).replaceAll("-", "");
    const details = t(
      en,
      "এটি আনুমানিক স্মরণিকা, চিকিৎসাগত অনুমোদন নয়। রক্তদানের আগে হাসপাতাল বা চিকিৎসকের মূল্যায়ন নিন।",
      "Estimate reminder only; this is not medical clearance. Contact a hospital or clinician before donating.",
    )
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MadhuBlood//Donation Estimate//EN",
      "BEGIN:VEVENT",
      `UID:madhublood-${nextDateIso}@madhublood.local`,
      `DTSTAMP:${new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")}`,
      `DTSTART;VALUE=DATE:${nextDateIso}`,
      `DTEND;VALUE=DATE:${endDate}`,
      `SUMMARY:${t(en, "রক্তদানের তারিখ যাচাই করুন", "Check blood donation availability")}`,
      `DESCRIPTION:${details}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "madhublood-donation-estimate.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleToggleAvailability() {
    setBusy(true);
    try {
      const saved = await donorsApi.update({
        available: !available,
      });
      qc.setQueryData(["profile"], saved);
      await qc.invalidateQueries({ queryKey: ["donors"] });
      toast.success(
        available
          ? t(en, "উপলব্ধতা বন্ধ করা হয়েছে", "Availability paused")
          : t(
              en,
              "আপনি এখন রক্তদানে প্রস্তুত!",
              "You are now marked available!",
            ),
      );
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`eligibility-card ${available ? "eligible" : "resting"}`}>
      <div className="eligibility-card-header">
        <div className="eligibility-icon-wrap">
          <Clock size={24} className="amber" />
        </div>
        <div>
          <h4>
            {t(en, "আনুমানিক রক্তদান বিরতি", "Estimated donation interval")}
          </h4>
          <p>
            {t(
              en,
              "এটি শেষ যাচাইকৃত রক্তদানের পর ৯০ দিনের একটি সাধারণ স্মরণিকা মাত্র; রক্তদানের যোগ্যতা বা নিরাপত্তা চিকিৎসক/হাসপাতাল নির্ধারণ করবেন।",
              "This is only a general 90-day reminder from the last verified donation. A clinician or hospital decides eligibility and safety.",
            )}
          </p>
        </div>
        {bloodGroup && <span className="blood-type-pill">{bloodGroup}</span>}
      </div>

      {lastDonation && (
        <div className="eligibility-countdown-box">
          <div className="countdown-stat">
            <span className="countdown-number">{daysRemaining}</span>
            <span className="countdown-label">
              {t(en, "আনুমানিক দিন বাকি", "estimated days to reference date")}
            </span>
          </div>

          <div className="countdown-progress-wrap">
            <div className="countdown-progress-labels">
              <span>
                {t(en, "অতিক্রান্ত: ", "Elapsed: ")}
                <strong>
                  {daysPassed} {t(en, "দিন", "days")}
                </strong>
              </span>
              <span>
                {t(en, "আনুমানিক তারিখ: ", "Estimated reference date: ")}
                <strong>{nextDateStr}</strong>
              </span>
            </div>
            <div className="countdown-bar-track">
              <div
                className="countdown-bar-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}
      <div className="eligibility-ready-box">
        {lastDonation && (
          <p className="notice">
            {t(en, "আনুমানিক পরবর্তী তারিখ: ", "Estimated next date: ")}
            <strong>{nextDateStr}</strong>
          </p>
        )}
        <div className="ready-badge-row">
          <span className={`status-pill ${available ? "ready" : "paused"}`}>
            {available
              ? t(
                  en,
                  "সক্রিয় · অনুরোধ পেতে সম্মত",
                  "Available · Agreed to receive requests",
                )
              : t(en, "অনুপলব্ধ", "Unavailable")}
          </span>
          <button
            type="button"
            className="button small secondary"
            disabled={busy}
            onClick={handleToggleAvailability}
          >
            {available
              ? t(en, "বিরতি নিন", "Pause availability")
              : t(en, "অনুরোধ পেতে উপলব্ধ হোন", "Make available for requests")}
          </button>
        </div>
      </div>

      {lastDonation && (
        <div className="eligibility-footer-meta">
          <Calendar size={14} />
          <span>
            {t(en, "সর্বশেষ রক্তদান: ", "Last donation: ")}
            <strong>
              {new Date(lastDonation).toLocaleDateString(
                en ? "en-BD" : "bn-BD",
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                },
              )}
            </strong>
          </span>
          {onNavigateToDonorTab && (
            <button
              type="button"
              onClick={onNavigateToDonorTab}
              className="text-link"
              style={{ marginLeft: "auto" }}
            >
              {t(en, "তারিখ পরিবর্তন করুন →", "Update date →")}
            </button>
          )}
          <button
            type="button"
            className="button small secondary"
            onClick={saveCalendarReminder}
          >
            {t(
              en,
              "ক্যালেন্ডার স্মরণিকা সংরক্ষণ করুন",
              "Save calendar reminder",
            )}
          </button>
        </div>
      )}
      <p className="notice">
        {t(
          en,
          "পরবর্তী তারিখটি আনুমানিক, চিকিৎসাগত অনুমোদন নয়।",
          "The next date is an estimate, not medical clearance.",
        )}
      </p>
    </div>
  );
}
