'use client';

import { FormEvent, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import type { WebsiteSettings } from '@/lib/types';

const FONT_OPTIONS = [
  { label: 'Editorial Serif', value: 'Georgia, "Iowan Old Style", serif' },
  { label: 'Avenir Studio', value: '"Avenir Next", "Trebuchet MS", sans-serif' },
  { label: 'Gill Boutique', value: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif' },
  { label: 'Palatino Market', value: '"Palatino Linotype", Palatino, serif' },
  { label: 'Courier Craft', value: '"Courier New", Courier, monospace' },
  { label: 'Verdana Clear', value: 'Verdana, Geneva, sans-serif' },
];

type SettingsForm = Pick<
  WebsiteSettings,
  'site_name' | 'primary_color' | 'secondary_color' | 'font_family' | 'homepage_title' | 'homepage_subtitle' | 'footer_text'
>;

const defaultForm: SettingsForm = {
  site_name: '',
  primary_color: '#0f766e',
  secondary_color: '#f59e0b',
  font_family: FONT_OPTIONS[0].value,
  homepage_title: '',
  homepage_subtitle: '',
  footer_text: '',
};

export default function AdminSettingsPage() {
  const token = useAuthStore((s) => s.tokens?.access);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [form, setForm] = useState<SettingsForm>(defaultForm);

  useEffect(() => {
    if (token) {
      api<WebsiteSettings>('/admin/settings/', { token }).then((data) => {
        setSettings(data);
        setForm({
          site_name: data.site_name,
          primary_color: data.primary_color,
          secondary_color: data.secondary_color,
          font_family: data.font_family || FONT_OPTIONS[0].value,
          homepage_title: data.homepage_title,
          homepage_subtitle: data.homepage_subtitle,
          footer_text: data.footer_text,
        });
      });
    }
  }, [token]);

  function setField<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = new FormData(e.currentTarget);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.set(key, value));
    raw.forEach((value, key) => {
      if (value instanceof File && value.size === 0) return;
      body.set(key, value);
    });
    await api<WebsiteSettings>('/admin/settings/', { method: 'PATCH', token, body, formData: true }).then((data) => {
      setSettings(data);
      setForm({
        site_name: data.site_name,
        primary_color: data.primary_color,
        secondary_color: data.secondary_color,
        font_family: data.font_family || FONT_OPTIONS[0].value,
        homepage_title: data.homepage_title,
        homepage_subtitle: data.homepage_subtitle,
        footer_text: data.footer_text,
      });
    });
    alert('Settings saved. Refresh to see theme changes.');
  }

  return (
    <form onSubmit={submit} className="card max-w-3xl p-6">
      <h1 className="hero-title text-5xl font-black">Website settings</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Pick brand colors visually and choose from storefront-safe font stacks.</p>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <label className="font-bold">
          Site name
          <input name="site_name" value={form.site_name} onChange={(e) => setField('site_name', e.target.value)} className="input mt-1" />
        </label>

        <label className="font-bold">
          Font family
          <select name="font_family" value={form.font_family} onChange={(e) => setField('font_family', e.target.value)} className="input mt-1">
            {FONT_OPTIONS.map((font) => (
              <option key={font.value} value={font.value}>{font.label}</option>
            ))}
          </select>
          <span className="mt-2 block rounded-xl bg-white/70 p-3 text-sm" style={{ fontFamily: form.font_family }}>
            Preview: Launch a polished storefront today
          </span>
        </label>

        <ColorField label="Primary color" name="primary_color" value={form.primary_color} onChange={(value) => setField('primary_color', value)} />
        <ColorField label="Secondary color" name="secondary_color" value={form.secondary_color} onChange={(value) => setField('secondary_color', value)} />

        <label className="font-bold md:col-span-2">
          Homepage title
          <input name="homepage_title" value={form.homepage_title} onChange={(e) => setField('homepage_title', e.target.value)} className="input mt-1" />
        </label>

        <label className="font-bold md:col-span-2">
          Homepage subtitle
          <input name="homepage_subtitle" value={form.homepage_subtitle} onChange={(e) => setField('homepage_subtitle', e.target.value)} className="input mt-1" />
        </label>

        <label className="font-bold md:col-span-2">
          Footer text
          <input name="footer_text" value={form.footer_text} onChange={(e) => setField('footer_text', e.target.value)} className="input mt-1" />
        </label>

        {['logo', 'favicon', 'homepage_banner_image'].map((f) => (
          <label key={f} className="font-bold">
            {f.replaceAll('_', ' ')}
            <input type="file" name={f} className="input mt-1" />
          </label>
        ))}
      </div>

      {settings && (
        <div className="mt-5 rounded-2xl border border-black/10 bg-white/60 p-4">
          <p className="text-xs font-black uppercase tracking-[.25em] text-[var(--muted)]">Current palette</p>
          <div className="mt-3 flex gap-3">
            <span className="h-12 flex-1 rounded-xl" style={{ background: form.primary_color }} />
            <span className="h-12 flex-1 rounded-xl" style={{ background: form.secondary_color }} />
          </div>
        </div>
      )}

      <button className="btn-primary mt-6">Save settings</button>
    </form>
  );
}

function ColorField({ label, name, value, onChange }: { label: string; name: keyof SettingsForm; value: string; onChange: (value: string) => void }) {
  return (
    <label className="font-bold">
      {label}
      <div className="mt-1 flex gap-2">
        <input
          aria-label={`${label} picker`}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-16 rounded-xl border border-black/10 bg-white p-1"
        />
        <input
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input"
          pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
          title="Use a hex color like #0f766e."
        />
      </div>
    </label>
  );
}
