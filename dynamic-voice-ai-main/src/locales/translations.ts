export interface Translations {
  // App Title
  appTitle: string;
  appSubtitle: string;
  
  // Chat Interface
  voiceChatTitle: string;
  voiceModeLabel: string;
  voiceModeDescription: string;
  listeningText: string;
  thinkingText: string;
  speakingText: string;
  readyText: string;
  placeholderText: string;
  voicePlaceholderText: string;
  
  // 3D Avatar
  avatarTitle: string;
  avatarDescription: string;
  loadingAvatar: string;
  
  // Features
  colorfulCore: string;
  floatingParticles: string;
  stateRings: string;
  dynamicLighting: string;
  
  // Voice Controls
  startListening: string;
  stopListening: string;
  enableVoice: string;
  disableVoice: string;
  stopSpeaking: string;
  
  // Chat Modes
  voiceChatMode: string;
  realtimeVoiceMode: string;
  voiceChatDescription: string;
  realtimeVoiceDescription: string;
  
  // Status Messages
  statusListening: string;
  statusProcessing: string;
  statusSpeaking: string;
  statusReady: string;
  
  // Instructions
  voiceInstructions: string;
  medicalInstructions: string;
  
  // Performance
  highPerformance: string;
  advancedLevel: string;
  
  // Common
  loading: string;
  error: string;
  retry: string;
  clear: string;
}

export const translations: Record<string, Translations> = {
  en: {
    appTitle: 'Dr. Aura',
    appSubtitle: 'Your AI Medical Assistant',
    voiceChatTitle: 'Dr. Aura Voice Chat',
    voiceModeLabel: 'Enable Voice-to-Voice Mode (Faster, shorter responses)',
    voiceModeDescription: 'Enable Voice-to-Voice Mode (Faster, shorter responses)',
    listeningText: '👂 Listening carefully...',
    thinkingText: '💭 Processing...',
    speakingText: '💬 Providing guidance...',
    readyText: '🩺 Ready to assist with your health questions',
    placeholderText: 'Ask about health, wellness, or medical information...',
    voicePlaceholderText: 'Ask Dr. Aura about your health...',
    avatarTitle: 'Dr. Aura AI Assistant',
    avatarDescription: 'Unique colorful AI assistant with dynamic animations and vibrant effects',
    loadingAvatar: 'Loading 3D Avatar...',
    colorfulCore: 'Colorful Core',
    floatingParticles: 'Floating Particles',
    stateRings: 'State Rings',
    dynamicLighting: 'Dynamic Lighting',
    startListening: 'Start Listening',
    stopListening: 'Stop Listening',
    enableVoice: 'Enable Voice',
    disableVoice: 'Disable Voice',
    stopSpeaking: 'Stop Speaking',
    voiceChatMode: 'Voice Chat',
    realtimeVoiceMode: 'Real-time Voice Stream',
    voiceChatDescription: 'Traditional voice-to-voice with text display',
    realtimeVoiceDescription: 'Ultra-fast voice-to-voice communication',
    statusListening: '🎤 Listening... Speak now',
    statusProcessing: '💭 Processing your question...',
    statusSpeaking: '🔊 Dr. Aura is responding...',
    statusReady: '🩺 Tap to start voice conversation',
    voiceInstructions: '💡 Speak naturally - Dr. Aura will respond in real-time with voice and text',
    medicalInstructions: '🩺 Ask about health, wellness, symptoms, or general medical questions',
    highPerformance: 'High Performance',
    advancedLevel: 'Advanced Level',
    loading: 'Loading...',
    error: 'Error',
    retry: 'Retry',
    clear: 'Clear'
  },
  es: {
    appTitle: 'Dr. Aura',
    appSubtitle: 'Tu Asistente Médico de IA',
    voiceChatTitle: 'Chat de Voz Dr. Aura',
    voiceModeLabel: 'Habilitar Modo Voz a Voz (Respuestas más rápidas y cortas)',
    voiceModeDescription: 'Habilitar Modo Voz a Voz (Respuestas más rápidas y cortas)',
    listeningText: '👂 Escuchando cuidadosamente...',
    thinkingText: '💭 Procesando...',
    speakingText: '💬 Proporcionando orientación...',
    readyText: '🩺 Listo para ayudar con tus preguntas de salud',
    placeholderText: 'Pregunta sobre salud, bienestar o información médica...',
    voicePlaceholderText: 'Pregunta a Dr. Aura sobre tu salud...',
    avatarTitle: 'Asistente IA Dr. Aura',
    avatarDescription: 'Asistente IA colorido único con animaciones dinámicas y efectos vibrantes',
    loadingAvatar: 'Cargando Avatar 3D...',
    colorfulCore: 'Núcleo Colorido',
    floatingParticles: 'Partículas Flotantes',
    stateRings: 'Anillos de Estado',
    dynamicLighting: 'Iluminación Dinámica',
    startListening: 'Comenzar a Escuchar',
    stopListening: 'Dejar de Escuchar',
    enableVoice: 'Habilitar Voz',
    disableVoice: 'Deshabilitar Voz',
    stopSpeaking: 'Dejar de Hablar',
    voiceChatMode: 'Chat de Voz',
    realtimeVoiceMode: 'Transmisión de Voz en Tiempo Real',
    voiceChatDescription: 'Voz a voz tradicional con pantalla de texto',
    realtimeVoiceDescription: 'Comunicación voz a voz ultrarrápida',
    statusListening: '🎤 Escuchando... Habla ahora',
    statusProcessing: '💭 Procesando tu pregunta...',
    statusSpeaking: '🔊 Dr. Aura está respondiendo...',
    statusReady: '🩺 Toca para comenzar conversación de voz',
    voiceInstructions: '💡 Habla naturalmente - Dr. Aura responderá en tiempo real con voz y texto',
    medicalInstructions: '🩺 Pregunta sobre salud, bienestar, síntomas o preguntas médicas generales',
    highPerformance: 'Alto Rendimiento',
    advancedLevel: 'Nivel Avanzado',
    loading: 'Cargando...',
    error: 'Error',
    retry: 'Reintentar',
    clear: 'Limpiar'
  },
  fr: {
    appTitle: 'Dr. Aura',
    appSubtitle: 'Votre Assistant Médical IA',
    voiceChatTitle: 'Chat Vocal Dr. Aura',
    voiceModeLabel: 'Activer le Mode Vocal (Réponses plus rapides et courtes)',
    voiceModeDescription: 'Activer le Mode Vocal (Réponses plus rapides et courtes)',
    listeningText: '👂 Écoute attentivement...',
    thinkingText: '💭 Traitement...',
    speakingText: '💬 Fourniture de conseils...',
    readyText: '🩺 Prêt à aider avec vos questions de santé',
    placeholderText: 'Demandez des informations sur la santé, le bien-être ou médicales...',
    voicePlaceholderText: 'Demandez à Dr. Aura à propos de votre santé...',
    avatarTitle: 'Assistant IA Dr. Aura',
    avatarDescription: 'Assistant IA coloré unique avec animations dynamiques et effets vibrants',
    loadingAvatar: 'Chargement de l\'Avatar 3D...',
    colorfulCore: 'Cœur Coloré',
    floatingParticles: 'Particules Flottantes',
    stateRings: 'Anneaux d\'État',
    dynamicLighting: 'Éclairage Dynamique',
    startListening: 'Commencer à Écouter',
    stopListening: 'Arrêter d\'Écouter',
    enableVoice: 'Activer la Voix',
    disableVoice: 'Désactiver la Voix',
    stopSpeaking: 'Arrêter de Parler',
    voiceChatMode: 'Chat Vocal',
    realtimeVoiceMode: 'Transmission Vocale en Temps Réel',
    voiceChatDescription: 'Vocal traditionnel avec affichage de texte',
    realtimeVoiceDescription: 'Communication vocale ultra-rapide',
    statusListening: '🎤 Écoute... Parlez maintenant',
    statusProcessing: '💭 Traitement de votre question...',
    statusSpeaking: '🔊 Dr. Aura répond...',
    statusReady: '🩺 Appuyez pour commencer la conversation vocale',
    voiceInstructions: '💡 Parlez naturellement - Dr. Aura répondra en temps réel avec voix et texte',
    medicalInstructions: '🩺 Demandez des informations sur la santé, le bien-être, les symptômes ou questions médicales générales',
    highPerformance: 'Haute Performance',
    advancedLevel: 'Niveau Avancé',
    loading: 'Chargement...',
    error: 'Erreur',
    retry: 'Réessayer',
    clear: 'Effacer'
  },
  de: {
    appTitle: 'Dr. Aura',
    appSubtitle: 'Ihr KI-Medizinassistent',
    voiceChatTitle: 'Dr. Aura Sprach-Chat',
    voiceModeLabel: 'Sprach-zu-Sprach-Modus aktivieren (Schnellere, kürzere Antworten)',
    voiceModeDescription: 'Sprach-zu-Sprach-Modus aktivieren (Schnellere, kürzere Antworten)',
    listeningText: '👂 Hört aufmerksam zu...',
    thinkingText: '💭 Verarbeitung...',
    speakingText: '💬 Gibt Anleitung...',
    readyText: '🩺 Bereit, bei Ihren Gesundheitsfragen zu helfen',
    placeholderText: 'Fragen Sie nach Gesundheit, Wellness oder medizinischen Informationen...',
    voicePlaceholderText: 'Fragen Sie Dr. Aura nach Ihrer Gesundheit...',
    avatarTitle: 'Dr. Aura KI-Assistent',
    avatarDescription: 'Einzigartiger farbenfroher KI-Assistent mit dynamischen Animationen und lebendigen Effekten',
    loadingAvatar: '3D-Avatar wird geladen...',
    colorfulCore: 'Farbiger Kern',
    floatingParticles: 'Schwebende Partikel',
    stateRings: 'Zustandsringe',
    dynamicLighting: 'Dynamische Beleuchtung',
    startListening: 'Zuhören Starten',
    stopListening: 'Zuhören Stoppen',
    enableVoice: 'Stimme Aktivieren',
    disableVoice: 'Stimme Deaktivieren',
    stopSpeaking: 'Sprechen Stoppen',
    voiceChatMode: 'Sprach-Chat',
    realtimeVoiceMode: 'Echtzeit-Sprachstream',
    voiceChatDescription: 'Traditioneller Sprach-zu-Sprach mit Textanzeige',
    realtimeVoiceDescription: 'Ultra-schnelle Sprach-zu-Sprach-Kommunikation',
    statusListening: '🎤 Hört zu... Sprechen Sie jetzt',
    statusProcessing: '💭 Verarbeitung Ihrer Frage...',
    statusSpeaking: '🔊 Dr. Aura antwortet...',
    statusReady: '🩺 Tippen Sie, um Sprachgespräch zu starten',
    voiceInstructions: '💡 Sprechen Sie natürlich - Dr. Aura antwortet in Echtzeit mit Stimme und Text',
    medicalInstructions: '🩺 Fragen Sie nach Gesundheit, Wellness, Symptomen oder allgemeinen medizinischen Fragen',
    highPerformance: 'Hohe Leistung',
    advancedLevel: 'Fortgeschrittenes Niveau',
    loading: 'Laden...',
    error: 'Fehler',
    retry: 'Wiederholen',
    clear: 'Löschen'
  },
  ja: {
    appTitle: 'Dr. Aura',
    appSubtitle: 'あなたのAI医療アシスタント',
    voiceChatTitle: 'Dr. Aura音声チャット',
    voiceModeLabel: '音声対音声モードを有効にする（より速く、短い応答）',
    voiceModeDescription: '音声対音声モードを有効にする（より速く、短い応答）',
    listeningText: '👂 注意深く聞いています...',
    thinkingText: '💭 処理中...',
    speakingText: '💬 ガイダンスを提供中...',
    readyText: '🩺 健康に関する質問をお手伝いする準備ができています',
    placeholderText: '健康、ウェルネス、または医療情報について質問してください...',
    voicePlaceholderText: 'Dr. Auraにあなたの健康について質問してください...',
    avatarTitle: 'Dr. Aura AIアシスタント',
    avatarDescription: '動的アニメーションと鮮やかなエフェクトを持つユニークなカラフルなAIアシスタント',
    loadingAvatar: '3Dアバターを読み込み中...',
    colorfulCore: 'カラフルコア',
    floatingParticles: '浮遊粒子',
    stateRings: '状態リング',
    dynamicLighting: '動的照明',
    startListening: '聞き取り開始',
    stopListening: '聞き取り停止',
    enableVoice: '音声を有効にする',
    disableVoice: '音声を無効にする',
    stopSpeaking: '話すのを止める',
    voiceChatMode: '音声チャット',
    realtimeVoiceMode: 'リアルタイム音声ストリーム',
    voiceChatDescription: 'テキスト表示付きの従来の音声対音声',
    realtimeVoiceDescription: '超高速音声対音声通信',
    statusListening: '🎤 聞いています...今話してください',
    statusProcessing: '💭 あなたの質問を処理中...',
    statusSpeaking: '🔊 Dr. Auraが応答しています...',
    statusReady: '🩺 タップして音声会話を開始',
    voiceInstructions: '💡 自然に話してください - Dr. Auraが音声とテキストでリアルタイムに応答します',
    medicalInstructions: '🩺 健康、ウェルネス、症状、または一般的な医療質問について質問してください',
    highPerformance: '高性能',
    advancedLevel: '上級レベル',
    loading: '読み込み中...',
    error: 'エラー',
    retry: '再試行',
    clear: 'クリア'
  },
  zh: {
    appTitle: 'Dr. Aura',
    appSubtitle: '您的AI医疗助手',
    voiceChatTitle: 'Dr. Aura语音聊天',
    voiceModeLabel: '启用语音对语音模式（更快、更短的回复）',
    voiceModeDescription: '启用语音对语音模式（更快、更短的回复）',
    listeningText: '👂 仔细聆听中...',
    thinkingText: '💭 处理中...',
    speakingText: '💬 提供指导中...',
    readyText: '🩺 准备协助您的健康问题',
    placeholderText: '询问健康、保健或医疗信息...',
    voicePlaceholderText: '向Dr. Aura询问您的健康...',
    avatarTitle: 'Dr. Aura AI助手',
    avatarDescription: '具有动态动画和鲜艳效果的独特彩色AI助手',
    loadingAvatar: '加载3D头像中...',
    colorfulCore: '彩色核心',
    floatingParticles: '浮动粒子',
    stateRings: '状态环',
    dynamicLighting: '动态照明',
    startListening: '开始聆听',
    stopListening: '停止聆听',
    enableVoice: '启用语音',
    disableVoice: '禁用语音',
    stopSpeaking: '停止说话',
    voiceChatMode: '语音聊天',
    realtimeVoiceMode: '实时语音流',
    voiceChatDescription: '带文本显示的传统语音对语音',
    realtimeVoiceDescription: '超快速语音对语音通信',
    statusListening: '🎤 聆听中...现在说话',
    statusProcessing: '💭 处理您的问题中...',
    statusSpeaking: '🔊 Dr. Aura正在回应...',
    statusReady: '🩺 点击开始语音对话',
    voiceInstructions: '💡 自然说话 - Dr. Aura将用语音和文本实时回应',
    medicalInstructions: '🩺 询问健康、保健、症状或一般医疗问题',
    highPerformance: '高性能',
    advancedLevel: '高级级别',
    loading: '加载中...',
    error: '错误',
    retry: '重试',
    clear: '清除'
  },
  ar: {
    appTitle: 'د. أورا',
    appSubtitle: 'مساعدك الطبي الذكي',
    voiceChatTitle: 'محادثة صوتية د. أورا',
    voiceModeLabel: 'تفعيل وضع الصوت للصوت (استجابات أسرع وأقصر)',
    voiceModeDescription: 'تفعيل وضع الصوت للصوت (استجابات أسرع وأقصر)',
    listeningText: '👂 أستمع بعناية...',
    thinkingText: '💭 معالجة...',
    speakingText: '💬 أقدم التوجيه...',
    readyText: '🩺 مستعد لمساعدتك في أسئلة صحتك',
    placeholderText: 'اسأل عن الصحة أو العافية أو المعلومات الطبية...',
    voicePlaceholderText: 'اسأل د. أورا عن صحتك...',
    avatarTitle: 'مساعد د. أورا الذكي',
    avatarDescription: 'مساعد ذكي ملون فريد مع رسوم متحركة ديناميكية وتأثيرات نابضة بالحياة',
    loadingAvatar: 'تحميل الصورة الرمزية ثلاثية الأبعاد...',
    colorfulCore: 'النواة الملونة',
    floatingParticles: 'الجسيمات العائمة',
    stateRings: 'حلقات الحالة',
    dynamicLighting: 'الإضاءة الديناميكية',
    startListening: 'بدء الاستماع',
    stopListening: 'إيقاف الاستماع',
    enableVoice: 'تفعيل الصوت',
    disableVoice: 'إلغاء تفعيل الصوت',
    stopSpeaking: 'إيقاف الكلام',
    voiceChatMode: 'محادثة صوتية',
    realtimeVoiceMode: 'بث صوتي فوري',
    voiceChatDescription: 'صوت تقليدي مع عرض نص',
    realtimeVoiceDescription: 'اتصال صوتي فائق السرعة',
    statusListening: '🎤 أستمع... تحدث الآن',
    statusProcessing: '💭 معالجة سؤالك...',
    statusSpeaking: '🔊 د. أورا يرد...',
    statusReady: '🩺 اضغط لبدء المحادثة الصوتية',
    voiceInstructions: '💡 تحدث بشكل طبيعي - د. أورا سيرد في الوقت الفعلي بالصوت والنص',
    medicalInstructions: '🩺 اسأل عن الصحة أو العافية أو الأعراض أو الأسئلة الطبية العامة',
    highPerformance: 'أداء عالي',
    advancedLevel: 'مستوى متقدم',
    loading: 'تحميل...',
    error: 'خطأ',
    retry: 'إعادة المحاولة',
    clear: 'مسح'
  },
  ta: {
    appTitle: 'டாக்டர் ஆரா',
    appSubtitle: 'உங்கள் AI மருத்துவ உதவியாளர்',
    voiceChatTitle: 'டாக்டர் ஆரா குரல் அரட்டை',
    voiceModeLabel: 'குரல்-க்குரல் பயன்முறையை இயக்கவும் (வேகமான, குறுகிய பதில்கள்)',
    voiceModeDescription: 'குரல்-க்குரல் பயன்முறையை இயக்கவும் (வேகமான, குறுகிய பதில்கள்)',
    listeningText: '👂 கவனமாக கேட்டுக்கொண்டிருக்கிறேன்...',
    thinkingText: '💭 செயலாக்குகிறேன்...',
    speakingText: '💬 வழிகாட்டுதல் வழங்குகிறேன்...',
    readyText: '🩺 உங்கள் உடல்நல கேள்விகளுக்கு உதவ தயாராக இருக்கிறேன்',
    placeholderText: 'உடல்நலம், நல்வாழ்வு அல்லது மருத்துவ தகவல்களைப் பற்றி கேளுங்கள்...',
    voicePlaceholderText: 'உங்கள் உடல்நலம் பற்றி டாக்டர் ஆராவிடம் கேளுங்கள்...',
    avatarTitle: 'டாக்டர் ஆரா AI உதவியாளர்',
    avatarDescription: 'டைனமிக் அனிமேஷன்கள் மற்றும் உயிரோடு விளைவுகளுடன் தனித்துவமான வண்ணமயமான AI உதவியாளர்',
    loadingAvatar: '3D அவதாரம் ஏற்றப்படுகிறது...',
    colorfulCore: 'வண்ணமயமான மையம்',
    floatingParticles: 'மிதக்கும் துகள்கள்',
    stateRings: 'நிலை வளையங்கள்',
    dynamicLighting: 'டைனமிக் விளக்கு',
    startListening: 'கேட்கத் தொடங்கு',
    stopListening: 'கேட்பதை நிறுத்து',
    enableVoice: 'குரலை இயக்கு',
    disableVoice: 'குரலை முடக்கு',
    stopSpeaking: 'பேசுவதை நிறுத்து',
    voiceChatMode: 'குரல் அரட்டை',
    realtimeVoiceMode: 'நிகழ்நேர குரல் ஸ்ட்ரீம்',
    voiceChatDescription: 'உரை காட்சியுடன் பாரம்பரிய குரல்-க்குரல்',
    realtimeVoiceDescription: 'மிக வேகமான குரல்-க்குரல் தகவல்தொடர்பு',
    statusListening: '🎤 கேட்டுக்கொண்டிருக்கிறேன்... இப்போது பேசுங்கள்',
    statusProcessing: '💭 உங்கள் கேள்வியை செயலாக்குகிறேன்...',
    statusSpeaking: '🔊 டாக்டர் ஆரா பதிலளிக்கிறார்...',
    statusReady: '🩺 குரல் உரையாடலைத் தொடங்க கிளிக் செய்யவும்',
    voiceInstructions: '💡 இயற்கையாக பேசுங்கள் - டாக்டர் ஆரா குரல் மற்றும் உரையுடன் நிகழ்நேரத்தில் பதிலளிப்பார்',
    medicalInstructions: '🩺 உடல்நலம், நல்வாழ்வு, அறிகுறிகள் அல்லது பொதுவான மருத்துவ கேள்விகளைப் பற்றி கேளுங்கள்',
    highPerformance: 'உயர் செயல்திறன்',
    advancedLevel: 'மேம்பட்ட நிலை',
    loading: 'ஏற்றப்படுகிறது...',
    error: 'பிழை',
    retry: 'மீண்டும் முயற்சி',
    clear: 'அழிக்க'
  }
};

export const getTranslation = (language: string, key: keyof Translations): string => {
  return translations[language]?.[key] || translations.en[key] || key;
};
