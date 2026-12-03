import "server-only";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { parseReleaseHeader } from "../release-file";
import { db } from "./db";
import { signBytes } from "./sign";

const ROOT = path.join(process.cwd(), "plugin-code");
const VERSION = /^\d{1,4}(\.\d{1,4}){1,3}$/;
const ZIP = Buffer.from("PK\x03\x04", "latin1");

const cache = new Map<string, { code: string; sig: string; hash: string; key: string }>();

const hashOf = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex").slice(0, 16);

function buildFile(version: string, name: "protected.bin" | "FraudGuard.jar") {
  if (!VERSION.test(version)) throw new Error("Nieznana wersja pluginu.");
  return path.join(ROOT, version, name);
}

export async function codeBundle(version: string) {
  const file = buildFile(version, "protected.bin");
  const [uploaded] = await db<{ hash: string }>(`select hash from release_files where version = $1`, [version]);
  const key = uploaded ? uploaded.hash : String((await stat(file)).mtimeMs);
  const hit = cache.get(version);
  if (hit?.key === key) return hit;
  const bytes = uploaded
    ? Buffer.from((await db<{ code: string }>(`select code from release_files where version = $1`, [version]))[0].code, "base64")
    : await readFile(file);
  const bundle = { code: bytes.toString("base64"), sig: signBytes(bytes), hash: hashOf(bytes), key };
  cache.set(version, bundle);
  return bundle;
}

async function uploadBytes(upload: string) {
  const rows = await db<{ data: string }>(`select data from release_chunks where upload = $1 order by part`, [upload]);
  return Buffer.concat(rows.map((r) => Buffer.from(r.data, "base64")));
}

export async function jarBytes(version: string) {
  const file = buildFile(version, "FraudGuard.jar");
  const [uploaded] = await db<{ upload: string; jarFrom: number }>(`select upload, jar_from as "jarFrom" from release_files where version = $1`, [version]);
  if (!uploaded) return readFile(file);
  const jar = (await uploadBytes(uploaded.upload)).subarray(uploaded.jarFrom);
  if (jar.length === 0) throw new Error("Brak pliku tej wersji.");
  return jar;
}

export async function saveUploadPart(upload: string, part: number, data: Buffer) {
  if (part === 0) {
    await db(`delete from release_chunks where created_at < now() - interval '1 day' and upload not in (select upload from release_files)`);
  }
  await db(`insert into release_chunks (upload, part, data) values ($1, $2, $3) on conflict (upload, part) do update set data = excluded.data`, [
    upload,
    part,
    data.toString("base64"),
  ]);
}

export async function acceptUpload(upload: string): Promise<{ version: string } | { error: string }> {
  const bytes = await uploadBytes(upload);
  const head = parseReleaseHeader(bytes.subarray(0, 64).toString("latin1"));
  if (!head) return { error: "To nie jest plik wydania. Wgraj plik z folderu wydania." };
  const { version, codeFrom, jarFrom, size } = head;
  if (bytes.length !== size || !bytes.subarray(codeFrom, codeFrom + 4).equals(ZIP) || !bytes.subarray(jarFrom, jarFrom + 4).equals(ZIP)) {
    return { error: "Plik jest niepełny albo uszkodzony. Wgraj go jeszcze raz." };
  }
  if ((await db(`select 1 from releases where version = $1`, [version])).length > 0) return { error: `Wersja ${version} jest już opublikowana.` };

  const code = bytes.subarray(codeFrom, jarFrom);
  const hash = hashOf(code);
  const current = await codeBundle(version).catch(() => null);
  if (current && current.hash !== hash && (await db(`select 1 from servers where plugin_version = $1 limit 1`, [version])).length > 0) {
    return { error: `Na wersji ${version} działają już serwery, a ten plik ma inne checki. Podbij numer wersji i zbuduj plugin jeszcze raz.` };
  }
  await db(
    `insert into release_files (version, upload, jar_from, code, hash) values ($1, $2, $3, $4, $5)
     on conflict (version) do update set upload = excluded.upload, jar_from = excluded.jar_from, code = excluded.code, hash = excluded.hash`,
    [version, upload, jarFrom, code.toString("base64"), hash],
  );
  return { version };
}
