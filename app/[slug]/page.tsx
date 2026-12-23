import Link from "next/link";
import { getShare } from "@/lib/shares";
import { formatSize, timeLeft } from "@/lib/format";
import CopyButton from "../CopyButton";

export const dynamic = "force-dynamic";

export default async function SharePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const share = await getShare(slug.toLowerCase());

  if (!share) {
    return (
      <div className="card">
        <p>This link has expired or doesn&apos;t exist.</p>
        <Link href="/">Create a new share →</Link>
      </div>
    );
  }

  const expires = <p className="muted">Expires {timeLeft(share.expiresAt)}</p>;

  if (share.type === "text") {
    return (
      <div className="card">
        <pre>{share.text}</pre>
        <div className="result">
          <CopyButton value={share.text} label="Copy text" />
        </div>
        {expires}
      </div>
    );
  }

  return (
    <div className="card">
      <p className="filename">{share.fileName}</p>
      <p className="muted">{formatSize(share.size)}</p>
      <a className="btn" href={share.downloadUrl}>
        Download
      </a>
      {expires}
    </div>
  );
}
