import { useState } from 'react';
import {
  Check,
  Download,
  FileCode2,
  Film,
  Image as ImageIcon,
  MessageSquare,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { AppView, Conversation, LanguageMode } from '../types/sumi';
import { formatRelativeTime, getUiCopy } from '../lib/i18n';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  language: LanguageMode;
  onChangeLanguage: (lang: LanguageMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onDownloadZip: () => void;
  downloadingZip: boolean;
}

export function Sidebar({
  open,
  onClose,
  activeView,
  onSelectView,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  onDownloadZip,
  downloadingZip,
}: SidebarProps) {
  const copy = getUiCopy(language);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const filtered = conversations.filter((conv) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    if (conv.title.toLowerCase().includes(q)) return true;
    return conv.messages.some((m) => m.content.toLowerCase().includes(q));
  });

  const commitRename = () => {
    if (editingId && editValue.trim()) {
      onRenameConversation(editingId, editValue.trim());
    }
    setEditingId(null);
    setEditValue('');
  };

  const navItems: Array<{ id: AppView; label: string; icon: typeof MessageSquare }> = [
    { id: 'chat', label: copy.navChat, icon: MessageSquare },
    { id: 'commands', label: copy.navCommands, icon: Zap },
    { id: 'images', label: copy.navImages, icon: ImageIcon },
    { id: 'videos', label: copy.navVideos, icon: Film },
    { id: 'blueprint', label: copy.navBlueprint, icon: FileCode2 },
  ];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] shrink-0 flex-col border-r border-violet-950/10 dark:border-violet-400/12 bg-white dark:bg-[#0C0A14] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top brand lockup */}
        <div className="flex items-center justify-between px-4 py-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-violet-500/10 dark:text-neutral-400 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New Chat primary button */}
        <div className="px-3.5 pb-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onSelectView('chat');
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 active:bg-violet-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-8px_rgba(139,92,246,0.8)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>{copy.newChat}</span>
          </button>
        </div>

        {/* Workspace navigation */}
        <nav className="px-3 pb-3 space-y-1 border-b border-violet-950/8 dark:border-violet-400/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onClose();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-violet-600/12 text-violet-700 dark:bg-violet-500/18 dark:text-violet-200'
                    : 'text-neutral-600 hover:bg-violet-500/8 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Conversation search & history */}
        <div className="flex min-h-0 flex-1 flex-col px-3 pt-3">
          <div className="relative mb-2.5">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchChats}
              className="w-full rounded-lg border border-violet-950/10 dark:border-violet-400/12 bg-neutral-50 dark:bg-[#141022] py-1.5 pl-8 pr-3 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-0.5 pr-1">
            {filtered.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-neutral-400">
                {search.trim() ? copy.noSearchMatches : copy.noChats}
              </p>
            ) : (
              filtered.map((conv) => {
                const isActive = activeView === 'chat' && conv.id === activeConversationId;
                const isEditing = editingId === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors ${
                      isActive
                        ? 'bg-violet-600/10 text-violet-900 dark:bg-violet-500/15 dark:text-white'
                        : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-[#171326]'
                    }`}
                  >
                    {isEditing ? (
                      <div className="flex flex-1 items-center gap-1">
                        <input
                          type="text"
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename();
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-full rounded bg-white dark:bg-[#0C0A14] px-1.5 py-0.5 text-xs border border-violet-500/50 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={commitRename}
                          aria-label="Save title"
                          className="p-1 text-violet-600 dark:text-violet-300 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(conv.id);
                            onSelectView('chat');
                            onClose();
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="truncate text-[13px] font-medium">{conv.title}</div>
                          <div className="text-[11px] text-neutral-400 tabular-nums">
                            {conv.messages.length} msg · {formatRelativeTime(conv.updatedAt)}
                          </div>
                        </button>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(conv.id);
                              setEditValue(conv.title);
                            }}
                            title={copy.rename}
                            aria-label={copy.rename}
                            className="flex h-6 w-6 items-center justify-center rounded text-neutral-400 hover:bg-violet-500/15 hover:text-violet-600 dark:hover:text-violet-300 cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteConversation(conv.id)}
                            title={copy.delete}
                            aria-label={copy.delete}
                            className="flex h-6 w-6 items-center justify-center rounded text-neutral-400 hover:bg-red-500/15 hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom utility controls */}
        <div className="border-t border-violet-950/8 dark:border-violet-400/10 p-3 space-y-2.5">
          {/* Language segmented switch */}
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-[#141022] p-1">
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'en', label: 'EN' },
                { id: 'te', label: 'తెలుగు' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLanguage(opt.id)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  language === opt.id
                    ? 'bg-white text-violet-700 shadow-xs dark:bg-violet-600 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-950/10 dark:border-violet-400/15 text-neutral-600 hover:bg-violet-500/10 dark:text-neutral-300 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onDownloadZip}
              disabled={downloadingZip}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-violet-500/25 bg-violet-600/8 hover:bg-violet-600/16 px-3 text-xs font-medium text-violet-700 dark:text-violet-200 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloadingZip ? copy.exporting : copy.exportZip}</span>
            </button>
          </div>

          <PWAInstallButton language={language} variant="sidebar" />
        </div>
      </aside>
    </>
  );
}
