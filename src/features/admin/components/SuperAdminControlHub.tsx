import {
  ClipboardList,
  FileText,
  Flag,
  MapPin,
  Megaphone,
  Settings2,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { t } from "@/i18n/translate";

const controls = [
  {
    section: "users",
    Icon: UsersRound,
    en: "Users & Roles",
    bn: "ব্যবহারকারী ও ভূমিকা",
    hintEn: "Manage accounts and access",
    hintBn: "অ্যাকাউন্ট ও প্রবেশাধিকার পরিচালনা করুন",
  },
  {
    section: "locations",
    Icon: MapPin,
    en: "Madhupur Locations",
    bn: "মধুপুরের এলাকা",
    hintEn: "Manage the approved Madhupur areas",
    hintBn: "অনুমোদিত মধুপুরের এলাকা পরিচালনা করুন",
  },
  {
    section: "settings",
    Icon: Settings2,
    en: "Site Settings",
    bn: "সাইট সেটিংস",
    hintEn: "Control site availability and notices",
    hintBn: "সাইট চালু থাকা ও বিজ্ঞপ্তি নিয়ন্ত্রণ করুন",
  },
  {
    section: "audit-logs",
    Icon: ClipboardList,
    en: "Audit Logs",
    bn: "কার্যক্রমের রেকর্ড",
    hintEn: "Review important site changes",
    hintBn: "সাইটের গুরুত্বপূর্ণ পরিবর্তন দেখুন",
  },
  {
    section: "tickets",
    Icon: FileText,
    en: "Support Tickets",
    bn: "সহায়তা অনুরোধ",
    hintEn: "Respond to community support requests",
    hintBn: "কমিউনিটির সহায়তা অনুরোধের জবাব দিন",
  },
  {
    section: "reports",
    Icon: Flag,
    en: "Reports",
    bn: "অভিযোগ",
    hintEn: "Review site-wide reports",
    hintBn: "সাইটজুড়ে পাঠানো অভিযোগ পর্যালোচনা করুন",
  },
  {
    section: "community",
    Icon: Megaphone,
    en: "Announcements",
    bn: "ঘোষণা",
    hintEn: "Publish or update site announcements",
    hintBn: "সাইটের ঘোষণা প্রকাশ বা হালনাগাদ করুন",
  },
] as const;

export function SuperAdminControlHub({ en }: { en: boolean }) {
  return (
    <section className="admin-dashboard-hub super-admin-control-hub">
      <header className="admin-management-actions-section">
        <h2 className="admin-hub-title">
          {t(en, "সাইট নিয়ন্ত্রণ", "Site Control")}
        </h2>
        <p>
          {t(
            en,
            "এখান থেকে MadhuBlood-এর ব্যবহারকারী, অনুমতি ও সাইট-ব্যাপী সেটিংস পরিচালনা করুন।",
            "Manage MadhuBlood accounts, access, and site-wide settings from one workspace.",
          )}
        </p>
      </header>
      <div className="admin-hub-actions-grid">
        {controls.map(({ section, Icon, en: titleEn, bn, hintEn, hintBn }) => (
          <Link
            key={section}
            to={`/admin?section=${section}`}
            className="admin-hub-action-btn"
          >
            <div className="action-btn-icon">
              <Icon size={18} />
            </div>
            <div className="action-btn-text">
              <strong>{t(en, bn, titleEn)}</strong>
              <small>{t(en, hintBn, hintEn)}</small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
