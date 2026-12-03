"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { addReleaseAction, deleteReleaseAction, uploadReleasePartAction } from "@/lib/admin-actions";
import { MAX_PARTS, parseReleaseHeader, PART_SIZE } from "@/lib/release-file";
import type { Release } from "@/lib/server/account";
import { McItem } from "../../mc-ui";
import { EASE } from "../../ui";
import { Block, PageHeader, Pill } from "../ui";
import { Btn, date, Label, NoticeBar, TextArea, type Notice } from "./kit";

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toLocaleString("pl-PL", { maximumFractionDigits: 1 })} MB`;

function FileDrop({ file, disabled, onFile }: { file: ReleaseFile | null; disabled: boolean; onFile: (file: File) => void }) {
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled && e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
      }}
      className={`flex cursor-pointer items-center gap-4 rounded-xl border border-dashed p-4 transition-colors focus-within:border-white/40 ${over ? "border-white/40 bg-white/[0.06]" : "border-white/[0.14] bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]"} ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <input
        type="file"
        accept=".jar"
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          if (e.target.files?.[0]) onFile(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <McItem name={file ? "minecart" : "bundle"} className="size-8 shrink-0" />
      <span className="min-w-0">
        <span className="block truncate text-[14px]">{file ? `FraudGuard ${file.version}` : "Wrzuć plik .jar"}</span>
        <span className="block truncate text-[12.5px] text-dim">{file ? `${file.data.name}, ${mb(file.data.size)}` : "Przeciągnij go tutaj albo kliknij"}</span>
      </span>
    </label>
  );
}

type ReleaseFile = { data: File; version: string };

export function AdminReleases({ releases }: { releases: Release[] }) {
  const [file, setFile] = useState<ReleaseFile | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, start] = useTransition();

  const pick = async (data: File) => {
    const head = parseReleaseHeader(await data.slice(0, 64).text());
    if (!head || data.size > MAX_PARTS * PART_SIZE) {
      setFile(null);
      setNotice({ ok: false, message: "To nie jest plik wydania. Wgraj plik z folderu wydania." });
      return;
    }
    setNotice(null);
    setFile({ data, version: head.version });
  };

  const publish = (data: File) =>
    start(async () => {
      try {
        const upload = crypto.randomUUID();
        const parts = Math.ceil(data.size / PART_SIZE);
        for (let part = 0; part < parts; part++) {
          setProgress(part / parts);
          const form = new FormData();
          form.set("upload", upload);
          form.set("part", String(part));
          form.set("data", data.slice(part * PART_SIZE, (part + 1) * PART_SIZE));
          const sent = await uploadReleasePartAction(form);
          if (!sent.ok) return setNotice(sent);
        }
        setProgress(1);
        const res = await addReleaseAction({ upload, notes });
        setNotice(res);
        if (res.ok) {
          setFile(null);
          setNotes("");
        }
      } catch {
        setNotice({ ok: false, message: "Wgrywanie zostało przerwane. Spróbuj jeszcze raz." });
      } finally {
        setProgress(null);
      }
    });

  const remove = (r: Release) => {
    if (!window.confirm(`Usunąć wydanie ${r.version}? Klienci przestaną je widzieć.`)) return;
    start(async () => setNotice(await deleteReleaseAction(r.id)));
  };

  return (
    <>
      <PageHeader title="Wydania" desc="Wrzuć plik, dopisz zmiany i opublikuj. Klienci z pakietem od razu zobaczą nową wersję w kokpicie." />
      <NoticeBar notice={notice} className="mb-4" />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Block title="Nowe wydanie">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (file) publish(file.data);
            }}
          >
            <div>
              <div className="mb-1.5 text-[13px] text-muted">Plik pluginu</div>
              <FileDrop file={file} disabled={busy} onFile={pick} />
              {progress !== null && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" aria-label="Wgrywanie pliku" aria-valuenow={Math.round(progress * 100)}>
                  <div className="h-full rounded-full bg-fg transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
                </div>
              )}
              <p className="mt-1.5 text-[12px] leading-relaxed text-dim">Plik powstaje w folderze wydania po ./gradlew release. Numer wersji odczytamy sami.</p>
            </div>
            <Label label="Lista zmian" hint="Każda zmiana w osobnej linii.">
              <TextArea value={notes} onChange={setNotes} rows={5} placeholder={"Nowy check: Velocity (C)\nMniej fałszywych flag na lodzie"} />
            </Label>
            <div className="flex justify-end">
              <Btn type="submit" primary busy={busy} disabled={!file}>
                Opublikuj wydanie
              </Btn>
            </div>
          </form>
        </Block>

        <Block title="Historia wydań" pad={false}>
          {releases.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
                <McItem name="bundle" className="size-6" />
              </span>
              <p className="mt-4 text-[14.5px]">Nie ma jeszcze żadnego wydania</p>
              <p className="mt-1 max-w-[300px] text-[13px] text-dim">Pierwsza wersja, którą opublikujesz, pojawi się u klientów od razu.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              <AnimatePresence initial={false}>
                {releases.map((r, i) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[14.5px]">v{r.version}</span>
                      {i === 0 && <Pill tone="ok">najnowsza</Pill>}
                      <span className="ml-auto text-[12.5px] text-dim">{date(r.createdAt, true)}</span>
                    </div>
                    {r.notes && (
                      <ul className="mt-2 space-y-1 text-[13px] text-muted">
                        {r.notes
                          .split("\n")
                          .filter((l) => l.trim())
                          .map((l, k) => (
                            <li key={k} className="flex gap-2">
                              <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-white/30" />
                              {l.trim()}
                            </li>
                          ))}
                      </ul>
                    )}
                    <div className="mt-3 flex items-center gap-4 text-[13px]">
                      {i === 0 && (
                        <a href="/api/download" className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg">
                          <McItem name="minecart" className="size-4" />
                          Plik
                        </a>
                      )}
                      <button onClick={() => remove(r)} disabled={busy} className="text-dim transition-colors hover:text-danger">
                        Usuń
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Block>
      </div>
    </>
  );
}
