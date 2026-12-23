import type { Metadata } from "next";
import Link from "next/link";
import { getShare } from "@/lib/shares";
import { formatSize, timeLeft } from "@/lib/format";
import { fileKind } from "@/lib/fileKind";
import CopyButton from "../CopyButton";
import { ClockIcon, DownloadIcon, LinkOffIcon } from "../icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${slug} — Pidge` };
}

export default async function SharePage({ params }: Props) {
  const { slug } = await params;
  const share = await getShare(slug.toLowerCase());

  if (!share) {
    return (
      <div className="card empty">
        <span className="icon">
          <LinkOffIcon />
        </span>
        <h2>This link has expired or doesn&apos;t exist</h2>
        <p className="muted">Shared links delete themselves after 1–7 days.</p>
        <div>
          <Link href="/" className="btn">
            Send something new
          </Link>
        </div>
      </div>
    );
  }

  const expires = (
    <span>
      <ClockIcon /> Expires {timeLeft(share.expiresAt)}
    </span>
  );

  if (share.type === "text") {
    const lines = share.text.split("\n").length;
    return (
      <div className="card">
        <div className="facts">
          <span>
            {lines} line{lines === 1 ? "" : "s"} · {share.text.length.toLocaleString()} characters
          </span>
          {expires}
        </div>
        <pre>{share.text}</pre>
        <div className="actions">
          <CopyButton value={share.text} label="Copy text" className="btn-lg" />
        </div>
      </div>
    );
  }

  const kind = fileKind(share.fileName);
  return (
    <div className="card">
      <div className="file-view">
        <span className="badge lg" style={{ background: kind.color }}>
          {kind.ext}
        </span>
        <div style={{ minWidth: 0 }}>
          <p className="name">{share.fileName}</p>
          <div className="facts">
            <span>{formatSize(share.size)}</span>
            {expires}
          </div>
        </div>
      </div>
      <a className="btn btn-lg full" href={share.downloadUrl}>
        <DownloadIcon /> Download
      </a>
    </div>
  );
}
