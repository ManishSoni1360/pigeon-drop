"use client";
import { useState } from "react";
import { CheckIcon } from "./icons";

export default function CopyButton({
  value,
  label = "Copy",
  className = "secondary",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          // Fallback for non-secure contexts / older browsers
          const t = document.createElement("textarea");
          t.value = value;
          document.body.appendChild(t);
          t.select();
          document.execCommand("copy");
          t.remove();
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? (
        <>
          <CheckIcon size={16} /> Copied
        </>
      ) : (
        label
      )}
    </button>
  );
}
