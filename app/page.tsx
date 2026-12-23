"use client";
import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import CopyButton from "./CopyButton";
import { formatSize, timeLeft } from "@/lib/format";
import { fileKind } from "@/lib/fileKind";
import { CheckIcon, FileIcon, TextIcon, UploadIcon, XIcon } from "./icons";

type Mode = "text" | "file";
type Recent = { slug: string; kind: Mode; label: string; expiresAt: number };
const RECENT_KEY = "pidge-recent";

function loadRecent(): Recent[] {
  try {
    const list: Recent[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return list.filter((r) => r.expiresAt > Date.now());
  } catch {
    return [];
  }
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [slug, setSlug] = useState("");
  const [days, setDays] = useState(3);
  const [password, setPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [host, setHost] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPassword(localStorage.getItem("share-pw") ?? "");
    setRecent(loadRecent());
    setHost(location.host);
    fetch("/api/share")
      .then((r) => r.json())
      .then((d) => setNeedsPassword(!!d.passwordRequired))
      .catch(() => {});
  }, []);

  function saveRecent(list: Recent[]) {
    setRecent(list);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLink("");
    const customSlug = slug.trim().toLowerCase();
    if (mode === "text" && !text.trim()) return setError("Type or paste some text first.");
    if (mode === "file" && !file) return setError("Choose a file first.");

    setBusy(true);
    try {
      if (needsPassword) localStorage.setItem("share-pw", password);
      let fileInfo;

      if (mode === "file" && file) {
        // Check the name first so we don't upload a big file for nothing
        if (customSlug) {
          const r = await fetch(`/api/share?slug=${encodeURIComponent(customSlug)}`).then((r) => r.json());
          if (!r.available) throw new Error(r.error ?? "That link name is already taken.");
        }
        setProgress(0);
        const blob = await upload(`files/${file.name}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: JSON.stringify({ password, days }),
          multipart: file.size > 50 * 1024 * 1024,
          onUploadProgress: (p) => setProgress(p.percentage),
        }).catch((err: Error) => {
          throw new Error(
            /client token/i.test(err.message) && needsPassword ? "Wrong password." : err.message,
          );
        });
        fileInfo = { url: blob.url, downloadUrl: blob.downloadUrl, fileName: file.name, size: file.size };
      }

      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: mode, text, file: fileInfo, slug: customSlug, days, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      setLink(`${location.origin}/${data.slug}`);
      const label = mode === "file" ? file!.name : text.trim().split("\n")[0].slice(0, 80);
      saveRecent(
        [{ slug: data.slug, kind: mode, label, expiresAt: Date.now() + days * 86400_000 }, ...recent].slice(0, 15),
      );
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

  const kind = file ? fileKind(file.name) : null;

  return (
    <>
      <h1 className="title">Send a file or text</h1>
      <p className="subtitle">Get a link you can open on any device. It deletes itself when it expires.</p>

      <form className="card" onSubmit={submit}>
        <div className="tabs" role="tablist">
          <button type="button" className={mode === "text" ? "active" : ""} onClick={() => setMode("text")}>
            <TextIcon /> Text
          </button>
          <button type="button" className={mode === "file" ? "active" : ""} onClick={() => setMode("file")}>
            <FileIcon /> File
          </button>
        </div>

        {mode === "text" ? (
          <textarea
            placeholder="Type or paste text here…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />
        ) : file && kind ? (
          <div className="file-chip">
            <span className="badge" style={{ background: kind.color }}>
              {kind.ext}
            </span>
            <div className="meta">
              <div className="name">{file.name}</div>
              <div className="size">{formatSize(file.size)}</div>
            </div>
            <button type="button" className="icon-btn" onClick={() => setFile(null)} aria-label="Remove file" disabled={busy}>
              <XIcon />
            </button>
          </div>
        ) : (
          <div
            className={`drop ${dragOver ? "over" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => fileInput.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInput.current?.click()}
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
            <span className="drop-icon">
              <UploadIcon />
            </span>
            <span>
              <strong>Click to choose</strong> or drag a file here
            </span>
            <span className="muted">Up to 500 MB</span>
          </div>
        )}
        <input
          ref={fileInput}
          type="file"
          hidden
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />

        <div className="row">
          <label className="field">
            <span className="field-label">Custom link (optional)</span>
            <div className="slug-input">
              <span>
                <b className="host">{host}</b>/
              </span>
              <input
                placeholder="my-sheet"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                maxLength={50}
              />
            </div>
          </label>
          <label className="field">
            <span className="field-label">Expires after</span>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
            </select>
          </label>
        </div>

        {needsPassword && (
          <label className="field">
            <span className="field-label">Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        )}

        {progress !== null && (
          <div className="progress" aria-label="Upload progress">
            <div style={{ width: `${progress}%` }} />
          </div>
        )}
        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn-lg full" disabled={busy}>
          {busy ? (progress !== null ? `Uploading… ${Math.round(progress)}%` : "Creating link…") : "Create link"}
        </button>

        {link && (
          <div className="success">
            <div className="success-title">
              <CheckIcon /> Link ready
            </div>
            <div className="link-bar">
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
              <CopyButton value={link} label="Copy" className="" />
              <a className="btn secondary" href={link} target="_blank" rel="noreferrer">
                Open
              </a>
            </div>
          </div>
        )}
      </form>

      {recent.length > 0 && (
        <section className="recent">
          <h2>Your recent links (this browser)</h2>
          <ul>
            {recent.map((r) => {
              const k = r.kind === "file" ? fileKind(r.label) : { ext: "TXT", color: "#64748b" };
              return (
                <li key={r.slug}>
                  <span className="kind" style={{ background: k.color }}>
                    {k.ext}
                  </span>
                  <div className="r-main">
                    <a className="r-slug" href={`/${r.slug}`} target="_blank" rel="noreferrer">
                      /{r.slug}
                    </a>
                    <div className="r-sub">
                      {r.label} · expires {timeLeft(r.expiresAt)}
                    </div>
                  </div>
                  <CopyButton value={`${location.origin}/${r.slug}`} label="Copy" className="icon-btn" />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove from list"
                    onClick={() => saveRecent(recent.filter((x) => x.slug !== r.slug))}
                  >
                    <XIcon size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
