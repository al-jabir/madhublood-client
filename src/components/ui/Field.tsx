import React from "react";

const lowercaseTitleWords = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "from",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);

function titleCaseLabel(label: string) {
  if (/[\u0980-\u09ff]/u.test(label)) return label;
  const words = label.match(/\S+/gu) ?? [];
  return words
    .map((word, index) => {
      const clean = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
      const lower = clean.toLocaleLowerCase();
      if (index > 0 && lowercaseTitleWords.has(lower))
        return word.toLowerCase();
      if (/^[A-Z0-9]{2,}$/.test(clean)) return word;
      const start = word.search(/[\p{L}\p{N}]/u);
      if (start < 0) return word;
      return (
        word.slice(0, start) +
        word[start].toLocaleUpperCase() +
        word.slice(start + 1).toLocaleLowerCase()
      );
    })
    .join(" ");
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <div className="field">
      <label htmlFor={id}>{titleCaseLabel(label)}</label>
      {React.Children.map(children, (child, index) =>
        index === 0 && React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<{ id: string }>, {
              id,
            })
          : child,
      )}
    </div>
  );
}
