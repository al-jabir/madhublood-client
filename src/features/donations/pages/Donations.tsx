import { useState } from "react";
import { DatePicker } from "@/components/ui/DatePicker";
import { useCursorNavigation } from "@/hooks/useCursorNavigation";
import { CursorPager } from "@/components/common/CursorPager";
import { donationsApi } from "@/features/donations/api/donations.api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { qc } from "@/lib/query-client";
import { Loading } from "@/components/feedback/Loading";
import { Failure } from "@/components/feedback/Failure";
import { Empty } from "@/components/feedback/Empty";
import { Field } from "@/components/ui/Field";
import { errorText } from "@/utils/error-text";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import { locationLabel } from "@/utils/location-label";
import { LocationSelector } from "@/features/locations/components/LocationSelector";
import { Award, Trash2 } from "lucide-react";

export function Donations() {
  const { en } = usePrefs();
  const [date, setDate] = useState("");
  const pagination = useCursorNavigation("");
  const q = useQuery({
    queryKey: ["donations", pagination.after],
    queryFn: ({ signal }) => donationsApi.list(pagination.after, signal),
    placeholderData: keepPreviousData,
  });
  const summary = useQuery({
    queryKey: ["donations", "summary"],
    queryFn: donationsApi.summary,
  });
  const linkableRequests = useQuery({
    queryKey: ["donations", "linkable-requests"],
    queryFn: donationsApi.linkableRequests,
  });
  return (
    <div className="panel">
      <h2>{t(en, "আমার রক্তদানের ইতিহাস", "My Donation History")}</h2>
      <form
        className="inline-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (!date) {
            toast.error(
              t(
                en,
                "প্রথমে রক্তদানের তারিখ নির্বাচন করুন",
                "Choose a donation date first",
              ),
            );
            return;
          }
          try {
            const values = Object.fromEntries(new FormData(form));
            if (!values.request) delete values.request;
            await donationsApi.record(values);
            qc.invalidateQueries({ queryKey: ["donations"] });
            toast.success(
              t(en, "রক্তদান নথিভুক্ত হয়েছে", "Donation recorded"),
            );
            form.reset();
            setDate("");
            qc.invalidateQueries({ queryKey: ["community-stats"] });
            qc.invalidateQueries({ queryKey: ["donations", "summary"] });
            qc.invalidateQueries({ queryKey: ["profile"] });
          } catch (e) {
            toast.error(errorText(e));
          }
        }}
      >
        <Field label={t(en, "রক্তদানের তারিখ", "Donation date")}>
          <DatePicker
            name="date"
            value={date}
            onChange={setDate}
            required
            max={new Date().toLocaleDateString("en-CA")}
          />
        </Field>
        <Field
          label={t(
            en,
            "মধুপুরের হাসপাতাল / চিকিৎসাকেন্দ্র",
            "Hospital or care center in Madhupur",
          )}
        >
          <input name="hospital" required minLength={2} maxLength={150} />
        </Field>
        <Field
          label={t(
            en,
            "রক্তদানের এলাকা (মধুপুর) / Donation location (Madhupur)",
            "Donation location (Madhupur)",
          )}
        >
          <LocationSelector />
        </Field>
        {!!linkableRequests.data?.items.length && (
          <Field
            label={t(
              en,
              "সম্পন্ন রক্তের অনুরোধের সঙ্গে যুক্ত করুন (ঐচ্ছিক)",
              "Link to a completed blood request (optional)",
            )}
          >
            <select name="request" defaultValue="">
              <option value="">
                {t(en, "কোনো অনুরোধ নয়", "No linked request")}
              </option>
              {linkableRequests.data.items.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.bloodGroup} · {request.hospital} ·{" "}
                  {request.timing === "asap"
                    ? t(en, "যত দ্রুত সম্ভব", "ASAP")
                    : new Date(request.requiredAt).toLocaleDateString(
                        en ? "en-BD" : "bn-BD",
                      )}
                </option>
              ))}
            </select>
          </Field>
        )}
        <button className="button">
          {t(en, "রক্তদান নথিভুক্ত করুন", "Record donation")}
        </button>
      </form>
      {summary.data && (
        <div className="list-row">
          <Award className="red" />
          {t(en, "যাচাইকৃত মোট রক্তদান", "Verified donations")}:{" "}
          {summary.data.totalDonations}
          {summary.data.lastDonation
            ? ` · ${t(en, "সর্বশেষ রক্তদান", "Last donation")}: ${summary.data.lastDonation}`
            : ""}
          {summary.data.nextEligibleDate
            ? ` · ${t(en, "পরবর্তী আনুমানিক তারিখ", "Estimated next date")}: ${summary.data.nextEligibleDate}`
            : ""}
          {summary.data.milestone
            ? ` · ${t(en, "মাইলফলক", "Milestone")}: ${summary.data.milestone}`
            : ""}
        </div>
      )}
      {q.isError && q.data && (
        <p className="notice" role="status">
          {t(
            en,
            "সংরক্ষিত ইতিহাস দেখানো হচ্ছে; refresh ব্যর্থ হয়েছে।",
            "Showing cached history; refresh failed.",
          )}
        </p>
      )}
      {q.isError && !q.data ? (
        <Failure error={q.error} />
      ) : q.isPending ? (
        <Loading />
      ) : q.data.items.length ? (
        q.data.items.map((d) => (
          <div className="list-row" key={d._id}>
            <Heart className="red" />
            {d.date} · {d.hospital} ·{" "}
            {locationLabel(d, en) || t(en, "মধুপুর", "Madhupur")} ·{" "}
            {d.status === "verified"
              ? t(en, "যাচাইকৃত", "Verified")
              : d.status === "rejected"
                ? t(en, "প্রত্যাখ্যাত", "Rejected")
                : t(en, "যাচাই অপেক্ষমাণ", "Pending verification")}
            {d.status === "pending" && (
              <button
                type="button"
                className="button small secondary"
                aria-label={t(en, "রেকর্ড মুছুন", "Delete record")}
                onClick={async () => {
                  try {
                    await donationsApi.remove(d._id);
                    await qc.invalidateQueries({ queryKey: ["donations"] });
                    toast.success(
                      t(en, "রেকর্ড মুছে ফেলা হয়েছে", "Record deleted"),
                    );
                  } catch (e) {
                    toast.error(errorText(e));
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))
      ) : (
        <Empty />
      )}
      <CursorPager
        navigation={pagination}
        nextCursor={q.data?.nextCursor}
        busy={q.isFetching}
      />
    </div>
  );
}
