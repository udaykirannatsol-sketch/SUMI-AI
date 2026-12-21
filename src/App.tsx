import { apiUrl } from './lib/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Languages,
  Loader2,
  Menu,
  MessageCircle,
  Mic,
  MicOff,
  Paperclip,
  Phone,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type {
  AppView,
  AssistantMode,
  ChatMessage,
  Conversation,
  CustomAppShortcut,
  GeneratedMedia,
  LanguageMode,
  MessageAttachment,
  OrbState,
  SavedContact,
  ServerHealth,
} from './types/sumi';
import { containsTeluguScript, getUiCopy } from './lib/i18n';
import { isSafeActionUrl, parseAssistantCommand } from './lib/commands';
import { AssistantOrb } from './components/AssistantOrb';
import { BlueprintView } from './components/BlueprintView';
import { CommandsView } from './components/CommandsView';
import { ImageStudio } from './components/ImageStudio';
import { MessageContent } from './components/MessageContent';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { Sidebar } from './components/Sidebar';
import { VideoStudio } from './components/VideoStudio';

const STORAGE_CONVS = 'sumi_ai_conversations_v1';
const STORAGE_THEME = 'sumi_ai_theme_v1';
const STORAGE_LANG = 'sumi_ai_lang_v1';
const STORAGE_AUTO_SPEAK = 'sumi_ai_autospeak_v1';
const STORAGE_CONTACTS = 'sumi_ai_contacts_v1';
const STORAGE_CUSTOM_APPS = 'sumi_ai_custom_apps_v1';

const SARVAM_SPEAKERS = ['anushka', 'abhilash', 'manisha', 'vidya', 'arya', 'karun', 'hitesh'] as const;

function createConversation(): Conversation {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: 'New Chat',
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONVS);
    if (!raw) return [createConversation()];
    const parsed = JSON.parse(raw) as Conversation[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Ignore corrupt local storage
  }
  return [createConversation()];
}

function deriveTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'New Chat';
  return clean.length > 44 ? `${clean.slice(0, 44)}...` : clean;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio.'));
    reader.readAsDataURL(blob);
  });
}

type SpeechRecognitionInstance = {
  lang: string;
  continuous?: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex?: number; results: ArrayLike<{ isFinal?: boolean } & ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string>(() => '');
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [language, setLanguage] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG);
      return saved === 'en' || saved === 'te' || saved === 'auto' ? saved : 'auto';
    } catch {
      return 'auto';
    }
  });

  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_AUTO_SPEAK) === 'true';
    } catch {
      return false;
    }
  });

  const [speaker, setSpeaker] = useState<(typeof SARVAM_SPEAKERS)[number]>('anushka');
  const [chatProvider, setChatProvider] = useState<'auto' | 'gemini' | 'sarvam'>('auto');
  const [assistantMode, setAssistantMode] = useState<AssistantMode>('general');
  const [handsFree, setHandsFree] = useState(false);
  const [contacts, setContacts] = useState<SavedContact[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CONTACTS);
      const parsed = raw ? (JSON.parse(raw) as SavedContact[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [customApps, setCustomApps] = useState<CustomAppShortcut[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_APPS);
      const parsed = raw ? (JSON.parse(raw) as CustomAppShortcut[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [backdropError, setBackdropError] = useState(false);

  const [health, setHealth] = useState<ServerHealth | null>(null);
  const [imageGallery, setImageGallery] = useState<GeneratedMedia[]>([]);
  const [videoGallery, setVideoGallery] = useState<GeneratedMedia[]>([]);

  const abortRef = useRef<AbortController | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const speechRecRef = useRef<SpeechRecognitionInstance | null>(null);
  const handsFreeRecRef = useRef<SpeechRecognitionInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const handleSendRef = useRef<((promptOverride?: string, modeOverride?: AssistantMode, fromVoice?: boolean) => Promise<void>) | null>(null);

  const copy = getUiCopy(language);
  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  const orbState: OrbState = isRecording || isTranscribing
    ? 'listening'
    : isStreaming
      ? 'thinking'
      : speakingMessageId
        ? 'speaking'
        : 'idle';

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  // Persist conversations (strip large binary attachment payloads before writing to localStorage)
  useEffect(() => {
    try {
      const compact = conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m) => ({
          ...m,
          attachments: m.attachments?.map((a) => ({
            ...a,
            data: a.isText ? a.data.slice(0, 4000) : '',
            previewUrl: undefined,
          })),
        })),
      }));
      localStorage.setItem(STORAGE_CONVS, JSON.stringify(compact));
    } catch {
      // Quota exceeded safely ignored
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG, language);
      localStorage.setItem(STORAGE_AUTO_SPEAK, String(autoSpeak));
      localStorage.setItem(STORAGE_CONTACTS, JSON.stringify(contacts));
      localStorage.setItem(STORAGE_CUSTOM_APPS, JSON.stringify(customApps));
    } catch {
      // Ignore storage error
    }
  }, [language, autoSpeak, contacts, customApps]);

  // Fetch server integration readiness booleans
  useEffect(() => {
    fetch(apiUrl('/api/health'))
      .then((r) => r.json())
      .then((data: ServerHealth) => setHealth(data))
      .catch(() => setHealth({ ok: false, geminiConfigured: false, sarvamConfigured: false }));
  }, []);

  // Auto-scroll chat feed
  useEffect(() => {
    if (activeView === 'chat' && activeConversation?.messages.length) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeView, activeConversation?.messages]);

  // Ensure valid activeId
  useEffect(() => {
    if (!conversations.some((c) => c.id === activeId) && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [input]);

  // Clean up voice notice banner after 5s
  useEffect(() => {
    if (!voiceNotice) return;
    const t = setTimeout(() => setVoiceNotice(null), 5000);
    return () => clearTimeout(t);
  }, [voiceNotice]);

  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, []);

  const speakMessage = useCallback(
    async (messageId: string, text: string) => {
      if (speakingMessageId === messageId) {
        stopSpeaking();
        return;
      }
      stopSpeaking();
      const targetLang = containsTeluguScript(text) || language === 'te' ? 'te-IN' : 'en-IN';
      setSpeakingMessageId(messageId);

      // Prefer Sarvam AI Telugu/English TTS when server key is configured
      if (health?.sarvamConfigured) {
        try {
          const resp = await fetch(apiUrl('/api/sarvam/tts'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: text.slice(0, 1400),
              languageCode: targetLang,
              speaker,
            }),
          });
          if (resp.ok) {
            const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
            if (data.audioBase64) {
              const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
              currentAudioRef.current = audio;
              audio.onended = () => {
                setSpeakingMessageId(null);
                currentAudioRef.current = null;
              };
              audio.onerror = () => {
                setSpeakingMessageId(null);
                currentAudioRef.current = null;
              };
              await audio.play();
              return;
            }
          } else {
            const errData = await resp.json().catch(() => ({}));
            setVoiceNotice(errData.error || 'Sarvam TTS unavailable; using browser speech.');
          }
        } catch {
          setVoiceNotice('Could not reach Sarvam TTS; using browser speech.');
        }
      }

      // Graceful browser Web Speech fallback
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const cleanText = text.replace(/```[\s\S]*?```/g, ' code block ').replace(/[#*`_~]/g, '');
        const utter = new SpeechSynthesisUtterance(cleanText.slice(0, 1200));
        utter.lang = targetLang;
        utter.onend = () => setSpeakingMessageId(null);
        utter.onerror = () => setSpeakingMessageId(null);
        window.speechSynthesis.speak(utter);
      } else {
        setSpeakingMessageId(null);
        setVoiceNotice('Speech playback is not supported in this browser.');
      }
    },
    [health?.sarvamConfigured, language, speaker, speakingMessageId, stopSpeaking],
  );

  const handleNewChat = () => {
    const conv = createConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setAttachments([]);
    setInput('');
  };

  const handleRenameConversation = (id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title, updatedAt: Date.now() } : c)),
    );
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = createConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === id) {
        setActiveId(next[0].id);
      }
      return next;
    });
  };

  const updateConversationMessages = useCallback(
    (convId: string, updater: (prev: ChatMessage[]) => ChatMessage[], maybeTitle?: string) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const nextMessages = updater(c.messages);
          return {
            ...c,
            title: maybeTitle && c.title === 'New Chat' ? maybeTitle : c.title,
            messages: nextMessages,
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [],
  );

  const streamChatReply = useCallback(
    async (convId: string, historyForApi: ChatMessage[], modeOverride?: AssistantMode) => {
      const assistantMsgId = crypto.randomUUID();
      updateConversationMessages(convId, (msgs) => [
        ...msgs,
        { id: assistantMsgId, role: 'assistant', content: '', createdAt: Date.now() },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      let accumulated = '';
      try {
        const cleanHistory = historyForApi
          .filter((m) => {
            if (m.error) return false;
            const hasText = Boolean(m.content && m.content.trim().length > 0);
            const hasValidAttachment = Boolean(
              m.attachments?.some((a) => a.data && a.data.trim().length > 0),
            );
            return m.role === 'user' ? hasText || hasValidAttachment : hasText;
          })
          .map((m) => ({
            role: m.role,
            content: m.content.trim(),
            attachments: m.attachments
              ?.filter((a) => a.data && a.data.trim().length > 0)
              .map((a) => ({
                mimeType: a.mimeType,
                data: a.data,
                name: a.name,
                isText: a.isText,
              })),
          }));

        const resp = await fetch(apiUrl('/api/chat'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            language,
            assistantMode: modeOverride || assistantMode,
            provider: chatProvider,
            messages: cleanHistory,
          }),
        });

        if (!resp.ok || !resp.body) {
          const data = await resp.json().catch(() => ({ error: 'Chat request failed.' }));
          throw new Error(data.error || `HTTP ${resp.status}`);
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';
          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            const payload = JSON.parse(jsonStr) as { delta?: string; done?: boolean; error?: string };
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.delta) {
              accumulated += payload.delta;
              updateConversationMessages(convId, (msgs) =>
                msgs.map((m) => (m.id === assistantMsgId ? { ...m, content: accumulated } : m)),
              );
            }
          }
        }

        if (autoSpeak && accumulated.trim()) {
          void speakMessage(assistantMsgId, accumulated);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (!accumulated) {
            updateConversationMessages(convId, (msgs) =>
              msgs.filter((m) => m.id !== assistantMsgId),
            );
          }
        } else {
          const msg = err instanceof Error ? err.message : 'Unable to reach SUMI AI server.';
          updateConversationMessages(convId, (msgs) =>
            msgs.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: msg, error: true }
                : m,
            ),
          );
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [assistantMode, autoSpeak, chatProvider, language, speakMessage, updateConversationMessages],
  );

  const handleSend = async (
    promptOverride?: string,
    modeOverride?: AssistantMode,
    fromVoice = false,
  ) => {
    const text = (promptOverride ?? input).trim();
    if ((!text && attachments.length === 0) || isStreaming) return;
    if (modeOverride) setAssistantMode(modeOverride);

    const conv = activeConversation;
    if (!conv) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    // Detect bilingual app-open / WhatsApp / Call / SMS / Search commands first
    const commandResult =
      attachments.length === 0 && text
        ? parseAssistantCommand(text, contacts, customApps, language)
        : null;

    if (commandResult) {
      const assistantMsgId = crypto.randomUUID();
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: commandResult.replyText,
        action: commandResult.action,
        createdAt: Date.now(),
      };
      updateConversationMessages(
        conv.id,
        (msgs) => [...msgs, userMsg, assistantMsg],
        deriveTitle(text),
      );
      setInput('');
      setAttachments([]);
      setActiveView('chat');
      if (autoSpeak || fromVoice) {
        void speakMessage(assistantMsgId, commandResult.replyText.replace(/\*\*/g, ''));
      }
      return;
    }

    const nextHistory = [...conv.messages, userMsg];
    updateConversationMessages(conv.id, () => nextHistory, deriveTitle(text || attachments[0]?.name || 'Attachment'));
    setInput('');
    setAttachments([]);
    setActiveView('chat');

    await streamChatReply(conv.id, nextHistory, modeOverride);
  };

  handleSendRef.current = handleSend;

  // Hands-Free Voice Command Mode ("Sumi WhatsApp open chey", etc.)
  useEffect(() => {
    if (!handsFree) {
      if (handsFreeRecRef.current) {
        handsFreeRecRef.current.onend = null;
        handsFreeRecRef.current.stop();
        handsFreeRecRef.current = null;
      }
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setHandsFree(false);
      setVoiceNotice('Hands-free voice requires Chrome or Edge browser.');
      return;
    }
    let cancelled = false;
    const rec = new Ctor();
    rec.lang = language === 'en' ? 'en-IN' : 'te-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    handsFreeRecRef.current = rec;

    rec.onresult = (e) => {
      const startIdx = e.resultIndex ?? 0;
      for (let i = startIdx; i < e.results.length; i++) {
        const res = e.results[i];
        const transcript = res?.[0]?.transcript?.trim() || '';
        if (!transcript) continue;
        const parsed = parseAssistantCommand(transcript, contacts, customApps, language);
        if (parsed || /\b(sumi|à°¸à±‚à°®à°¿|à°¸à±à°®à°¿)\b/i.test(transcript)) {
          void handleSendRef.current?.(transcript, undefined, true);
        }
      }
    };
    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setHandsFree(false);
        setVoiceNotice('Microphone access denied. Allow mic permission to use Hands-Free mode.');
      }
    };
    rec.onend = () => {
      if (!cancelled) {
        try {
          rec.start();
        } catch {
          setHandsFree(false);
        }
      }
    };
    try {
      rec.start();
    } catch {
      setHandsFree(false);
    }

    return () => {
      cancelled = true;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore stop error
      }
      handsFreeRecRef.current = null;
    };
  }, [contacts, customApps, handsFree, language]);

  const handleRegenerate = async (assistantMessageId: string) => {
    if (isStreaming || !activeConversation) return;
    const idx = activeConversation.messages.findIndex((m) => m.id === assistantMessageId);
    if (idx <= 0) return;
    const historyUpToUser = activeConversation.messages.slice(0, idx);
    updateConversationMessages(activeConversation.id, () => historyUpToUser);
    await streamChatReply(activeConversation.id, historyUpToUser);
  };

  const handleStopStream = () => {
    abortRef.current?.abort();
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleTranslateMessage = async (msg: ChatMessage) => {
    if (msg.translatedContent) {
      updateConversationMessages(activeConversation.id, (msgs) =>
        msgs.map((m) => (m.id === msg.id ? { ...m, translatedContent: undefined } : m)),
      );
      return;
    }
    const isTe = containsTeluguScript(msg.content);
    setTranslatingId(msg.id);
    try {
      const resp = await fetch(apiUrl('/api/sarvam/translate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.content.slice(0, 1900),
          sourceLanguageCode: isTe ? 'te-IN' : 'en-IN',
          targetLanguageCode: isTe ? 'en-IN' : 'te-IN',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Translation failed.');
      updateConversationMessages(activeConversation.id, (msgs) =>
        msgs.map((m) =>
          m.id === msg.id ? { ...m, translatedContent: data.translatedText } : m,
        ),
      );
    } catch (err) {
      setVoiceNotice(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setTranslatingId(null);
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    e.target.value = '';
    for (const file of files) {
      if (file.size > 6 * 1024 * 1024) {
        setVoiceNotice(`${file.name} is larger than 6 MB.`);
        continue;
      }
      const isText =
        file.type.startsWith('text/') ||
        /\.(md|ts|tsx|js|jsx|py|json|csv|dart|sql|txt)$/i.test(file.name);
      try {
        if (isText) {
          const text = await file.text();
          setAttachments((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              name: file.name,
              mimeType: file.type || 'text/plain',
              data: text.slice(0, 16000),
              isText: true,
            },
          ]);
        } else {
          const b64 = await fileToBase64(file);
          const previewUrl = file.type.startsWith('image/')
            ? `data:${file.type};base64,${b64}`
            : undefined;
          setAttachments((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              name: file.name,
              mimeType: file.type || 'application/octet-stream',
              data: b64,
              previewUrl,
            },
          ]);
        }
      } catch {
        setVoiceNotice(`Could not read ${file.name}.`);
      }
    }
  };

  const startBrowserSpeechFallback = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setVoiceNotice('Voice recognition is not supported in this browser.');
      return;
    }
    const rec = new Ctor();
    rec.lang = language === 'en' ? 'en-IN' : 'te-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    speechRecRef.current = rec;
    setIsRecording(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript?.trim() || '';
      if (!transcript) return;
      if (parseAssistantCommand(transcript, contacts, customApps, language)) {
        void handleSendRef.current?.(transcript, undefined, true);
      } else {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setIsRecording(false);
      setVoiceNotice('Could not capture voice. Please allow microphone access.');
    };
    rec.onend = () => {
      setIsRecording(false);
      speechRecRef.current = null;
    };
    rec.start();
  };

  const toggleVoiceRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (speechRecRef.current) {
        speechRecRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    // Use Sarvam AI STT when configured on server; fallback to browser SpeechRecognition otherwise
    if (!health?.sarvamConfigured) {
      startBrowserSpeechFallback();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType.split(';')[0] });
        if (blob.size < 400) return;
        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const resp = await fetch(apiUrl('/api/sarvam/stt'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: mimeType.split(';')[0],
              languageCode: language === 'en' ? 'en-IN' : 'te-IN',
            }),
          });
          const data = await resp.json();
          if (!resp.ok) {
            throw new Error(data.error || 'Sarvam STT failed.');
          }
          if (data.transcript) {
            const transcript = String(data.transcript).trim();
            if (parseAssistantCommand(transcript, contacts, customApps, language)) {
              void handleSendRef.current?.(transcript, undefined, true);
            } else {
              setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
            }
          } else {
            setVoiceNotice('No speech detected. Please try again.');
          }
        } catch (err) {
          setVoiceNotice(err instanceof Error ? err.message : 'Transcription error.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setVoiceNotice('Microphone permission denied. Please enable mic access in your browser.');
    }
  };

  const handleDownloadZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    try {
      const resp = await fetch(apiUrl('/api/export-zip'));
      if (!resp.ok) throw new Error('ZIP export failed.');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sumi-ai-fullstack.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setVoiceNotice('Could not download the project ZIP archive.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const composerPlaceholder =
    assistantMode === 'code'
      ? copy.placeholderCode
      : assistantMode === 'polish'
        ? copy.placeholderPolish
        : copy.placeholderChat;

  const isEmptyChat = !activeConversation || activeConversation.messages.length === 0;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F7F6FA] text-[#171324] dark:bg-[#07060B] dark:text-[#F2EFF9]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onSelectView={setActiveView}
        conversations={conversations}
        activeConversationId={activeConversation?.id || ''}
        onSelectConversation={setActiveId}
        onNewChat={handleNewChat}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        language={language}
        onChangeLanguage={setLanguage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onDownloadZip={handleDownloadZip}
        downloadingZip={downloadingZip}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Top bar (single line, clean controls) */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-violet-950/8 dark:border-violet-400/10 bg-white/80 dark:bg-[#07060B]/85 backdrop-blur-md px-4 sm:px-6 z-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-600 hover:bg-violet-500/10 dark:text-neutral-300 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="truncate font-display text-sm sm:text-base font-medium text-neutral-900 dark:text-white">
              {activeView === 'chat'
                ? isEmptyChat
                  ? 'SUMI AI'
                  : activeConversation.title
                : activeView === 'commands'
                  ? copy.navCommands
                  : activeView === 'images'
                    ? copy.navImages
                    : activeView === 'videos'
                      ? copy.navVideos
                      : copy.navBlueprint}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton language={language} variant="header" />
            {activeView === 'chat' && (
              <>
                <button
                  type="button"
                  onClick={() => setHandsFree((v) => !v)}
                  title={handsFree ? 'Disable hands-free voice commands' : 'Enable hands-free voice commands'}
                  aria-label="Hands-free voice commands"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    handsFree
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-violet-950/10 dark:border-violet-400/15 text-neutral-600 hover:bg-violet-500/10 dark:text-neutral-300'
                  }`}
                >
                  {handsFree ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{handsFree ? 'Listening' : 'Voice Cmd'}</span>
                </button>
                <select
                  aria-label="Chat AI provider"
                  value={chatProvider}
                  onChange={(e) => setChatProvider(e.target.value as 'auto' | 'gemini' | 'sarvam')}
                  className="hidden md:block rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#120F1E] px-2.5 py-1.5 text-xs text-neutral-700 dark:text-neutral-200 focus:border-violet-500 focus:outline-none cursor-pointer"
                >
                  <option value="auto">AI: Auto</option>
                  <option value="gemini">AI: Gemini</option>
                  <option value="sarvam">AI: Sarvam</option>
                </select>
                <select
                  aria-label="Sarvam voice speaker"
                  value={speaker}
                  onChange={(e) => setSpeaker(e.target.value as (typeof SARVAM_SPEAKERS)[number])}
                  className="hidden lg:block rounded-lg border border-violet-950/10 dark:border-violet-400/15 bg-neutral-50 dark:bg-[#120F1E] px-2.5 py-1.5 text-xs text-neutral-700 dark:text-neutral-200 focus:border-violet-500 focus:outline-none capitalize cursor-pointer"
                >
                  {SARVAM_SPEAKERS.map((s) => (
                    <option key={s} value={s} className="capitalize">
                      Voice: {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setAutoSpeak((v) => !v)}
                  title={copy.autoSpeak}
                  aria-label={copy.autoSpeak}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    autoSpeak
                      ? 'border-violet-500/40 bg-violet-600/15 text-violet-700 dark:text-violet-200'
                      : 'border-violet-950/10 dark:border-violet-400/15 text-neutral-600 hover:bg-violet-500/10 dark:text-neutral-300'
                  }`}
                >
                  {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span className="hidden xl:inline">{copy.autoSpeak}</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
          {activeView === 'commands' ? (
            <CommandsView
              language={language}
              contacts={contacts}
              onAddContact={(c) => setContacts((prev) => [c, ...prev])}
              onDeleteContact={(id) => setContacts((prev) => prev.filter((c) => c.id !== id))}
              customApps={customApps}
              onAddCustomApp={(a) => setCustomApps((prev) => [a, ...prev])}
              onDeleteCustomApp={(id) => setCustomApps((prev) => prev.filter((a) => a.id !== id))}
              onRunCommand={(cmd) => void handleSend(cmd, 'general', false)}
            />
          ) : activeView === 'images' ? (
            <ImageStudio
              language={language}
              gallery={imageGallery}
              onImageCreated={(item) => setImageGallery((prev) => [item, ...prev])}
            />
          ) : activeView === 'videos' ? (
            <VideoStudio
              language={language}
              gallery={videoGallery}
              onVideoCreated={(item) => setVideoGallery((prev) => [item, ...prev])}
            />
          ) : activeView === 'blueprint' ? (
            <BlueprintView
              language={language}
              health={health}
              onDownloadZip={handleDownloadZip}
              downloadingZip={downloadingZip}
            />
          ) : isEmptyChat ? (
            /* Empty Welcome Screen with Animated Obsidian & Amethyst Orb */
            <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
              {!backdropError && isDark && (
                <img
                  src="/src/assets/images/sumi_orb_backdrop_1797842876129.jpg"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  onError={() => setBackdropError(true)}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
                />
              )}
              <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
                <AssistantOrb state={orbState} size="lg" />

                <h1 className="mt-5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-white text-balance">
                  {copy.welcomeTitle}
                </h1>
                <p className="mt-2.5 max-w-xl text-sm sm:text-base text-neutral-600 dark:text-neutral-300/85 leading-relaxed">
                  {copy.welcomeSubtitle}
                </p>

                <div className="mt-8 grid w-full grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {copy.starters.map((starter) => (
                    <button
                      key={starter.title}
                      type="button"
                      onClick={() => handleSend(starter.prompt, starter.mode)}
                      className="rounded-xl border border-violet-950/10 dark:border-violet-400/15 bg-white/85 dark:bg-[#110D1C]/80 backdrop-blur-xs px-4 py-3.5 hover:border-violet-500/45 hover:bg-violet-50/70 dark:hover:bg-[#181229] transition-colors cursor-pointer"
                    >
                      <div className="text-sm font-medium text-neutral-900 dark:text-white">
                        {starter.title}
                      </div>
                      <div className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                        {starter.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Populated Chat Message Stream */
            <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 space-y-6">
              {activeConversation.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="mt-0.5 shrink-0">
                        <AssistantOrb
                          state={
                            speakingMessageId === msg.id
                              ? 'speaking'
                              : isStreaming &&
                                  msg.id ===
                                    activeConversation.messages[
                                      activeConversation.messages.length - 1
                                    ]?.id
                                ? 'thinking'
                                : 'idle'
                          }
                          size="sm"
                        />
                      </div>
                    )}

                    <div
                      className={`min-w-0 max-w-[85%] ${
                        isUser
                          ? 'rounded-2xl rounded-tr-sm bg-violet-600 text-white px-4 py-3 shadow-[0_0_24px_-12px_rgba(139,92,246,0.9)]'
                          : 'flex-1 pt-0.5 text-neutral-900 dark:text-[#EFEBF9]'
                      }`}
                    >
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mb-2 flex flex-wrap gap-2">
                          {msg.attachments.map((att) =>
                            att.previewUrl ? (
                              <img
                                key={att.id}
                                src={att.previewUrl}
                                alt={att.name}
                                className="h-28 w-28 rounded-lg object-cover ring-1 ring-white/20"
                              />
                            ) : (
                              <span
                                key={att.id}
                                className="rounded-md bg-black/20 px-2.5 py-1 text-xs font-mono"
                              >
                                {att.name}
                              </span>
                            ),
                          )}
                        </div>
                      )}

                      {isUser ? (
                        <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                          {msg.content}
                        </p>
                      ) : msg.content ? (
                        <div className={msg.error ? 'text-red-500 dark:text-red-400' : ''}>
                          <MessageContent content={msg.content} />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 py-2 text-sm text-violet-500 dark:text-violet-300">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Thinking...</span>
                        </div>
                      )}

                      {msg.action && isSafeActionUrl(msg.action.url) && (
                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                          <a
                            href={msg.action.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors ${
                              msg.action.kind === 'whatsapp_message'
                                ? 'bg-emerald-600 hover:bg-emerald-500'
                                : 'bg-violet-600 hover:bg-violet-500'
                            }`}
                          >
                            {msg.action.kind === 'whatsapp_message' ? (
                              <MessageCircle className="h-4 w-4" />
                            ) : msg.action.kind === 'call' ? (
                              <Phone className="h-4 w-4" />
                            ) : (
                              <ExternalLink className="h-4 w-4" />
                            )}
                            <span>{msg.action.label}</span>
                          </a>

                          {msg.action.needsContactNumber && (
                            <button
                              type="button"
                              onClick={() => setActiveView('commands')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/18 px-3 py-2 text-xs font-medium text-violet-700 dark:text-violet-200 transition-colors cursor-pointer"
                            >
                              <Zap className="h-3.5 w-3.5" />
                              <span>Save contact number</span>
                            </button>
                          )}
                        </div>
                      )}

                      {msg.translatedContent && (
                        <div className="mt-3 rounded-xl border border-violet-500/20 bg-violet-500/6 px-3.5 py-2.5 text-sm text-neutral-800 dark:text-violet-100">
                          <div className="mb-1 text-[11px] font-medium text-violet-600 dark:text-violet-300">
                            Translation
                          </div>
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.translatedContent}
                          </p>
                        </div>
                      )}

                      {!isUser && msg.content && !msg.error && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200 transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            <span>{copiedId === msg.id ? copy.copied : copy.copy}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => speakMessage(msg.id, msg.content)}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-violet-500/10 transition-colors cursor-pointer ${
                              speakingMessageId === msg.id
                                ? 'text-violet-600 dark:text-violet-300 font-medium'
                                : 'hover:text-violet-700 dark:hover:text-violet-200'
                            }`}
                          >
                            {speakingMessageId === msg.id ? (
                              <Square className="h-3 w-3 fill-current" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {speakingMessageId === msg.id ? copy.stopSpeak : copy.speak}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTranslateMessage(msg)}
                            disabled={translatingId === msg.id}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {translatingId === msg.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Languages className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {msg.translatedContent ? copy.hideTranslation : copy.translate}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRegenerate(msg.id)}
                            disabled={isStreaming}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{copy.regenerate}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        {/* Bottom Composer Bar (Chat view) */}
        {activeView === 'chat' && (
          <div className="shrink-0 border-t border-violet-950/6 dark:border-violet-400/8 bg-[#F7F6FA]/90 dark:bg-[#07060B]/92 backdrop-blur-md px-3 pb-4 pt-2.5 sm:px-6">
            <div className="mx-auto w-full max-w-3xl">
              {voiceNotice && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-200">
                  <span>{voiceNotice}</span>
                  <button
                    type="button"
                    onClick={() => setVoiceNotice(null)}
                    className="p-0.5 cursor-pointer"
                    aria-label="Dismiss notice"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {(isRecording || isTranscribing) && (
                <div className="mb-2 text-center text-xs font-medium text-violet-600 dark:text-violet-300">
                  {isTranscribing ? copy.voiceTranscribing : copy.voiceListening}
                </div>
              )}

              <div className="rounded-2xl border border-violet-950/12 dark:border-violet-400/20 bg-white dark:bg-[#100D1B] shadow-[0_8px_36px_-16px_rgba(91,33,182,0.35)] focus-within:border-violet-500/60 transition-colors">
                {/* Attachment previews */}
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-3.5 pt-3">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="relative flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/6 px-2.5 py-1.5 text-xs"
                      >
                        {att.previewUrl && (
                          <img
                            src={att.previewUrl}
                            alt={att.name}
                            className="h-7 w-7 rounded object-cover"
                          />
                        )}
                        <span className="max-w-[140px] truncate">{att.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                          }
                          aria-label={`Remove ${att.name}`}
                          className="text-neutral-400 hover:text-red-500 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder={composerPlaceholder}
                  className="w-full resize-none bg-transparent px-4 pb-2 pt-3.5 text-[15px] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
                />

                <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
                  <div className="flex items-center gap-1 overflow-x-auto">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,application/pdf,.txt,.md,.py,.ts,.tsx,.js,.jsx,.json,.csv,.dart,.sql"
                      onChange={handleFilePick}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title={copy.attach}
                      aria-label={copy.attach}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-violet-500/10 hover:text-violet-600 dark:text-neutral-400 dark:hover:text-violet-300 transition-colors cursor-pointer"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>

                    <div className="mx-1 h-4 w-px bg-violet-950/10 dark:bg-violet-400/15" />

                    {(
                      [
                        { id: 'general', label: copy.modeGeneral },
                        { id: 'code', label: copy.modeCode },
                        { id: 'polish', label: copy.modePolish },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAssistantMode(m.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          assistantMode === m.id
                            ? 'bg-violet-600/14 text-violet-700 dark:bg-violet-500/22 dark:text-violet-200'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setActiveView('images')}
                      title={copy.navImages}
                      aria-label={copy.navImages}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-violet-500/10 hover:text-violet-600 dark:text-neutral-400 dark:hover:text-violet-300 transition-colors cursor-pointer"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveView('videos')}
                      title={copy.navVideos}
                      aria-label={copy.navVideos}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-violet-500/10 hover:text-violet-600 dark:text-neutral-400 dark:hover:text-violet-300 transition-colors cursor-pointer"
                    >
                      <Film className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={toggleVoiceRecording}
                      disabled={isTranscribing}
                      title={isRecording ? copy.voiceStop : copy.voiceStart}
                      aria-label={isRecording ? copy.voiceStop : copy.voiceStart}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                        isRecording
                          ? 'bg-red-500 text-white shadow-[0_0_20px_-4px_rgba(239,68,68,0.85)]'
                          : 'text-neutral-600 hover:bg-violet-500/12 hover:text-violet-600 dark:text-neutral-300 dark:hover:text-violet-200'
                      }`}
                    >
                      {isTranscribing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isRecording ? (
                        <Square className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Mic className="h-4 w-4" />
                      )}
                    </button>

                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={handleStopStream}
                        aria-label={copy.stop}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleSend()}
                        disabled={!input.trim() && attachments.length === 0}
                        aria-label={copy.send}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white shadow-[0_0_20px_-6px_rgba(139,92,246,0.9)] transition-colors cursor-pointer"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <OfflineIndicator />
    </div>
  );
}


