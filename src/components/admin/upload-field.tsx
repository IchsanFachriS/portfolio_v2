"use client";
import { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";

export function UploadField({ name, defaultValue, accept }: { name: string; defaultValue?: string | null; accept: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(f: File) {
    setErr(null);
    if (f.size > 4 * 1024 * 1024) return setErr("Maximum size is 4 MB");
    setBusy(true);
    const fd = new FormData();
    fd.append("file", f);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setErr(json.error || "Upload failed");
    setValue(json.url);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name={name} value={value} onChange={(e) => setValue(e.target.value)} className="input" placeholder="https://…" />
        <button type="button" onClick={() => ref.current?.click()} className="btn-ghost shrink-0" disabled={busy}>
          <Upload size={14} /> {busy ? "Uploading…" : "Upload"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setErr(null);
              if (ref.current) ref.current.value = "";
            }}
            className="btn-ghost shrink-0 !text-red-500"
            disabled={busy}
          >
            <Trash2 size={14} /> Remove
          </button>
        )}
        <input ref={ref} type="file" accept={accept} hidden onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      </div>
      {err && <p className="text-xs text-red-500">{err}</p>}
      {value && accept.startsWith("image") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-24 rounded-xl border border-border object-cover" />
      )}
    </div>
  );
}
