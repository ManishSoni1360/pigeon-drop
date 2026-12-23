import {
  checkPassword,
  isValidDays,
  MAX_TEXT_BYTES,
  passwordRequired,
  randomSlug,
  saveShare,
  slugError,
  slugTaken,
  type Share,
} from "@/lib/shares";

const bad = (error: string, status = 400) => Response.json({ error }, { status });

// GET /api/share          → { passwordRequired }
// GET /api/share?slug=x   → { available, error? }  (checked before a file upload starts)
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (slug === null) return Response.json({ passwordRequired: passwordRequired() });
  const error = slugError(slug);
  if (error) return Response.json({ available: false, error });
  return Response.json({ available: !(await slugTaken(slug)) });
}

// POST /api/share  → { slug }
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return bad("Invalid request");
  if (!checkPassword(body.password)) return bad("Wrong password", 401);
  if (!isValidDays(body.days)) return bad("Invalid expiry");

  const now = Date.now();
  const base = { createdAt: now, expiresAt: now + body.days * 86400_000 };
  let share: Share;

  if (body.type === "text") {
    if (typeof body.text !== "string" || !body.text.trim()) return bad("Text is empty");
    if (new TextEncoder().encode(body.text).length > MAX_TEXT_BYTES) return bad("Text is too large (max 512 KB)");
    share = { type: "text", text: body.text, ...base };
  } else if (body.type === "file") {
    const f = body.file ?? {};
    const okUrl = (u: unknown) => {
      try {
        const url = new URL(String(u));
        return url.protocol === "https:" && url.hostname.endsWith(".blob.vercel-storage.com");
      } catch {
        return false;
      }
    };
    if (!okUrl(f.url) || !okUrl(f.downloadUrl)) return bad("Invalid file");
    share = {
      type: "file",
      url: f.url,
      downloadUrl: f.downloadUrl,
      fileName: String(f.fileName ?? "file").slice(0, 255),
      size: Number(f.size) || 0,
      ...base,
    };
  } else {
    return bad("Invalid type");
  }

  const custom = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (custom) {
    const error = slugError(custom);
    if (error) return bad(error);
    if (!(await saveShare(custom, share, body.days))) return bad("That link name is already taken", 409);
    return Response.json({ slug: custom });
  }

  for (let i = 0; i < 5; i++) {
    const slug = randomSlug();
    if (await saveShare(slug, share, body.days)) return Response.json({ slug });
  }
  return bad("Could not generate a link, try again", 500);
}
