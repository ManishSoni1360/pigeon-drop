import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { checkPassword, isValidDays, MAX_FILE_BYTES } from "@/lib/shares";

// Issues a short-lived token so the browser can upload straight to Vercel Blob
// (bypasses the 4.5 MB serverless request limit).
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const { password, days } = JSON.parse(clientPayload ?? "{}");
        if (!checkPassword(password)) throw new Error("Wrong password");
        if (!isValidDays(days)) throw new Error("Invalid expiry");
        return {
          addRandomSuffix: true,
          maximumSizeInBytes: MAX_FILE_BYTES,
          ttlDays: days, // Blob deletes the file itself after this
        };
      },
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
