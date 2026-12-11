import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { demoApi } from "./api/demo.api";
import { usePrefs } from "@/store/preferences.store";
import { t } from "@/i18n/translate";
import { toast } from "sonner";
import { errorText } from "@/utils/error-text";
import { qc } from "@/lib/query-client";
export function DemoExamples({
  manage = false,
  enabled = true,
  kind,
}: {
  manage?: boolean;
  enabled?: boolean;
  kind?: "donor" | "request";
}) {
  const { en } = usePrefs();
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["demo-data", manage ? "manage" : "public"],
    queryFn: manage ? demoApi.manage : demoApi.list,
    retry: false,
    enabled,
    staleTime: manage ? 120000 : 15000,
    refetchOnWindowFocus: !manage,
  });
  async function change(clear: boolean) {
    if (
      clear &&
      !confirm(
        t(
          en,
          "শুধু demo উদাহরণগুলো মুছবেন? বাস্তব তথ্য অপরিবর্তিত থাকবে।",
          "Clear only demo examples? Real records will stay unchanged.",
        ),
      )
    )
      return;
    setBusy(true);
    try {
      if (clear) await demoApi.clear();
      else await demoApi.generate();
      await qc.invalidateQueries({ queryKey: ["demo-data"] });
      setPage(0);
      toast.success(t(en, "Demo তথ্য আপডেট হয়েছে", "Demo data updated"));
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  async function setVisibility(value: boolean) {
    setBusy(true);
    try {
      await demoApi.visibility(value);
      await qc.invalidateQueries({ queryKey: ["demo-data"] });
      toast.success(
        value
          ? t(en, "ডেমো কার্ড চালু হয়েছে", "Demo cards are now visible")
          : t(en, "ডেমো কার্ড লুকানো হয়েছে", "Demo cards are now hidden"),
      );
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  const publicVisible = q.data?.enabled ?? Boolean(q.data?.total);
  if (!manage && (!publicVisible || !q.data?.total || q.isError)) return null;
  const allItems = q.data?.items ?? [];
  const items = kind ? allItems.filter((item) => item.kind === kind) : allItems;
  const pages = Math.ceil(items.length / 9);
  return (
    <section className="panel demo-examples">
      <span className="badge">
        {t(en, "ডেমো · কাল্পনিক উদাহরণ", "DEMO · Fictional examples")}
      </span>
      <h2>
        {kind === "donor"
          ? t(en, "রক্তদাতা কার্ড · ডেমো", "Donor cards · demo")
          : kind === "request"
            ? t(en, "রক্তের অনুরোধ · ডেমো", "Blood requests · demo")
            : t(en, "কার্ডগুলো কীভাবে দেখাবে", "Explore example cards")}
      </h2>
      <p>
        {t(
          en,
          kind === "donor"
            ? "এগুলো কাল্পনিক রক্তদাতা কার্ড; বাস্তব ব্যক্তি, যোগাযোগ বা রক্তদাতা অনুসন্ধানের অংশ নয়।"
            : kind === "request"
              ? "এগুলো কাল্পনিক রক্তের অনুরোধ; বাস্তব জরুরি অনুরোধ, matching বা notification নয়।"
              : "২৫টি রক্তদাতা ও ২৫টি অনুরোধের উদাহরণ। বাস্তব জরুরি অনুরোধ নয়। যোগাযোগ, matching বা notification হয় না।",
          kind === "donor"
            ? "Fictional donor cards only. They are not real people, contact details or part of donor search."
            : kind === "request"
              ? "Fictional blood requests only. They are not real emergencies and do not trigger matching or notifications."
              : "25 donor and 25 request examples. These are not real emergencies. No contact, matching or notifications are available.",
        )}
      </p>
      {manage && (
        <div className="demo-actions">
          <button
            className="button"
            disabled={busy || !items.length}
            onClick={() => void setVisibility(!q.data?.enabled)}
          >
            {q.data?.enabled
              ? t(en, "পাবলিক demo বন্ধ করুন", "Hide public demo")
              : t(en, "পাবলিক demo চালু করুন", "Show public demo")}
          </button>
          <button
            className="button secondary"
            disabled={busy || q.isPending}
            onClick={() => void change(false)}
          >
            {t(en, "৫০টি demo যোগ করুন", "Generate 50 demos")}
          </button>
          <button
            className="button secondary"
            disabled={busy || !items.length}
            onClick={() => void change(true)}
          >
            {t(en, "সব demo মুছুন", "Clear all demos")}
          </button>
        </div>
      )}
      {q.isError && manage && <p role="alert">{errorText(q.error)}</p>}
      <p role="status">
        {items.length} {t(en, "টি demo উদাহরণ", "demo examples")} ·{" "}
        {manage && q.data?.enabled
          ? t(en, "পাবলিক পেজে দেখা যাচ্ছে", "visible on public pages")
          : manage
            ? t(en, "পাবলিক পেজে লুকানো", "hidden from public pages")
            : t(en, "শুধু ডেমো", "demo only")}
      </p>
      <div className="card-grid">
        {items.slice(page * 9, page * 9 + 9).map((item) => (
          <article className="donor-card" key={item.name}>
            <div className="card-top">
              <span className="blood-type">{item.bloodGroup}</span>
              <span className="badge">{t(en, "ডেমো", "Demo")}</span>
            </div>
            <h3>{item.name}</h3>
            <p>{item.area}</p>
            <p>
              {item.kind === "donor"
                ? t(
                    en,
                    "কাল্পনিক রক্তদাতা · যোগাযোগ নেই",
                    "Fictional donor · no contact",
                  )
                : `${item.hospital ?? t(en, "উদাহরণ হাসপাতাল", "Example hospital")} · ${item.units ?? 1} ${t(en, "ইউনিট প্রয়োজন", "units needed")}`}
            </p>
            <small>{t(en, "শুধু দেখার জন্য", "Preview only")}</small>
          </article>
        ))}
      </div>
      {pages > 1 && (
        <div className="demo-actions">
          <button
            className="button secondary"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            {t(en, "আগের", "Previous")}
          </button>
          <span>
            {page + 1} / {pages}
          </span>
          <button
            className="button secondary"
            disabled={page + 1 >= pages}
            onClick={() => setPage(page + 1)}
          >
            {t(en, "পরের", "Next")}
          </button>
        </div>
      )}
    </section>
  );
}
