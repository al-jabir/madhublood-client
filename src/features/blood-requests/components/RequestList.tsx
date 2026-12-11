import { requestLabel } from "../request-labels";
import { Loading } from "@/components/feedback/Loading";
import { requestsApi } from "@/features/blood-requests/api/blood-requests.api";
import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Droplets, ArrowUpRight, MapPin, Clock } from "lucide-react";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import { Failure } from "@/components/feedback/Failure";
import { Empty } from "@/components/feedback/Empty";
import { Pager } from "@/components/ui/Pager";
import { locationLabel } from "@/utils/location-label";

export function RequestList({ compact = false }: { compact?: boolean }) {
  const { en } = usePrefs();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("active");
  const q = useQuery({
    queryKey: ["requests", status, page],
    queryFn: ({ signal }) => requestsApi.list(page, status, signal),
    placeholderData: keepPreviousData,
  });
  if (q.isPending) return <Loading />;
  if (q.isError && !q.data) return <Failure error={q.error} />;
  return (
    <>
      {!compact && (
        <div
          className="button-row"
          role="group"
          aria-label={t(en, "আবেদনের অবস্থা", "Request status")}
        >
          {(["active", "completed", "expired"] as const).map((value) => (
            <button
              key={value}
              className={`button ${status === value ? "" : "secondary"}`}
              aria-pressed={status === value}
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
            >
              {requestLabel(en, value)}
            </button>
          ))}
        </div>
      )}
      {q.isError && q.data && (
        <p className="notice" role="status">
          {t(
            en,
            "দেখানো তথ্য সংরক্ষিত। নতুন তথ্য আনা যায়নি।",
            "Showing cached requests; refresh failed.",
          )}
        </p>
      )}
      {!q.data.items.length ? (
        <Empty
          text={t(
            en,
            status === "completed"
              ? "এখনো কোনো সম্পন্ন অনুরোধ নেই।"
              : status === "expired"
                ? "এখনো কোনো মেয়াদোত্তীর্ণ অনুরোধ নেই।"
                : "এই মুহূর্তে কোনো যাচাইকৃত সক্রিয় অনুরোধ নেই।",
            status === "completed"
              ? "No completed requests yet."
              : status === "expired"
                ? "No expired requests yet."
                : "There are no verified active requests right now.",
          )}
        />
      ) : (
        <div className="card-grid">
          {q.data.items.slice(0, compact ? 3 : 12).map((r) => (
            <Link to={"/requests/" + r.id} className="request-card" key={r.id}>
              <div className="card-top">
                <span className="blood-type">{r.bloodGroup}</span>
                <span className={"badge " + r.urgency}>
                  {requestLabel(en, r.urgency)}
                </span>
                {status !== "active" && (
                  <span className="badge">{requestLabel(en, status)}</span>
                )}
              </div>
              <h3>{r.hospital}</h3>
              {r.patientReason && <p>{r.patientReason}</p>}
              {(r.patientAge !== undefined || r.hemoglobin !== undefined) && (
                <p>
                  {[
                    r.patientAge !== undefined
                      ? `${t(en, "বয়স", "Age")}: ${r.patientAge}`
                      : "",
                    r.hemoglobin !== undefined
                      ? `Hb: ${r.hemoglobin} g/dL`
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              <p>
                <MapPin size={15} />
                {locationLabel(r, en)}
              </p>
              <p>
                <Droplets size={15} />
                {r.units} {t(en, "ইউনিট", "units")} ·{" "}
                {requestLabel(en, r.component)}
              </p>
              <p>
                <Clock size={15} />
                {r.timing === "asap"
                  ? t(en, "ডোনার পাওয়া মাত্রই", "As soon as available")
                  : r.requiredAt
                    ? new Date(r.requiredAt).toLocaleString(
                        en ? "en-BD" : "bn-BD",
                      )
                    : ""}
              </p>
              <div className="card-link">
                {t(en, "বিস্তারিত ও সাড়া দিন", "View request")}
                <ArrowUpRight size={18} />
              </div>
            </Link>
          ))}
        </div>
      )}
      {!compact && <Pager page={page} total={q.data.total} setPage={setPage} />}
    </>
  );
}
