import { Field } from "@/components/ui/Field";
import { t } from "@/i18n/translate";
import { usePrefs } from "@/store/preferences.store";
export function RequestContextFields({
  value = {},
}: {
  value?: {
    patientReason?: string;
    representativeRelationship?: string;
    patientAge?: number;
    hemoglobin?: number;
  };
}) {
  const { en } = usePrefs();
  return (
    <>
      <Field
        label={t(
          en,
          "রোগীর সঙ্গে সম্পর্ক (ঐচ্ছিক, private)",
          "Relationship to patient (optional, private)",
        )}
      >
        <input
          name="representativeRelationship"
          maxLength={80}
          defaultValue={value.representativeRelationship}
          placeholder={t(
            en,
            "যেমন: ভাই, আত্মীয়, স্বেচ্ছাসেবক",
            "e.g. sibling, relative, volunteer",
          )}
        />
      </Field>
      <Field
        label={t(
          en,
          "রোগীর সমস্যা / রক্তের প্রয়োজনের কারণ (ঐচ্ছিক)",
          "Patient condition / reason (optional)",
        )}
      >
        <input
          name="patientReason"
          maxLength={200}
          defaultValue={value.patientReason}
        />
      </Field>
      <Field label={t(en, "রোগীর বয়স (ঐচ্ছিক)", "Patient age (optional)")}>
        <input
          name="patientAge"
          type="number"
          min={0}
          max={120}
          defaultValue={value.patientAge ?? ""}
        />
      </Field>
      <Field
        label={t(en, "হিমোগ্লোবিন g/dL (ঐচ্ছিক)", "Hemoglobin g/dL (optional)")}
      >
        <input
          name="hemoglobin"
          type="number"
          min={1}
          max={30}
          step="0.1"
          defaultValue={value.hemoglobin ?? ""}
        />
      </Field>
      <p className="span2">
        {t(
          en,
          "রোগীর নাম, রিপোর্ট বা পরিচয়পত্র দেবেন না। এই তথ্য প্রকাশে সম্মতি না দিলে আবেদনটি কারণ ও বয়স ছাড়াই প্রকাশিত হবে।",
          "Do not include patient names, reports or identity documents. Without consent, the request will be published without these details.",
        )}
      </p>
    </>
  );
}
