"use client";
import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import CopyButton from "./CopyButton";
import { formatSize } from "@/lib/format";

type Mode = "text" | "file";

export default function Home() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [slug, setSlug] = useState("");
  const [days, setDays] = useState(3);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);

  useEffect(() => {
    setPassword(localStorage.getItem("share-pw") ?? "");
    fetch("/api/share")
      .then((r) => r.json())
      .then((d) => setNeedsPassword(!!d.passwordRequired))
      .catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLink("");
    const customSlug = slug.trim().toLowerCase();
    if (mode === "text" && !text.trim()) return setError("Enter some text.");
    if (mode === "file" && !file) return setError("Choose a file.");

    setBusy(true);
    try {
      localStorage.setItem("share-pw", password);
      let fileInfo;

      if (mode === "file" && file) {
        // Check the name first so we don't upload a big file for nothing
        if (customSlug) {
          const r = await fetch(`/api/share?slug=${encodeURIComponent(customSlug)}`).then((r) => r.json());
          if (!r.available) throw new Error(r.error ?? "That link name is already taken");
        }
        setProgress(0);
        const blob = await upload(`files/${file.name}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: JSON.stringify({ password, days }),
          multipart: file.size > 50 * 1024 * 1024,
          onUploadProgress: (p) => setProgress(p.percentage),
        });
        fileInfo = { url: blob.url, downloadUrl: blob.downloadUrl, fileName: file.name, size: file.size };
      }

      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: mode, text, file: fileInfo, slug: customSlug, days, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setLink(`${location.origin}/${data.slug}`);
      setText("");
      setFile(null);
      setSlug("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <>
      <h1>Share a file or text</h1>
      <form className="card" onSubmit={submit}>
        <div className="tabs">
          {(["text", "file"] as Mode[]).map((m) => (
            <button key={m} type="button" className={mode === m ? "active" : ""} onClick={() => setMode(m)}>
              {m === "text" ? "Text" : "File"}
            </button>
          ))}
        </div>

        {mode === "text" ? (
          <textarea placeholder="Paste text here…" value={text} onChange={(e) => setText(e.target.value)} />
        ) : (
          <label
            className={`drop ${dragOver ? "over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
            }}
          >
            <input type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            {file ? `${file.name} (${formatSize(file.size)})` : "Click or drop a file here (max 500 MB)"}
          </label>
        )}

        <div className="row">
          <label>
            Custom link (optional)
            <div className="prefix">
              <span>/</span>
              <input placeholder="my-sheet" value={slug} onChange={(e) => setSlug(e.target.value)} />
            </div>
          </label>
          <label>
            Expires after
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
            </select>
          </label>
        </div>

        {needsPassword && (
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        )}

        {progress !== null && (
          <div className="progress">
            <div style={{ width: `${progress}%` }} />
          </div>
        )}
        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy ? (progress !== null ? `Uploading ${Math.round(progress)}%` : "Creating…") : "Create link"}
        </button>

        {link && (
          <div className="result">
            <input readOnly value={link} onFocus={(e) => e.target.select()} />
            <CopyButton value={link} />
            <a className="btn secondary" href={link} target="_blank">
              Open
            </a>
          </div>
        )}
      </form>
    </>
  );
}

