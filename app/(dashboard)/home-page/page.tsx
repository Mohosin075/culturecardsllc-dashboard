"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { api, HOME_ICONS, HomeContent, HomeIcon, HomeTile, mediaSrc } from "@/app/lib/api";
import { useAlert } from "@/app/context/AlertContext";

type Category = { _id: string; name: string; type?: string };

const SITE = "https://www.areisco.com";

/**
 * The top of the website's home page: the hero, the shop-by tiles and the
 * trust badges. Nothing changes on the site until Save is pressed.
 */
export default function HomePageEditor() {
  const { showAlert, showConfirm } = useAlert();
  const [content, setContent] = useState<HomeContent | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [isDefault, setIsDefault] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    Promise.all([api.homeContent.get(), api.categories.getAll().catch(() => null)]).then(
      ([home, cats]) => {
        const d = home?.data ?? home;
        const next: HomeContent = { hero: d.hero, tiles: d.tiles, trust: d.trust };
        setContent(next);
        setSaved(JSON.stringify(next));
        setIsDefault(Boolean(d.isDefault));
        setUpdatedAt(d.updatedAt ?? null);
        const list = cats?.data?.data ?? cats?.data ?? [];
        setCategories((Array.isArray(list) ? list : []).filter((c: Category) => c.type !== "subcategory"));
      },
      (e: any) => setError(e?.message || "Could not load the home page."),
    );

  useEffect(() => {
    load();
  }, []);

  const dirty = content !== null && JSON.stringify(content) !== saved;

  // Don't lose edits to an accidental tab close.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setHero = (key: keyof HomeContent["hero"], value: string) =>
    setContent((c) => (c ? { ...c, hero: { ...c.hero, [key]: value } } : c));
  const setTile = (i: number, patch: Partial<HomeTile>) =>
    setContent((c) => (c ? { ...c, tiles: c.tiles.map((t, j) => (j === i ? { ...t, ...patch } : t)) } : c));
  const moveTile = (i: number, by: number) =>
    setContent((c) => {
      if (!c) return c;
      const tiles = [...c.tiles];
      const j = i + by;
      if (j < 0 || j >= tiles.length) return c;
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
      return { ...c, tiles };
    });
  const setTrust = (i: number, patch: Partial<HomeContent["trust"][number]>) =>
    setContent((c) => (c ? { ...c, trust: c.trust.map((t, j) => (j === i ? { ...t, ...patch } : t)) } : c));

  const save = async () => {
    if (!content) return;
    setSaving(true);
    try {
      const res = await api.homeContent.save(content);
      const d = res?.data ?? res;
      const next: HomeContent = { hero: d.hero, tiles: d.tiles, trust: d.trust };
      setContent(next);
      setSaved(JSON.stringify(next));
      setIsDefault(false);
      setUpdatedAt(d.updatedAt ?? new Date().toISOString());
      showAlert("Saved. The website shows it within a minute.", "success");
    } catch (e: any) {
      showAlert(e?.message || "Could not save.", "error");
    } finally {
      setSaving(false);
    }
  };

  const reset = () =>
    showConfirm(
      "The website goes back to the original hero, tiles and badges.",
      async () => {
        setSaving(true);
        try {
          await api.homeContent.reset();
          await load();
          showAlert("Back to the original home page.", "success");
        } catch (e: any) {
          showAlert(e?.message || "Could not reset.", "error");
        } finally {
          setSaving(false);
        }
      },
      "Use the original home page?",
    );

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-400 text-sm">{error}</p>
        <button onClick={() => { setError(""); load(); }} className="mt-3 text-sm text-zinc-300 underline">Try again</button>
      </div>
    );
  }
  if (!content) {
    return (
      <div className="p-6 flex items-center gap-2 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50">Home page</h1>
          <p className="text-sm text-zinc-500 mt-1">
            The top of the website&apos;s home page.{" "}
            {isDefault ? "Showing the original version." : updatedAt ? `Last saved ${new Date(updatedAt).toLocaleString()}.` : ""}
          </p>
        </div>
        <a href={SITE} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
          Open the website <ExternalLink size={14} />
        </a>
      </div>

      {/* Hero */}
      <Panel title="Hero" note="The big heading at the top of the page.">
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="grid content-start gap-3 sm:grid-cols-2">
            <Field label="First line" hint="White text" value={content.hero.titleLine1} max={40} onChange={(v) => setHero("titleLine1", v)} />
            <Field label="Second line" hint="Coloured text" value={content.hero.titleLine2} max={40} onChange={(v) => setHero("titleLine2", v)} />
            <div className="sm:col-span-2">
              <Field label="Text under the heading" value={content.hero.subtitle} max={160} onChange={(v) => setHero("subtitle", v)} />
            </div>
            <Field label="Button text" value={content.hero.ctaLabel} max={40} onChange={(v) => setHero("ctaLabel", v)} />
            <Field label="Button opens" hint="/marketplace, /live or https://…" value={content.hero.ctaLink} max={300} onChange={(v) => setHero("ctaLink", v)} />
          </div>
          <ImagePicker
            label="Hero picture"
            hint="PNG with a see-through background looks best. Without one, the site shows graded cards."
            value={content.hero.imageUrl}
            onChange={(url) => setHero("imageUrl", url)}
            tall
          />
        </div>
      </Panel>

      {/* Tiles */}
      <Panel
        title="Category tiles"
        note="Three per row on phones, six on computers. A picture replaces the icon."
        action={
          content.tiles.length < 12 ? (
            <button
              onClick={() =>
                setContent((c) => (c ? { ...c, tiles: [...c.tiles, { label: "New tile", icon: "sparkle", enabled: true }] } : c))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-zinc-200 hover:bg-white/10"
            >
              <Plus size={14} /> Add tile
            </button>
          ) : null
        }
      >
        <div className="divide-y divide-white/5">
          {content.tiles.map((tile, i) => (
            <div key={i} className={`grid gap-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-[96px_1fr_auto] ${tile.enabled ? "" : "opacity-50"}`}>
              <ImagePicker compact value={tile.imageUrl} onChange={(url) => setTile(i, { imageUrl: url })} />
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Field label="Name" value={tile.label} max={30} onChange={(v) => setTile(i, { label: v })} />
                <Select
                  label="Icon"
                  value={tile.icon}
                  onChange={(v) => setTile(i, { icon: v as HomeIcon })}
                  options={HOME_ICONS.map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))}
                />
                <Select
                  label="Opens category"
                  value={tile.categoryId ?? ""}
                  onChange={(v) => setTile(i, { categoryId: v })}
                  options={[{ value: "", label: "Match by name" }, ...categories.map((c) => ({ value: c._id, label: c.name }))]}
                />
                <Field label="Link (optional)" value={tile.link ?? ""} max={300} onChange={(v) => setTile(i, { link: v })} />
              </div>
              <div className="flex items-start gap-1 lg:pt-6">
                <IconButton title="Move up" disabled={i === 0} onClick={() => moveTile(i, -1)}><ArrowUp size={15} /></IconButton>
                <IconButton title="Move down" disabled={i === content.tiles.length - 1} onClick={() => moveTile(i, 1)}><ArrowDown size={15} /></IconButton>
                <IconButton title={tile.enabled ? "Hide on the site" : "Show on the site"} onClick={() => setTile(i, { enabled: !tile.enabled })}>
                  {tile.enabled ? <Eye size={15} /> : <EyeOff size={15} />}
                </IconButton>
                <IconButton
                  title="Remove"
                  onClick={() => setContent((c) => (c ? { ...c, tiles: c.tiles.filter((_, j) => j !== i) } : c))}
                >
                  <Trash2 size={15} />
                </IconButton>
              </div>
            </div>
          ))}
          {content.tiles.length === 0 ? <p className="text-sm text-zinc-500">No tiles. The row is hidden on the site.</p> : null}
        </div>
      </Panel>

      {/* Trust badges */}
      <Panel title="Badges under the tiles" note="Up to four short promises.">
        <div className="grid gap-3 md:grid-cols-2">
          {content.trust.map((item, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="w-36 shrink-0">
                <Select
                  label="Icon"
                  value={item.icon}
                  onChange={(v) => setTrust(i, { icon: v as HomeIcon })}
                  options={HOME_ICONS.map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))}
                />
              </div>
              <div className="flex-1">
                <Field label="Text" value={item.text} max={40} onChange={(v) => setTrust(i, { text: v })} />
              </div>
              <IconButton
                title="Remove"
                onClick={() => setContent((c) => (c ? { ...c, trust: c.trust.filter((_, j) => j !== i) } : c))}
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
          ))}
        </div>
        {content.trust.length < 4 ? (
          <button
            onClick={() => setContent((c) => (c ? { ...c, trust: [...c.trust, { icon: "star", text: "New badge" }] } : c))}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-zinc-300 hover:text-white"
          >
            <Plus size={14} /> Add badge
          </button>
        ) : null}
      </Panel>

      {/* Save bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/5 bg-[#0c0c10]/95 backdrop-blur lg:left-60">
        <div className="flex items-center justify-end gap-3 px-4 py-3 sm:px-6">
          <span className="mr-auto text-sm text-zinc-500">{dirty ? "Unsaved changes" : "All changes saved"}</span>
          {!isDefault ? (
            <button onClick={reset} disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-white disabled:opacity-50">
              <RotateCcw size={14} /> Use original
            </button>
          ) : null}
          <button
            onClick={save}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, note, action, children }: { title: string; note?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-white/5 rounded-xl p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-50">{title}</h2>
          {note ? <p className="mt-0.5 text-xs text-zinc-500">{note}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-well px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-accent/60 focus:outline-none";

function Field({ label, hint, value, max, onChange }: { label: string; hint?: string; value: string; max: number; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-2 text-xs text-zinc-400">
        <span>{label}</span>
        {hint ? <span className="truncate text-zinc-600">{hint}</span> : null}
      </span>
      <input className={inputClass} value={value ?? ""} maxLength={max} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-zinc-400">{label}</span>
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

function IconButton({ title, disabled, onClick, children }: { title: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function ImagePicker({
  label,
  hint,
  value,
  onChange,
  compact,
  tall,
}: {
  label?: string;
  hint?: string;
  value?: string;
  onChange: (url: string) => void;
  compact?: boolean;
  tall?: boolean;
}) {
  const { showAlert } = useAlert();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return showAlert("Choose an image file.", "error");
    if (file.size > 5 * 1024 * 1024) return showAlert("Keep the image under 5 MB.", "error");
    setBusy(true);
    try {
      const res = await api.upload.image(file);
      const url = (res as any)?.data?.url ?? (res as any)?.url;
      if (!url) throw new Error("Upload did not return a link.");
      onChange(url);
    } catch (e: any) {
      showAlert(e?.message || "Upload failed.", "error");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      {label ? <span className="mb-1 block text-xs text-zinc-400">{label}</span> : null}
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-lg border border-dashed border-white/15 bg-well ${
          compact ? "size-24" : tall ? "aspect-[4/5]" : "aspect-video"
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaSrc(value)} alt="" className="h-full w-full object-contain" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex flex-col items-center gap-1 p-2 text-xs text-zinc-500 hover:text-zinc-300">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
            {compact ? "Picture" : "Upload picture"}
          </button>
        )}
        {value ? (
          <div className="absolute right-1 top-1 flex gap-1">
            <button type="button" title="Replace" onClick={() => input.current?.click()} className="rounded-md bg-black/70 p-1 text-zinc-200 hover:text-white">
              {busy ? <Loader2 size={13} className="animate-spin" /> : <ImagePlus size={13} />}
            </button>
            <button type="button" title="Remove picture" onClick={() => onChange("")} className="rounded-md bg-black/70 p-1 text-zinc-200 hover:text-white">
              <X size={13} />
            </button>
          </div>
        ) : null}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {hint ? <p className="mt-1.5 text-[11px] leading-snug text-zinc-500">{hint}</p> : null}
    </div>
  );
}
