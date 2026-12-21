import type { LanguageMode } from '../types/sumi';

export const UI_COPY = {
  en: {
    newChat: 'New Chat',
    searchChats: 'Search conversations...',
    navChat: 'Chat',
    navImages: 'Image Studio',
    navVideos: 'Video Studio',
    navCommands: 'Commands',
    navBlueprint: 'Blueprint & ZIP',
    exportZip: 'Download ZIP',
    exporting: 'Preparing ZIP...',
    welcomeTitle: 'Hello, I am SUMI AI',
    welcomeSubtitle:
      'Your bilingual personal assistant for Telugu & English voice chat, coding, writing polish, and visual creation.',
    placeholderChat: 'Ask SUMI AI anything in English or Telugu...',
    placeholderCode: 'Paste code or describe what you want to build...',
    placeholderPolish: 'Paste text to correct spelling, grammar, and tone...',
    send: 'Send',
    stop: 'Stop',
    attach: 'Attach file',
    voiceStart: 'Voice input',
    voiceStop: 'Stop recording',
    voiceListening: 'Listening... speak in Telugu or English',
    voiceTranscribing: 'Transcribing with Sarvam AI...',
    autoSpeak: 'Auto voice reply',
    modeGeneral: 'Assistant',
    modeCode: 'Code',
    modePolish: 'Polish',
    copy: 'Copy',
    copied: 'Copied',
    speak: 'Speak',
    stopSpeak: 'Stop audio',
    translate: 'Translate to TE',
    hideTranslation: 'Hide translation',
    regenerate: 'Regenerate',
    rename: 'Rename',
    delete: 'Delete',
    noChats: 'No conversations yet',
    noSearchMatches: 'No matching chats',
    imageStudioTitle: 'Image Studio',
    imageStudioDesc: 'Generate visuals and concept artwork from English or Telugu descriptions.',
    imagePromptPlaceholder: 'Describe the image you want to create...',
    generateImage: 'Generate Image',
    generatingImage: 'Creating image...',
    videoStudioTitle: 'Video Studio',
    videoStudioDesc: 'Create short cinematic clips from text prompts with Omni Flash.',
    videoPromptPlaceholder: 'Describe the scene, camera movement, and lighting...',
    generateVideo: 'Generate Video',
    generatingVideo: 'Rendering video...',
    blueprintTitle: 'Project Blueprint & ZIP Export',
    blueprintDesc:
      'Download the complete SUMI AI web project source code along with the Flutter Android app starter, Python FastAPI (Sarvam AI + Gemini + WebSocket) backend, and PostgreSQL schema.',
    downloadFullZip: 'Download Complete ZIP',
    starters: [
      {
        title: 'Telugu & English Voice Chat',
        prompt: 'నమస్కారం SUMI! ఈ రోజు నా పనులను ప్లాన్ చేసుకోవడంలో తెలుగులో సహాయం చేయగలవా?',
        mode: 'general' as const,
      },
      {
        title: 'Generate & Explain Code',
        prompt: 'Write a clean FastAPI WebSocket chat endpoint in Python with JWT auth and explain each step.',
        mode: 'code' as const,
      },
      {
        title: 'Spelling & Writing Polish',
        prompt: 'Correct the spelling and grammar: "Tommorow I am go to office early for discus about new AI project with team."',
        mode: 'polish' as const,
      },
      {
        title: 'Plan a Mobile Feature',
        prompt: 'Design the database schema and REST API endpoints for a personal assistant with reminders and Telugu voice notes.',
        mode: 'general' as const,
      },
    ],
  },
  te: {
    newChat: 'కొత్త చాట్',
    searchChats: 'సంభాషణలను వెతకండి...',
    navChat: 'చాట్',
    navImages: 'ఇమేజ్ స్టూడియో',
    navVideos: 'వీడియో స్టూడియో',
    navCommands: 'కమాండ్స్',
    navBlueprint: 'బ్లూప్రింట్ & ZIP',
    exportZip: 'ZIP డౌన్‌లోడ్',
    exporting: 'ZIP సిద్ధం అవుతోంది...',
    welcomeTitle: 'నమస్కారం! నేను SUMI AI',
    welcomeSubtitle:
      'తెలుగు మరియు ఇంగ్లీష్ వాయిస్ చాట్, కోడింగ్, స్పెల్లింగ్ సరిదిద్దడం, ఇమేజ్ & వీడియో సృష్టి కోసం మీ వ్యక్తిగత AI అసిస్టెంట్.',
    placeholderChat: 'తెలుగు లేదా ఇంగ్లీష్‌లో ఏదైనా అడగండి...',
    placeholderCode: 'కోడ్ పేస్ట్ చేయండి లేదా ఏమి నిర్మించాలో చెప్పండి...',
    placeholderPolish: 'స్పెల్లింగ్ & వ్యాకరణం సరిదిద్దవలసిన టెక్స్ట్ పేస్ట్ చేయండి...',
    send: 'పంపండి',
    stop: 'ఆపండి',
    attach: 'ఫైల్ జోడించండి',
    voiceStart: 'వాయిస్ ఇన్‌పుట్',
    voiceStop: 'రికార్డింగ్ ఆపండి',
    voiceListening: 'వింటున్నాను... తెలుగు లేదా ఇంగ్లీష్‌లో మాట్లాడండి',
    voiceTranscribing: 'Sarvam AI ద్వారా టెక్స్ట్‌గా మారుస్తోంది...',
    autoSpeak: 'ఆటో వాయిస్ రిప్లై',
    modeGeneral: 'అసిస్టెంట్',
    modeCode: 'కోడ్',
    modePolish: 'సవరణ',
    copy: 'కాపీ',
    copied: 'కాపీ అయింది',
    speak: 'వినండి',
    stopSpeak: 'ఆపండి',
    translate: 'EN కి అనువదించు',
    hideTranslation: 'అనువాదం దాచు',
    regenerate: 'మళ్ళీ రూపొందించు',
    rename: 'పేరు మార్చు',
    delete: 'తొలగించు',
    noChats: 'ఇంకా సంభాషణలు లేవు',
    noSearchMatches: 'సరిపోలే చాట్‌లు లేవు',
    imageStudioTitle: 'ఇమేజ్ స్టూడియో',
    imageStudioDesc: 'తెలుగు లేదా ఇంగ్లీష్ వివరణల నుండి అద్భుతమైన చిత్రాలను రూపొందించండి.',
    imagePromptPlaceholder: 'మీరు సృష్టించాలనుకుంటున్న చిత్రాన్ని వివరించండి...',
    generateImage: 'చిత్రం రూపొందించు',
    generatingImage: 'చిత్రం తయారవుతోంది...',
    videoStudioTitle: 'వీడియో స్టూడియో',
    videoStudioDesc: 'టెక్స్ట్ ప్రాంప్ట్ నుండి చిన్న సినిమాటిక్ వీడియో క్లిప్‌లను సృష్టించండి.',
    videoPromptPlaceholder: 'దృశ్యం, కెమెరా కదలిక మరియు లైటింగ్ వివరించండి...',
    generateVideo: 'వీడియో రూపొందించు',
    generatingVideo: 'వీడియో తయారవుతోంది...',
    blueprintTitle: 'ప్రాజెక్ట్ బ్లూప్రింట్ & ZIP డౌన్‌లోడ్',
    blueprintDesc:
      'SUMI AI వెబ్ యాప్ సోర్స్ కోడ్‌తో పాటు Flutter Android యాప్, Python FastAPI (Sarvam AI + Gemini + WebSocket) బ్యాకెండ్ మరియు PostgreSQL స్కీమాను ఒకే ZIP ఫైల్‌లో డౌన్‌లోడ్ చేసుకోండి.',
    downloadFullZip: 'పూర్తి ZIP డౌన్‌లోడ్ చేయండి',
    starters: [
      {
        title: 'తెలుగు వాయిస్ & డైలీ ప్లాన్',
        prompt: 'నమస్కారం SUMI! ఈ రోజు నా పనులను ప్లాన్ చేసుకోవడంలో తెలుగులో సహాయం చేయగలవా?',
        mode: 'general' as const,
      },
      {
        title: 'కోడ్ రాయడం & వివరణ',
        prompt: 'Python FastAPI లో WebSocket చాట్ API రాసి ప్రతి స్టెప్ తెలుగులో వివరించు.',
        mode: 'code' as const,
      },
      {
        title: 'స్పెల్లింగ్ & వ్యాకరణ సవరణ',
        prompt: 'ఈ వాక్యంలో స్పెల్లింగ్ సరిదిద్దు: "Tommorow I am go to office early for discus about new AI project with team."',
        mode: 'polish' as const,
      },
      {
        title: 'మొబైల్ యాప్ ప్లాన్',
        prompt: 'రిమైండర్లు మరియు తెలుగు వాయిస్ నోట్స్ కోసం PostgreSQL డేటాబేస్ టేబుల్స్ డిజైన్ చేయండి.',
        mode: 'general' as const,
      },
    ],
  },
} as const;

export function getUiCopy(mode: LanguageMode) {
  return mode === 'te' ? UI_COPY.te : UI_COPY.en;
}

export function containsTeluguScript(text: string): boolean {
  return /[\u0C00-\u0C7F]/.test(text);
}

export function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}
