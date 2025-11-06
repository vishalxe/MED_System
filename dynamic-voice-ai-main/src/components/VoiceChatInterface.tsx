import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Send, Mic, MicOff, Volume2, VolumeX, Settings, Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useLanguage, supportedLanguages } from '@/hooks/useLanguage';
import { getTranslation } from '@/locales/translations';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface VoiceChatInterfaceProps {
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

export default function VoiceChatInterface({ onStateChange }: VoiceChatInterfaceProps) {
  const { currentLanguage, changeLanguage, getCurrentLanguageConfig, isLoading: languageLoading } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceMode, setVoiceMode] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.2);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true; // Keep listening
      recognitionRef.current.interimResults = true; // Get interim results
      recognitionRef.current.lang = getCurrentLanguageConfig().voiceCode;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
        onStateChange('listening');
      };

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setInput(finalTranscript);
          setIsListening(false);
          onStateChange('idle');
          // Stop recognition after getting final result
          if (recognitionRef.current) {
            recognitionRef.current.stop();
          }
        } else if (interimTranscript) {
          setInput(interimTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        onStateChange('idle');
        
        // Handle specific errors
        if (event.error === 'not-allowed') {
          toast.error('Microphone permission denied. Please allow microphone access.');
        } else if (event.error === 'no-speech') {
          toast.error('No speech detected. Please try again.');
        } else if (event.error === 'audio-capture') {
          toast.error('No microphone found. Please check your microphone.');
        } else {
          toast.error(`Speech recognition error: ${event.error}`);
        }
      };

      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        onStateChange('idle');
      };

      recognitionRef.current.onnomatch = () => {
        console.log('No speech was recognized');
        toast.error('No speech was recognized. Please try again.');
      };
    }

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      // Get available voices
      const voices = speechSynthesis.getVoices();
      console.log('Available voices:', voices);
    }
  }, [onStateChange]);

  const speakText = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    utterance.volume = 0.8;

    // Try to use a voice that matches the current language
    const voices = speechSynthesis.getVoices();
    const currentLangConfig = getCurrentLanguageConfig();
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith(currentLangConfig.voiceCode.split('-')[0]) ||
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.name.includes('Samantha') ||
      voice.name.includes('Karen')
    );
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      onStateChange('speaking');
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      onStateChange('idle');
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setIsSpeaking(false);
      onStateChange('idle');
    };

    synthesisRef.current = utterance;
    speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      onStateChange('idle');
    }
  };

  const toggleListening = async () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      onStateChange('idle');
    } else {
      try {
        // Request microphone permission first
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
          } catch (permissionError) {
            console.error('Microphone permission denied:', permissionError);
            toast.error('Microphone permission denied. Please allow microphone access in your browser settings.');
            return;
          }
        }

        // Start speech recognition
        recognitionRef.current.start();
        console.log('Starting speech recognition...');
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        if (error.name === 'NotAllowedError') {
          toast.error('Microphone permission denied. Please allow microphone access.');
        } else if (error.name === 'NotFoundError') {
          toast.error('No microphone found. Please check your microphone.');
        } else {
          toast.error('Failed to start speech recognition. Please try again.');
        }
        setIsListening(false);
        onStateChange('idle');
      }
    }
  };

  const streamChat = async (userMessage: string) => {
    const newMessages = [...messages, { 
      role: 'user' as const, 
      content: userMessage,
      timestamp: new Date()
    }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    onStateChange('thinking');

    const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

    let assistantContent = '';
    let hasStartedSpeaking = false;

    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ 
          messages: newMessages,
          voiceMode: voiceMode,
          language: currentLanguage
        }),
      });

      if (!resp.ok || !resp.body) throw new Error('Failed to start stream');

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';

      const updateAssistantMessage = (content: string) => {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role === 'assistant') {
            return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content } : m));
          }
          return [...prev, { role: 'assistant', content, timestamp: new Date() }];
        });
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              if (!hasStartedSpeaking && voiceEnabled && voiceMode) {
                hasStartedSpeaking = true;
                onStateChange('speaking');
              }
              assistantContent += content;
              updateAssistantMessage(assistantContent);
            }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }

      // Speak the complete response if voice is enabled
      if (voiceEnabled && assistantContent) {
        speakText(assistantContent);
      }

      setIsLoading(false);
      if (!voiceEnabled || !voiceMode) {
        onStateChange('idle');
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to get response');
      setIsLoading(false);
      onStateChange('idle');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    streamChat(input);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="glass rounded-3xl p-6 flex flex-col h-full smooth glow">
      {/* Header with Voice Controls and Language Selector */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold">{getTranslation(currentLanguage, 'voiceChatTitle')}</h3>
          <Badge variant={voiceMode ? "default" : "secondary"}>
            {voiceMode ? getTranslation(currentLanguage, 'voiceChatMode') : "Text Mode"}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <DropdownMenu open={isLanguageMenuOpen} onOpenChange={setIsLanguageMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm"
                className="flex items-center gap-2 smooth"
                disabled={languageLoading}
              >
                <Globe className="h-4 w-4" />
                <span className="text-sm">{getCurrentLanguageConfig().flag}</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  {getCurrentLanguageConfig().code.toUpperCase()}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 max-h-80 overflow-y-auto" align="end">
              <div className="p-2">
                <p className="text-xs font-medium text-muted-foreground mb-2">Select Language</p>
                {supportedLanguages.map((language) => (
                  <DropdownMenuItem
                    key={language.code}
                    onClick={() => {
                      changeLanguage(language.code);
                      setIsLanguageMenuOpen(false);
                    }}
                    className="flex items-center justify-between p-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{language.flag}</span>
                      <div>
                        <p className="font-medium text-sm">{language.nativeName}</p>
                        <p className="text-xs text-muted-foreground">{language.name}</p>
                      </div>
                    </div>
                    {currentLanguage === language.code && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={voiceEnabled ? "text-primary" : "text-muted-foreground"}
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          
          {isSpeaking && (
            <Button
              variant="ghost"
              size="icon"
              onClick={stopSpeaking}
              className="text-destructive"
            >
              <VolumeX className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Voice Mode Toggle */}
      <div className="flex items-center space-x-2 mb-4">
        <Switch
          id="voice-mode"
          checked={voiceMode}
          onCheckedChange={setVoiceMode}
        />
        <Label htmlFor="voice-mode" className="text-sm">
          {getTranslation(currentLanguage, 'voiceModeLabel')}
        </Label>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 pr-4 mb-4">
        <AnimatePresence>
          {messages.map((message, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`mb-4 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className="max-w-[80%]">
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'glass'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1 text-center">
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start mb-4"
          >
            <div className="glass rounded-2xl px-4 py-3">
              <div className="flex space-x-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                  className="w-2 h-2 bg-primary rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                  className="w-2 h-2 bg-secondary rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                  className="w-2 h-2 bg-accent rounded-full"
                />
              </div>
            </div>
          </motion.div>
        )}
      </ScrollArea>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Button
          type="button"
          size="icon"
          variant={isListening ? 'default' : 'outline'}
          onClick={toggleListening}
          className={`smooth ${isListening ? 'glow' : ''}`}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={voiceMode ? "Tell me how you're feeling, and I'll listen with care..." : "Share your health concerns, and I'll provide gentle guidance..."}
          className="glass border-0 focus-visible:ring-primary"
          disabled={isLoading}
        />
        <Button type="submit" size="icon" disabled={!input.trim() || isLoading} className="smooth">
          <Send className="h-4 w-4" />
        </Button>
      </form>

      {/* Status Indicators */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
        {isListening && <span className="flex items-center gap-1">👂 Listening with care...</span>}
        {isLoading && <span className="flex items-center gap-1">💭 Thinking about the best way to help you...</span>}
        {isSpeaking && <span className="flex items-center gap-1">💬 Speaking with gentle guidance...</span>}
        {!isListening && !isLoading && !isSpeaking && <span>🩺 Ready to listen and provide caring support</span>}
      </div>
    </div>
  );
}
