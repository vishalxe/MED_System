import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Mic, MicOff, Volume2, VolumeX, Zap, Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useLanguage, supportedLanguages } from '@/hooks/useLanguage';
import { getTranslation } from '@/locales/translations';

interface RealtimeVoiceStreamProps {
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

export default function RealtimeVoiceStream({ onStateChange }: RealtimeVoiceStreamProps) {
  const { currentLanguage, changeLanguage, getCurrentLanguageConfig, isLoading: languageLoading } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Array<{role: string, content: string}>>([]);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Initialize speech recognition with continuous mode
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = getCurrentLanguageConfig().voiceCode;
      recognitionRef.current.maxAlternatives = 1;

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

        // If we have a final transcript, process it immediately
        if (finalTranscript.trim()) {
          processVoiceInput(finalTranscript.trim());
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
        } else if (event.error !== 'aborted') {
          toast.error(`Speech recognition error: ${event.error}`);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        onStateChange('idle');
      };
    }
  }, [onStateChange]);

  const processVoiceInput = useCallback(async (transcript: string) => {
    if (!transcript.trim()) return;

    setIsProcessing(true);
    onStateChange('thinking');
    setCurrentResponse('');

    // Add user message to history
    const newHistory = [...conversationHistory, { role: 'user', content: transcript }];
    setConversationHistory(newHistory);

    try {
      // Cancel any ongoing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ 
          messages: newHistory,
          voiceMode: true, // Always use voice mode for real-time
          language: currentLanguage
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to start stream');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';
      let fullResponse = '';

      onStateChange('speaking');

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
              fullResponse += content;
              setCurrentResponse(fullResponse);
              
              // Start speaking as soon as we have enough content
              if (fullResponse.length > 20 && !isSpeaking) {
                speakText(fullResponse);
              }
            }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }

      // Add assistant response to history
      setConversationHistory(prev => [...prev, { role: 'assistant', content: fullResponse }]);

    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Voice processing error:', error);
        toast.error('Failed to process voice input');
      }
    } finally {
      setIsProcessing(false);
      if (!isSpeaking) {
        onStateChange('idle');
      }
    }
  }, [conversationHistory, isSpeaking, onStateChange]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.3; // Slightly faster for real-time
    utterance.pitch = 1.0;
    utterance.volume = 0.9;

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

  const clearConversation = () => {
    setConversationHistory([]);
    setCurrentResponse('');
    stopSpeaking();
  };

  return (
    <div className="glass rounded-3xl p-6 flex flex-col h-full smooth glow">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-bold">{getTranslation(currentLanguage, 'realtimeVoiceMode')}</h3>
          <Badge variant="default" className="bg-gradient-to-r from-primary to-secondary">
            <Zap className="h-3 w-3 mr-1" />
            Real-time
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
            size="sm"
            onClick={clearConversation}
            className="text-muted-foreground hover:text-foreground"
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Main Voice Control */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <motion.div
          animate={{
            scale: isListening ? [1, 1.1, 1] : 1,
          }}
          transition={{
            duration: 1,
            repeat: isListening ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          <Button
            size="lg"
            variant={isListening ? "default" : "outline"}
            onClick={toggleListening}
            disabled={isProcessing}
            className={`w-20 h-20 rounded-full ${
              isListening ? 'bg-primary glow' : ''
            }`}
          >
            {isListening ? (
              <MicOff className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
          </Button>
        </motion.div>

        {/* Status Display */}
        <div className="text-center">
          <AnimatePresence mode="wait">
            {isListening && (
              <motion.div
                key="listening"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg font-medium text-primary"
              >
                🎤 Listening... Speak now
              </motion.div>
            )}
            {isProcessing && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg font-medium text-secondary"
              >
                💭 Processing your question...
              </motion.div>
            )}
            {isSpeaking && (
              <motion.div
                key="speaking"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg font-medium text-accent"
              >
                🔊 Dr. Aura is responding...
              </motion.div>
            )}
            {!isListening && !isProcessing && !isSpeaking && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg font-medium text-muted-foreground"
              >
                🩺 Tap to start voice conversation
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Current Response Display */}
        {currentResponse && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl"
          >
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Dr. Aura's Response</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{currentResponse}</p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mt-6">
        {isSpeaking && (
          <Button
            variant="outline"
            size="sm"
            onClick={stopSpeaking}
            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <VolumeX className="h-4 w-4 mr-2" />
            Stop Speaking
          </Button>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center text-xs text-muted-foreground mt-4">
        <p>💡 Speak naturally - I'll listen with care and respond gently</p>
        <p>🩺 Share your health concerns, and I'll provide understanding guidance</p>
      </div>
    </div>
  );
}
