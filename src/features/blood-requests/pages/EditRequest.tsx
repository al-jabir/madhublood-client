import { RequestContextFields } from "../components/RequestContextFields";
import { canVolunteer } from "@/utils/volunteer-permissions";
import { useMe } from "@/features/auth/hooks/useMe";
import { requestLabel } from "../request-labels";
import { Field } from "@/components/ui/Field";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { Loading } from "@/components/feedback/Loading";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import { requestsApi } from "@/features/blood-requests/api/blood-requests.api";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import { errorText } from "@/utils/error-text";
import { LocationSelector } from "@/features/locations/components/LocationSelector";
export function EditRequest() {
  const { en } = usePrefs();
  const me = useMe();
  const { id } = useParams();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["request-edit", id],
    queryFn: async () => requestsApi.detail(id),
  });
  if (me.isPending || q.isPending) return <Loading />;
  if (!canVolunteer(me.data, "submit-referrals"))
    return (
      <section className="page">
        <p className="notice">
          {t(
            en,
            "শুধু অনুমোদিত স্বেচ্ছাসেবক ও অ্যাডমিন অনুরোধ সম্পাদনা করতে পারবেন।",
            "Only authorized volunteers and administrators can edit requests.",
          )}
        </p>
        <Link to="/requests">{t(en, "অনুরোধ দেখুন", "View requests")}</Link>
      </section>
    );
  if (q.isError) return <p className="notice error">{errorText(q.error)}</p>;
  const d = q.data;
  if (!d.owner)
    return (
      <section className="page">
        <h1>403</h1>
        <p>
          {t(
            en,
            "শুধু অনুরোধকারী এই অনুরোধ সম্পাদনা করতে পারবেন।",
            "Only the owner can edit this request.",
          )}
        </p>
      </section>
    );
  return (
    <section className="page narrow">
      <div className="page-heading">
        <h1>{t(en, "অনুরোধ সম্পাদনা", "Edit Request")}</h1>
        <p>
          {t(
            en,
            "সম্পাদনার পরে অনুরোধটি আবার যাচাই করা হবে।",
            "Edits return the request to moderation before it can become active.",
          )}
        </p>
      </div>
      <form
        className="panel form-grid"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const data = Object.fromEntries(new FormData(e.currentTarget));
          const selectedTiming = String(data.timing ?? d.timing ?? "scheduled");
          if (
            selectedTiming === "scheduled" &&
            (!data.requiredAt ||
              Date.parse(String(data.requiredAt)) <= Date.now())
          ) {
            toast.error(
              t(
                en,
                "ভবিষ্যতের তারিখ ও সময় নির্বাচন করুন।",
                "Choose a future date and time.",
              ),
            );
            setBusy(false);
            return;
          }
          try {
            await requestsApi.edit(id, {
              ...data,
              ...(d.referral ? { referral: d.referral } : {}),
              units: Number(data.units),
              patientAge: data.patientAge ? Number(data.patientAge) : undefined,
              hemoglobin: data.hemoglobin ? Number(data.hemoglobin) : undefined,
              timing: selectedTiming,
              requiredAt:
                selectedTiming === "scheduled"
                  ? new Date(String(data.requiredAt)).toISOString()
                  : undefined,
              contactConsent: data.contactConsent === "on",
              shareContactWithMembers: data.shareContactWithMembers === "on",
              publicDetailsConsent: data.publicDetailsConsent === "on",
            });
            toast.success(
              t(
                en,
                "আপডেট করে যাচাইয়ের জন্য জমা হয়েছে",
                "Updated and submitted for review",
              ),
            );
            nav("/requests/" + id);
          } catch (err) {
            toast.error(errorText(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <RequestContextFields value={d} />
        {d.referral && (
          <label className="checkbox span2">
            <input type="checkbox" required />
            {t(
              en,
              "পরিবারের সঙ্গে কথা বলে পরিবর্তিত তথ্য ও যোগাযোগের অনুমতি আবার নিশ্চিত করেছি।",
              "I reconfirmed the updated information and contact permission with the family.",
            )}
          </label>
        )}
        {[
          ["representative", t(en, "প্রতিনিধির নাম", "Representative"), "text"],
          ["contact", t(en, "মোবাইল নম্বর", "Mobile number"), "tel"],
          ["hospital", t(en, "হাসপাতাল", "Hospital"), "text"],
          ["units", t(en, "ইউনিট", "Units"), "number"],
        ].map(([name, label, type]) => (
          <Field label={label} key={name}>
            <input
              name={name}
              type={type}
              defaultValue={String(d[name as keyof typeof d] ?? "")}
              required
              min={name === "units" ? 1 : undefined}
              max={name === "units" ? 20 : undefined}
            />
          </Field>
        ))}
        <Field label={t(en, "রক্তদানের সময়", "Donation timing")}>
          <select name="timing" defaultValue={d.timing ?? "scheduled"}>
            <option value="asap">
              {t(en, "ডোনার পাওয়া মাত্রই", "As soon as a donor is available")}
            </option>
            <option value="scheduled">
              {t(en, "নির্দিষ্ট তারিখ ও সময়", "Choose a date and time")}
            </option>
          </select>
        </Field>
        <Field
          label={t(
            en,
            "রক্তদানের তারিখ ও সময় (নির্দিষ্ট সময় হলে)",
            "Donation date and time (for scheduled requests)",
          )}
        >
          <DateTimePicker
            name="requiredAt"
            required={false}
            defaultValue={
              d.timing !== "asap" && d.requiredAt
                ? new Date(
                    new Date(d.requiredAt).getTime() -
                      new Date(d.requiredAt).getTimezoneOffset() * 60000,
                  )
                    .toISOString()
                    .slice(0, 16)
                : ""
            }
          />
        </Field>
        <label className="field">
          {t(en, "এলাকা", "Area")}
          <LocationSelector
            defaultLocationId={d.locationId}
            defaultArea={d.area}
          />
        </label>
        <label className="field">
          {t(en, "রক্তের গ্রুপ", "Blood group")}
          <select name="bloodGroup" defaultValue={d.bloodGroup}>
            {d.referral && (
              <label className="checkbox span2">
                <input type="checkbox" required />
                {t(
                  en,
                  "পরিবারের সঙ্গে কথা বলে পরিবর্তিত তথ্য ও যোগাযোগের অনুমতি আবার নিশ্চিত করেছি।",
                  "I reconfirmed the updated information and contact permission with the family.",
                )}
              </label>
            )}
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label className="field">
          {t(en, "উপাদান", "Component")}
          <select name="component" defaultValue={d.component}>
            {d.referral && (
              <label className="checkbox span2">
                <input type="checkbox" required />
                {t(
                  en,
                  "পরিবারের সঙ্গে কথা বলে পরিবর্তিত তথ্য ও যোগাযোগের অনুমতি আবার নিশ্চিত করেছি।",
                  "I reconfirmed the updated information and contact permission with the family.",
                )}
              </label>
            )}
            {["whole-blood", "red-cells", "platelets", "plasma"].map((s) => (
              <option key={s} value={s}>
                {requestLabel(en, s)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {t(en, "জরুরিতা", "Urgency")}
          <select name="urgency" defaultValue={d.urgency}>
            {d.referral && (
              <label className="checkbox span2">
                <input type="checkbox" required />
                {t(
                  en,
                  "পরিবারের সঙ্গে কথা বলে পরিবর্তিত তথ্য ও যোগাযোগের অনুমতি আবার নিশ্চিত করেছি।",
                  "I reconfirmed the updated information and contact permission with the family.",
                )}
              </label>
            )}
            {["routine", "urgent", "critical"].map((s) => (
              <option key={s} value={s}>
                {requestLabel(en, s)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {t(en, "নির্দেশনা", "Instructions")}
          <textarea
            name="instructions"
            defaultValue={d.instructions}
            maxLength={500}
          />
        </label>
        <label className="checkbox span2">
          <input
            type="checkbox"
            name="publicDetailsConsent"
            defaultChecked={d.publicDetailsConsent}
          />
          {t(
            en,
            "রোগীর সমস্যা, বয়স ও হিমোগ্লোবিন আবেদন কার্ডে প্রকাশে সম্মতি আছে।",
            "I have permission to show the patient's condition, age and hemoglobin on the request.",
          )}
        </label>
        <label className="checkbox span2">
          <input
            name="contactConsent"
            type="checkbox"
            defaultChecked={d.contactConsent}
            required
          />
          {t(
            en,
            "সাড়া দেওয়া রক্তদাতাদের সঙ্গে যোগাযোগের তথ্য শেয়ার করতে সম্মত।",
            "I consent to sharing my contact with accepting donors.",
          )}
        </label>
        <label className="checkbox span2">
          <input
            type="checkbox"
            name="shareContactWithMembers"
            defaultChecked={d.shareContactWithMembers}
          />
          {t(
            en,
            "সক্রিয় অনুরোধে লগইন করা ব্যবহারকারীদের আমার নম্বর দেখাতে সম্মত।",
            "Show my contact number to signed-in users while this request is active.",
          )}
        </label>
        <button className="button" disabled={busy}>
          {t(en, "সংরক্ষণ করে আবার জমা দিন", "Save and resubmit")}
        </button>
        <Link className="button secondary" to={"/requests/" + id}>
          {t(en, "সম্পাদনা বাতিল", "Cancel editing")}
        </Link>
      </form>
    </section>
  );
}
