import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { emergencyContactsApi } from "../api/emergency-contacts.api";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import {
  Building2,
  Droplets,
  HeartHandshake,
  Phone,
  Clock,
  MapPin,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ContactType = "hospital" | "blood-bank" | "donor-association";

const TYPE_LABELS: Record<ContactType, { bn: string; en: string }> = {
  hospital: { bn: "হাসপাতাল", en: "Hospitals" },
  "blood-bank": { bn: "রক্ত ব্যাংক", en: "Blood Banks" },
  "donor-association": { bn: "রক্তদাতা সমিতি", en: "Donor Associations" },
};

const TYPE_ICONS: Record<ContactType, LucideIcon> = {
  hospital: Building2,
  "blood-bank": Droplets,
  "donor-association": HeartHandshake,
};

export function EmergencyContacts() {
  const { en } = usePrefs();
  const {
    data: contacts,
    isPending,
    error,
  } = useQuery({
    queryKey: ["emergency-contacts"],
    queryFn: ({ signal }) => emergencyContactsApi.list(signal),
    staleTime: 600000,
  });

  const byType = useMemo(
    () =>
      (contacts ?? []).reduce(
        (acc, c) => {
          (acc[c.type] ??= []).push(c);
          return acc;
        },
        {} as Record<ContactType, NonNullable<typeof contacts>>,
      ),
    [contacts],
  );

  if (isPending) {
    return (
      <section className="emergency-section section-wrapper">
        <p>
          {t(en, "জরুরি কনটাক্ট লোড হচ্ছে…", "Loading emergency contacts…")}
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="emergency-section section-wrapper">
        <p>
          {t(
            en,
            "কনটাক্ট লোড করতে সমস্যা হেছে।",
            "Could not load emergency contacts.",
          )}
        </p>
      </section>
    );
  }

  return (
    <section className="emergency-section section-wrapper">
      <div className="section-header-row">
        <div>
          <div className="section-pill-tag">
            <Phone size={14} />
            <span>{t(en, "জরুরি কনটাক্ট", "Emergency Contacts")}</span>
          </div>
          <h2 className="section-title">
            {t(en, "জরুরি সময়ে যোগাযোগ করুন", "Contact in an Emergency")}
          </h2>
          <p className="section-subtitle">
            {t(
              en,
              "মধুপুরের হাসপাতাল, রক্ত ব্যাংক ও রক্তদাতা সমিতির ফোন নম্বর। জরুরি হলে নিকটস্থ হাসপাতালে ফোন করুন।",
              "Hospitals, blood banks, and donor associations in Madhupur. Call the nearest hospital in an emergency.",
            )}
          </p>
        </div>
      </div>

      <div className="emergency-contacts-grid">
        {Object.entries(byType).map(([typeKey, items]) => {
          const type = typeKey as ContactType;
          const Icon = TYPE_ICONS[type];
          const label = TYPE_LABELS[type];
          return (
            <div
              key={typeKey}
              className={`emergency-type-group emergency-type-group-${type}`}
            >
              <div className="emergency-type-header">
                <Icon size={18} />
                <span>{en ? label.en : label.bn}</span>
              </div>
              <div
                className={`emergency-contact-cards emergency-contact-cards-${type}`}
              >
                {items.map((c) => (
                  <a
                    key={c.id}
                    href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`}
                    className="emergency-contact-card"
                  >
                    <div className="emergency-card-icon">
                      <Icon size={16} />
                    </div>
                    <div className="emergency-card-body">
                      <div className="emergency-card-name">
                        {en ? c.nameEn : c.nameBn}
                      </div>
                      <div className="emergency-card-address">
                        <MapPin size={12} />
                        <span>{en ? c.addressEn : c.addressBn}</span>
                      </div>
                      <div className="emergency-card-phone">
                        <Phone size={12} />
                        <span>{c.phone}</span>
                      </div>
                      {c.emergency24h && (
                        <span className="emergency-badge-24h">
                          <Clock size={11} />
                          {t(en, "২৪ ঘণ্টা", "24 Hours")}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="emergency-disclaimer">
        <p>
          {t(
            en,
            "এই প্ল্যাটফর্মটি কোনো ব্লাড ব্যাংক বা ক্লিনিকাল পরিষেবা নয়। রক্তদান ও ক্রস-ম্যাচিং সর্বদা নিবন্ধিত চিকিৎসাকর্মীর তত্ত্বাবধানে সম্পন্ন করুন।",
            "This platform is not a blood bank or clinical service. Always complete donation and cross-matching under registered medical supervision.",
          )}
        </p>
      </div>
    </section>
  );
}
