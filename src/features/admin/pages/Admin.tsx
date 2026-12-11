import { useCursorNavigation } from "@/hooks/useCursorNavigation";
import { CursorPager } from "@/components/common/CursorPager";
import { SuperAdminControlHub } from "../components/SuperAdminControlHub";
import { AdminDashboardHub } from "../components/AdminDashboardHub";
import "../admin-workspace.css";
import { requestLabel } from "@/features/blood-requests/request-labels";
import { moderationLabel } from "../admin-labels";
import { CommunityOperations } from "@/features/community-tools/components/StaffTools";
import { CoordinationDesk } from "@/features/coordination/components/CoordinationDesk";
import { useState, useEffect, useRef } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Droplets,
  Users,
  ShieldCheck,
  Flag,
  Settings,
  MapPin,
  ClipboardList,
  FlaskConical,
  Menu,
  X,
  ArrowUpRight,
  Sun,
  Moon,
  Languages,
  HeartHandshake,
  Heart,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api/admin.api";
import { qc } from "@/lib/query-client";
import { useMe } from "@/features/auth/hooks/useMe";
import { RequireUser } from "@/features/auth/components/RequireUser";
import { Loading } from "@/components/feedback/Loading";
import { Failure } from "@/components/feedback/Failure";
import { Empty } from "@/components/feedback/Empty";
import { Info } from "@/components/feedback/Info";
import { AccountMenu } from "@/components/common/AccountMenu";
import { Operations, type Tab } from "../components/Operations";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import { errorText } from "@/utils/error-text";
import { locationLabel } from "@/utils/location-label";
export function Admin() {
  const { data: me } = useMe();
  const { en, dark, toggleLang, toggleTheme } = usePrefs();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebar.current?.querySelector<HTMLElement>("button, a")?.focus();
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key === "Tab") {
        const items = Array.from(
          sidebar.current?.querySelectorAll<HTMLElement>(
            "a[href],button:not(:disabled)",
          ) ?? [],
        );
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    const resized = () => {
      if (window.innerWidth > 900) setOpen(false);
    };
    document.addEventListener("keydown", keyboard);
    window.addEventListener("resize", resized);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", keyboard);
      window.removeEventListener("resize", resized);
      previous?.focus();
    };
  }, [open]);
  const [busy, setBusy] = useState(false);
  const allowed = me?.roles.some((r) => ["admin", "super-admin"].includes(r));
  const superAdmin = me?.roles.includes("super-admin");
  const administrator = me?.roles.some((r) =>
    ["admin", "super-admin"].includes(r),
  );
  const entries = superAdmin
    ? [
        {
          key: "overview",
          label: t(en, "সাইট নিয়ন্ত্রণ", "Site Control"),
          icon: LayoutDashboard,
        },
        {
          key: "community",
          label: t(en, "ঘোষণা ও পর্যালোচনা", "Announcements & Review"),
          icon: Flag,
        },
        { key: "reports", label: t(en, "অভিযোগ", "Reports"), icon: Flag },
        {
          key: "tickets",
          label: t(en, "সহায়তা", "Support Tickets"),
          icon: ClipboardList,
        },
        {
          key: "users",
          label: t(en, "ব্যবহারকারী", "Users & Roles"),
          icon: Users,
        },
        { key: "locations", label: t(en, "এলাকা", "Locations"), icon: MapPin },
        {
          key: "audit-logs",
          label: t(en, "কার্যক্রমের রেকর্ড", "Audit Logs"),
          icon: ClipboardList,
        },
        {
          key: "settings",
          label: t(en, "সাইট সেটিংস", "Site Settings"),
          icon: Settings,
        },
      ]
    : [
        {
          key: "community",
          label: t(en, "ঘোষণা ও পর্যালোচনা", "Announcements & Review"),
          icon: Flag,
        },
        {
          key: "coordination",
          label: administrator
            ? t(en, "রক্তের সমন্বয়", "Coordination Desk")
            : t(en, "স্বেচ্ছাসেবক ড্যাশবোর্ড", "Volunteer Desk"),
          icon: HeartHandshake,
        },
        {
          key: "overview",
          label: t(en, "সারসংক্ষেপ", "Overview"),
          icon: LayoutDashboard,
        },
        {
          key: "requests",
          label: t(en, "রক্তের অনুরোধ", "Blood Requests"),
          icon: Droplets,
        },
        {
          key: "donors",
          label: t(en, "রক্তদাতা যাচাই", "Donor Verification"),
          icon: ShieldCheck,
        },
        ...(administrator
          ? [
              {
                key: "donations",
                label: t(
                  en,
                  "রক্তদানের ইতিহাস যাচাই",
                  "Donation Record Review",
                ),
                icon: Heart,
              },
            ]
          : []),
        { key: "reports", label: t(en, "অভিযোগ", "Reports"), icon: Flag },
        ...(administrator
          ? [
              {
                key: "demo-data",
                label: t(en, "ডেমো তথ্য", "Demo Data"),
                icon: FlaskConical,
              },
            ]
          : []),
      ];
  const selected =
    entries.find((entry) => entry.key === params.get("section")) ??
    entries.find(
      (entry) => entry.key === (administrator ? "overview" : "coordination"),
    )!;
  const pagination = useCursorNavigation(selected.key);
  const q = useQuery({
    queryKey: ["moderation", selected.key, pagination.after],
    enabled: !!administrator && ["requests", "donors"].includes(selected.key),
    queryFn: () =>
      adminApi.queue(
        selected.key === "requests"
          ? { requestsAfter: pagination.after }
          : { donorsAfter: pagination.after },
      ),
  });
  const donationQueue = useQuery({
    queryKey: ["moderation", "donations", pagination.after],
    enabled: !!administrator && selected.key === "donations",
    queryFn: () => adminApi.donationQueue(pagination.after),
  });
  async function moderate(path: string, data: unknown) {
    setBusy(true);
    try {
      await adminApi.moderate(path, data);
      await qc.invalidateQueries({ queryKey: ["moderation"] });
      toast.success(t(en, "আপডেট হয়েছে", "Moderation recorded"));
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  async function reviewDonation(id: string, status: "verified" | "rejected") {
    setBusy(true);
    try {
      await adminApi.reviewDonation(id, status);
      await qc.invalidateQueries({ queryKey: ["moderation", "donations"] });
      toast.success(
        t(en, "রক্তদানের রেকর্ড পর্যালোচনা হয়েছে", "Donation record reviewed"),
      );
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <RequireUser adminOnly>
      {!allowed && me?.roles.includes("volunteer") ? (
        <Navigate to="/volunteer" replace />
      ) : !allowed ? (
        <section className="page">
          <Info
            title="403"
            text={t(
              en,
              "শুধু অনুমোদিত কর্মীদের জন্য",
              "Staff permission required",
            )}
          />
        </section>
      ) : (
        <div className="admin-shell">
          {open && (
            <button
              className="admin-backdrop"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
            />
          )}
          <aside
            ref={sidebar}
            id="admin-sidebar"
            className={"admin-sidebar" + (open ? " is-open" : "")}
          >
            <button
              className="icon admin-sidebar-dismiss"
              aria-label={t(en, "মেনু বন্ধ করুন", "Close navigation")}
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
            <Link to="/admin" className="admin-brand">
              <Droplets size={28} />
              <span>
                MadhuBlood
                <small>{t(en, "পরিচালনা কেন্দ্র", "Management Console")}</small>
              </span>
            </Link>
            <p className="admin-nav-label">{t(en, "পরিচালনা", "Workspace")}</p>
            <div
              role="navigation"
              aria-label="Admin navigation"
              className="admin-navigation"
            >
              {entries.map((entry) => (
                <Link
                  key={entry.key}
                  aria-current={selected.key === entry.key ? "page" : undefined}
                  to={`/admin?section=${entry.key}`}
                  onClick={() => setOpen(false)}
                >
                  <entry.icon size={19} />
                  {entry.label}
                </Link>
              ))}
            </div>
            <Link className="admin-site-link" to="/">
              {t(en, "ওয়েবসাইট দেখুন", "View website")}
              <ArrowUpRight size={16} />
            </Link>
          </aside>
          <div className="admin-workspace">
            <div className="admin-topbar">
              <button
                className="icon admin-menu-toggle"
                aria-label="Toggle admin navigation"
                aria-expanded={open}
                aria-controls="admin-sidebar"
                onClick={() => setOpen(!open)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
              <span className="admin-role">
                {superAdmin
                  ? t(en, "সুপার অ্যাডমিন", "Super Admin")
                  : administrator
                    ? t(en, "অ্যাডমিন", "Admin")
                    : t(en, "সমন্বয়কারী", "Coordinator")}
              </span>
              <div className="admin-topbar-actions">
                <Link
                  to="/"
                  className="icon"
                  aria-label={t(en, "মূল সাইট খুলুন", "Open public site")}
                  title={t(en, "মূল সাইট খুলুন", "Open public site")}
                >
                  <ArrowUpRight size={18} />
                </Link>
                <button
                  className="icon"
                  aria-label="Change language"
                  onClick={toggleLang}
                >
                  <Languages size={18} />
                  {en ? "বাংলা" : "EN"}
                </button>
                <button
                  className="icon"
                  aria-label="Toggle theme"
                  onClick={toggleTheme}
                >
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <AccountMenu />
              </div>
            </div>
            <div className="admin-content">
              {administrator && (
                <div className="admin-page-heading">
                  <span>
                    MadhuBlood / {t(en, "পরিচালনা", "Administration")}
                  </span>
                  <h1>{selected.label}</h1>
                  <p>
                    {t(
                      en,
                      "অনুমতি অনুযায়ী তথ্য ও কাজ পরিচালনা করুন।",
                      "Manage records and actions within your assigned permissions.",
                    )}
                  </p>
                </div>
              )}
              {selected.key === "community" ? (
                <CommunityOperations />
              ) : selected.key === "coordination" ? (
                <CoordinationDesk />
              ) : selected.key === "overview" ? (
                superAdmin ? (
                  <SuperAdminControlHub en={en} />
                ) : (
                  <>
                    <AdminDashboardHub />
                    <Operations selected="analytics" />
                    <div className="admin-quick-actions">
                      <Link to="/admin?section=coordination">
                        {t(en, "রক্তের সমন্বয় করুন", "Open coordination desk")}
                        <ArrowUpRight size={18} />
                      </Link>
                      <Link to="/admin?section=requests">
                        {t(
                          en,
                          "অনুরোধ পর্যালোচনা করুন",
                          "Review blood requests",
                        )}
                        <ArrowUpRight size={18} />
                      </Link>
                      <Link to="/admin?section=donors">
                        {t(en, "রক্তদাতা যাচাই করুন", "Verify donor profiles")}
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>
                  </>
                )
              ) : selected.key === "donations" ? (
                <section className="panel admin-queue">
                  {donationQueue.isPending ? (
                    <Loading />
                  ) : donationQueue.isError ? (
                    <Failure error={donationQueue.error} />
                  ) : donationQueue.data.items.length ? (
                    donationQueue.data.items.map((record) => (
                      <div className="list-row" key={record._id}>
                        <span>
                          <strong>
                            {record.date} · {record.hospital}
                          </strong>
                          <small>
                            {locationLabel(record, en)} ·{" "}
                            {t(en, "যাচাই অপেক্ষমাণ", "Pending verification")}
                          </small>
                        </span>
                        <div className="button-row">
                          <button
                            className="button secondary small"
                            disabled={busy}
                            onClick={() =>
                              void reviewDonation(record._id, "verified")
                            }
                          >
                            {t(en, "যাচাই করে অনুমোদন", "Verify & approve")}
                          </button>
                          <button
                            className="button secondary small"
                            disabled={busy}
                            onClick={() =>
                              void reviewDonation(record._id, "rejected")
                            }
                          >
                            {t(en, "প্রত্যাখ্যান", "Reject")}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <Empty
                      text={t(
                        en,
                        "যাচাইয়ের জন্য কোনো রেকর্ড নেই।",
                        "No donation records awaiting review.",
                      )}
                    />
                  )}
                  <CursorPager
                    navigation={pagination}
                    busy={donationQueue.isFetching || busy}
                    nextCursor={donationQueue.data?.nextCursor}
                  />
                </section>
              ) : ["requests", "donors"].includes(selected.key) ? (
                <section className="panel admin-queue">
                  {q.isPending ? (
                    <Loading />
                  ) : q.isError ? (
                    <Failure error={q.error} />
                  ) : selected.key === "requests" ? (
                    q.data.requests.length ? (
                      <div className="admin-table-scroll">
                        <table>
                          <thead>
                            <tr>
                              <th>{t(en, "গ্রুপ", "Group")}</th>
                              <th>
                                {t(en, "হাসপাতাল / এলাকা", "Hospital / area")}
                              </th>
                              <th>{t(en, "অবস্থা", "Status")}</th>
                              <th>{t(en, "পদক্ষেপ", "Actions")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {q.data.requests.map((r) => (
                              <tr key={r._id}>
                                <td>
                                  <span className="blood-type small-type">
                                    {r.bloodGroup}
                                  </span>
                                </td>
                                <td>
                                  <strong>{r.hospital}</strong>
                                  {r.referral && (
                                    <p>
                                      {t(
                                        en,
                                        "পরিবারের হয়ে জমা · ফোনে নিশ্চিত",
                                        "On behalf of family · phone confirmed",
                                      )}
                                      {r.referral.sourceUrl && (
                                        <>
                                          {" "}
                                          ·{" "}
                                          <a
                                            href={r.referral.sourceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                          >
                                            {t(en, "উৎস দেখুন", "View source")}
                                          </a>
                                        </>
                                      )}
                                    </p>
                                  )}
                                  <small>{locationLabel(r, en)}</small>
                                </td>
                                <td>
                                  <span className="badge">
                                    {requestLabel(en, r.status)}
                                  </span>
                                </td>
                                <td>
                                  <div className="button-row">
                                    {(["submitted", "reported"].includes(
                                      r.status,
                                    )
                                      ? ["verification"]
                                      : ["active", "rejected"]
                                    ).map((status) => (
                                      <button
                                        className="button secondary small"
                                        disabled={busy}
                                        key={status}
                                        onClick={() =>
                                          void moderate(
                                            `/admin/blood-requests/${r._id}`,
                                            { status },
                                          )
                                        }
                                      >
                                        {moderationLabel(en, status)}
                                      </button>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <Empty
                        text={t(
                          en,
                          "পর্যালোচনার জন্য কোনো অনুরোধ নেই।",
                          "No blood requests awaiting review.",
                        )}
                      />
                    )
                  ) : q.data.donors.length ? (
                    q.data.donors.map((d) => (
                      <div className="list-row" key={d._id}>
                        <span>
                          <strong>{d.displayName}</strong>
                          <small>{locationLabel(d, en)}</small>
                        </span>
                        <button
                          className="button secondary"
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                t(
                                  en,
                                  "রক্তদাতার তথ্য আলাদাভাবে যাচাই করেছেন?",
                                  "Has donor verification been independently completed?",
                                ),
                              )
                            )
                              void moderate(
                                `/admin/donors/${d._id}/verify`,
                                {},
                              );
                          }}
                        >
                          {t(en, "যাচাই সম্পন্ন", "Mark verified")}
                        </button>
                      </div>
                    ))
                  ) : (
                    <Empty
                      text={t(
                        en,
                        "যাচাইয়ের জন্য কোনো রক্তদাতা নেই।",
                        "No donors awaiting verification.",
                      )}
                    />
                  )}
                  {q.data && !q.isError && (
                    <CursorPager
                      navigation={pagination}
                      busy={q.isFetching || busy}
                      nextCursor={
                        selected.key === "requests"
                          ? q.data.requestsNextCursor
                          : q.data.donorsNextCursor
                      }
                    />
                  )}
                </section>
              ) : (
                <Operations selected={selected.key as Tab} />
              )}
            </div>
          </div>
        </div>
      )}
    </RequireUser>
  );
}
