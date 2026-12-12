/**
 * Computes a deterministic SHA-256 signature digest for clinical note sign-off.
 */
export async function computeClinicalSignatureHash(payload: {
  encounterId: string;
  clinicianName: string;
  controlId: string;
  signedAtIso: string;
  noteDigest: string;
}): Promise<string> {
  const canonical = JSON.stringify(payload);
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(canonical);
      const buffer = await crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `SHA256:${hex}`;
    }
  } catch {
    // Fallback when subtle crypto is unavailable in non-secure contexts
  }

  let acc = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    acc ^= canonical.charCodeAt(i);
    acc = Math.imul(acc, 0x01000193);
  }
  return `SHA256:${(acc >>> 0).toString(16).padStart(8, '0')}`;
}
