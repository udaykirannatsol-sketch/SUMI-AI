import { useState } from 'react';
import {
  ExternalLink,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  Zap,
} from 'lucide-react';
import type { CustomAppShortcut, LanguageMode, SavedContact } from '../types/sumi';
import { BUILTIN_APPS, isSafeActionUrl } from '../lib/commands';

interface CommandsViewProps {
  language: LanguageMode;
  contacts: SavedContact[];
  onAddContact: (contact: SavedContact) => void;
  onDeleteContact: (id: string) => void;
  customApps: CustomAppShortcut[];
  onAddCustomApp: (app: CustomAppShortcut) => void;
  onDeleteCustomApp: (id: string) => void;
  onRunCommand: (commandText: string) => void;
}

const QUICK_EXAMPLES = [
  { label: 'Open WhatsApp', command: 'Sumi WhatsApp open chey' },
  { label: 'Open Instagram', command: 'Sumi Instagram open chey' },
  { label: 'WhatsApp Mummy', command: 'Sumi maa mummy ki WhatsApp lo hi ani message chey' },
  { label: 'Call Mummy', command: 'Sumi mummy ki call chey' },
  { label: 'Open YouTube', command: 'Sumi YouTube open chey' },
  { label: 'Play Telugu Songs', command: 'Sumi YouTube lo Telugu songs play chey' },
  { label: 'Open Spotify', command: 'Sumi Spotify open chey' },
  { label: 'Directions to Hyderabad', command: 'Sumi Maps lo Hyderabad search chey' },
];

export function CommandsView({
  language,
  contacts,
  onAddContact,
  onDeleteContact,
  customApps,
  onAddCustomApp,
  onDeleteCustomApp,
  onRunCommand,
}: CommandsViewProps) {
  const isTe = language === 'te';

  const [contactName, setContactName] = useState('');
  const [contactAliases, setContactAliases] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);

  const [appName, setAppName] = useState('');
  const [appAliases, setAppAliases] = useState('');
  const [appUrl, setAppUrl] = useState('');
  const [appError, setAppError] = useState<string | null>(null);

  const [appSearch, setAppSearch] = useState('');

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const name = contactName.trim();
    const digits = contactPhone.replace(/\D/g, '');
    if (!name || digits.length < 7) {
      setContactError(
        isTe
          ? 'దయచేసి పేరు మరియు సరైన ఫోన్ నంబర్ ఇవ్వండి.'
          : 'Please enter a name and a valid phone number.',
      );
      return;
    }
    setContactError(null);
    onAddContact({
      id: crypto.randomUUID(),
      name,
      aliases: contactAliases
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      phone: contactPhone.trim(),
    });
    setContactName('');
    setContactAliases('');
    setContactPhone('');
  };

  const handleSaveApp = (e: React.FormEvent) => {
    e.preventDefault();
    const name = appName.trim();
    const url = appUrl.trim();
    if (!name || !url || !isSafeActionUrl(url)) {
      setAppError(
        isTe
          ? 'దయచేసి పేరు మరియు https:// తో మొదలయ్యే సరైన URL ఇవ్వండి.'
          : 'Please enter an app name and a valid https://, tel:, or sms: link.',
      );
      return;
    }
    setAppError(null);
    onAddCustomApp({
      id: crypto.randomUUID(),
      name,
      aliases: appAliases
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      url,
    });
    setAppName('');
    setAppAliases('');
    setAppUrl('');
  };

  const filteredApps = BUILTIN_APPS.filter((a) => {
    const q = appSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.aliases.some((alias) => alias.toLowerCase().includes(q))
    );
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 space-y-8">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
          {isTe ? 'వాయిస్ & టెక్స్ట్ కమాండ్స్' : 'Voice & Text Commands'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
          {isTe
            ? 'మాట్లాడటం లేదా టైప్ చేయడం ద్వారా ఏ యాప్ అయినా ఓపెన్ చేయండి, WhatsApp మెసేజ్ పంపండి, కాల్ చేయండి. మీ ఫోన్ నంబర్‌లను మరియు కస్టమ్ యాప్‌లను ఇక్కడ సేవ్ చేసుకోండి.'
            : 'Open any app, prepare WhatsApp messages, place calls, or search YouTube & Maps by voice or text. Save contacts like Mummy or Daddy once for instant direct chats.'}
        </p>
      </header>

      {/* Try a command right now */}
      <section>
        <h2 className="mb-3 font-display text-base font-semibold text-neutral-900 dark:text-white">
          {isTe ? 'వెంటనే ట్రై చేయండి' : 'Quick Command Examples'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {QUICK_EXAMPLES.map((item) => (
            <button
              key={item.command}
              type="button"
              onClick={() => onRunCommand(item.command)}
              className="flex flex-col items-start rounded-xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-3 text-left hover:border-violet-500/45 hover:bg-violet-50/70 dark:hover:bg-[#171226] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                <Zap className="h-3.5 w-3.5" />
                {item.label}
              </span>
              <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                “{item.command}”
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Saved Contacts for Direct WhatsApp / Call / SMS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              {isTe ? 'సేవ్ చేసిన కాంటాక్ట్స్ (WhatsApp / Call)' : 'Saved Contacts'}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {isTe
                ? 'ఉదా: Mummy, Daddy, Anna — నంబర్ సేవ్ చేస్తే డైరెక్ట్ చాట్ ఓపెన్ అవుతుంది (మీ బ్రౌజర్‌లోనే సేవ్ అవుతుంది).'
                : 'Stored privately in this browser so commands like “maa mummy ki WhatsApp lo hi chey” open their exact chat.'}
            </p>
          </div>

          <form onSubmit={handleSaveContact} className="space-y-2.5">
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={isTe ? 'పేరు (ఉదా: Mummy)' : 'Name (e.g. Mummy)'}
              className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder={isTe ? 'ఫోన్ (+919876543210)' : 'Phone (+919876543210)'}
                className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                type="text"
                value={contactAliases}
                onChange={(e) => setContactAliases(e.target.value)}
                placeholder={isTe ? 'మారుపేర్లు (mom, amma, అమ్మ)' : 'Aliases (mom, amma, అమ్మ)'}
                className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
            </div>
            {contactError && <p className="text-xs text-red-500">{contactError}</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isTe ? 'కాంటాక్ట్ సేవ్ చేయండి' : 'Save Contact'}</span>
            </button>
          </form>

          <div className="divide-y divide-violet-950/8 dark:divide-violet-400/10">
            {contacts.length === 0 ? (
              <p className="py-4 text-xs text-neutral-400 text-center">
                {isTe ? 'ఇంకా కాంటాక్ట్స్ సేవ్ కాలేదు.' : 'No saved contacts yet.'}
              </p>
            ) : (
              contacts.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                      {c.name}
                    </div>
                    <div className="text-xs text-neutral-500 tabular-nums truncate">
                      {c.phone}
                      {c.aliases.length > 0 ? ` · ${c.aliases.join(', ')}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`https://wa.me/${c.phone.replace(/\D/g, '').length === 10 ? '91' : ''}${c.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open WhatsApp chat"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-600 hover:bg-emerald-500/12 dark:text-emerald-400"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      title="Call"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-600 hover:bg-violet-500/12 dark:text-violet-300"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteContact(c.id)}
                      aria-label={`Delete ${c.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-500/12 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Custom App Shortcuts */}
        <div className="rounded-2xl border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] p-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              {isTe ? 'కస్టమ్ యాప్ షార్ట్‌కట్స్' : 'Custom App Shortcuts'}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {isTe
                ? 'ఏదైనా వెబ్‌సైట్ లేదా యాప్ లింక్ జోడించండి — ఆ పేరుతో కమాండ్ ఇస్తే వెంటనే ఓపెన్ అవుతుంది.'
                : 'Add any extra app or website link so SUMI AI opens it whenever you ask by name.'}
            </p>
          </div>

          <form onSubmit={handleSaveApp} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder={isTe ? 'యాప్ పేరు (ఉదా: Canva)' : 'App name (e.g. Canva)'}
                className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                type="text"
                value={appAliases}
                onChange={(e) => setAppAliases(e.target.value)}
                placeholder={isTe ? 'మారుపేర్లు (design, కాన్వా)' : 'Aliases (design, కాన్వా)'}
                className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
            </div>
            <input
              type="url"
              value={appUrl}
              onChange={(e) => setAppUrl(e.target.value)}
              placeholder="https://www.canva.com"
              className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#161226] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            {appError && <p className="text-xs text-red-500">{appError}</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isTe ? 'యాప్ జోడించండి' : 'Add Shortcut'}</span>
            </button>
          </form>

          <div className="divide-y divide-violet-950/8 dark:divide-violet-400/10">
            {customApps.length === 0 ? (
              <p className="py-4 text-xs text-neutral-400 text-center">
                {isTe ? 'కస్టమ్ యాప్ షార్ట్‌కట్స్ లేవు.' : 'No custom shortcuts added yet.'}
              </p>
            ) : (
              customApps.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                      {a.name}
                    </div>
                    <div className="text-xs text-neutral-500 truncate">{a.url}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={isSafeActionUrl(a.url) ? a.url : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-600 hover:bg-violet-500/12 dark:text-violet-300"
                      title={`Open ${a.name}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomApp(a.id)}
                      aria-label={`Delete ${a.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-500/12 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Supported built-in apps */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
            {isTe ? 'బిల్ట్-ఇన్ యాప్‌లు (ఒక్క మాటతో ఓపెన్ అవుతాయి)' : 'Built-in Apps Directory'}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={appSearch}
              onChange={(e) => setAppSearch(e.target.value)}
              placeholder={isTe ? 'యాప్ వెతకండి...' : 'Filter apps...'}
              className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-white dark:bg-[#0F0D18] py-1.5 pl-8 pr-3 text-xs focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {filteredApps.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-violet-950/10 dark:border-violet-400/12 bg-white dark:bg-[#0F0D18] px-3 py-2.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-violet-500/45 hover:text-violet-700 dark:hover:text-violet-200 transition-colors"
            >
              <span className="truncate">{app.name}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-55" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
