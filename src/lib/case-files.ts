import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** What clients may upload: the formats the document scan can read. */
export const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/gif": "GIF",
};
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** The Claude API accepts images up to 5 MB; PDFs up to the upload limit. */
export const MAX_SCAN_IMAGE_BYTES = 5 * 1024 * 1024;

const fileKey = (userId: string, documentId: string) => `doc/${userId}/${documentId}`;

export async function putCaseFile(userId: string, documentId: string, bytes: ArrayBuffer, contentType: string) {
  await getCloudflareContext().env.CASE_FILES.put(fileKey(userId, documentId), bytes, { metadata: { contentType } });
}

export async function getCaseFile(userId: string, documentId: string) {
  return getCloudflareContext().env.CASE_FILES.get(fileKey(userId, documentId), "arrayBuffer");
}

export async function deleteCaseFile(userId: string, documentId: string) {
  await getCloudflareContext().env.CASE_FILES.delete(fileKey(userId, documentId));
}

export async function sha256Hex(bytes: ArrayBuffer) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Checks the first bytes too, so a renamed file can't pretend to be a PDF or image. */
export function sniffType(bytes: ArrayBuffer): string | null {
  const b = new Uint8Array(bytes.slice(0, 12));
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "application/pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "image/gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return "image/webp";
  return null;
}

export function cleanFilename(name: string) {
  const cleaned = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 120);
  return cleaned || "document";
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
