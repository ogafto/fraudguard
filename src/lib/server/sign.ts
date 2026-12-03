import "server-only";
import { createPrivateKey, type KeyObject, sign as edSign } from "node:crypto";

let cached: KeyObject | null | undefined;

function privateKey(): KeyObject | null {
  if (cached !== undefined) return cached;
  const b64 = process.env.SIGN_PRIVATE_KEY;
  cached = b64 ? createPrivateKey({ key: Buffer.from(b64, "base64"), format: "der", type: "pkcs8" }) : null;
  return cached;
}

export function sign(payload: string): string {
  const key = privateKey();
  return key ? edSign(null, Buffer.from(payload, "utf8"), key).toString("base64") : "";
}

export function signBytes(data: Buffer): string {
  const key = privateKey();
  return key ? edSign(null, data, key).toString("base64") : "";
}

export function licenseSig(nonce: string, serverId: string, active: boolean, version: string): string {
  return sign(`${nonce}:${serverId}:${active ? 1 : 0}:${version}`);
}
