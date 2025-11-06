import { useState, lazy, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import SimpleAvatar from './SimpleAvatar';

// Lazy load heavy components for faster initial load
const VoiceChatInterface = lazy(() => import('./VoiceChatInterface'));
const RealtimeVoiceStream = lazy(() => import('./RealtimeVoiceStream'));
const MedicalDiagnosisInterface = lazy(() => import('./MedicalDiagnosisInterface'));
const MedicalHistoryTracker = lazy(() => import('./MedicalHistoryTracker'));

interface ChatModeSelectorProps {
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

type ChatMode = 'voice-chat' | 'realtime-voice' | 'medical-diagnosis' | 'medical-history';

const chatModes = [
  {
    id: 'voice-chat' as ChatMode,
    name: 'Voice Chat',
        description: 'Gentle voice conversations with caring medical guidance',
    features: ['Gentle Text', 'Caring Voice', 'Conversation History', 'Personal Settings'],
    component: VoiceChatInterface,
    performance: 'High',
    complexity: 'Standard',
    category: 'Communication'
  },
  {
    id: 'realtime-voice' as ChatMode,
    name: 'Real-time Voice Stream',
        description: 'Real-time voice conversations with immediate caring responses',
    features: ['Real-time Care', 'Continuous Listening', 'Instant Guidance', 'Voice-focused UI'],
    component: RealtimeVoiceStream,
    performance: 'Ultra High',
    complexity: 'Advanced',
    category: 'Communication'
  },
  {
    id: 'medical-diagnosis' as ChatMode,
    name: 'Medical Diagnosis',
        description: 'Gentle medical assessment with caring symptom analysis',
    features: ['Gentle Symptom Analysis', 'Caring Assessment', 'Vital Monitoring', 'Treatment Guidance'],
    component: MedicalDiagnosisInterface,
    performance: 'High',
    complexity: 'Expert',
    category: 'Medical'
  },
  {
    id: 'medical-history' as ChatMode,
    name: 'Medical History',
        description: 'Caring management of your complete medical history',
    features: ['Caring Records', 'Medication Tracking', 'Allergy Management', 'Appointment Care'],
    component: MedicalHistoryTracker,
    performance: 'High',
    complexity: 'Standard',
    category: 'Medical'
  }
];

export default function ChatModeSelector({ onStateChange }: ChatModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<ChatMode>('voice-chat');

  const currentMode = chatModes.find(m => m.id === selectedMode);
  const CurrentComponent = currentMode?.component || VoiceChatInterface;

  // Group modes by category
  const communicationModes = chatModes.filter(m => m.category === 'Communication');
  const medicalModes = chatModes.filter(m => m.category === 'Medical');

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* Mode Selector */}
      <Card className="glass">
        <CardHeader>
              <CardTitle className="text-lg">How would you like to connect?</CardTitle>
              <CardDescription>
                Choose your preferred way to interact with Dr. Aura
              </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Communication Modes */}
            <div>
                  <h4 className="text-sm font-medium mb-2 text-blue-600">Gentle Communication</h4>
              <div className="flex flex-wrap gap-2">
                {communicationModes.map((mode) => (
                  <Button
                    key={mode.id}
                    variant={selectedMode === mode.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedMode(mode.id)}
                    className="smooth"
                  >
                    {mode.name}
                    <Badge 
                      variant="secondary" 
                      className="ml-2 text-xs"
                    >
                      {mode.performance}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>

            {/* Medical Modes */}
            <div>
                  <h4 className="text-sm font-medium mb-2 text-red-600">Caring Medical</h4>
              <div className="flex flex-wrap gap-2">
                {medicalModes.map((mode) => (
                  <Button
                    key={mode.id}
                    variant={selectedMode === mode.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedMode(mode.id)}
                    className="smooth"
                  >
                    {mode.name}
                    <Badge 
                      variant="secondary" 
                      className="ml-2 text-xs"
                    >
                      {mode.performance}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mode Info */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedMode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="glass">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{currentMode?.name}</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline">{currentMode?.performance} Performance</Badge>
                  <Badge variant="outline">{currentMode?.complexity} Level</Badge>
                </div>
              </div>
              <CardDescription>{currentMode?.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {currentMode?.features.map((feature, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Chat Interface */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedMode}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            <Suspense fallback={
              <div className="w-full h-full bg-gradient-to-br from-blue-100 to-cyan-100 rounded-3xl flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-sm text-muted-foreground">Preparing {currentMode?.name} with care...</p>
                </div>
              </div>
            }>
              <CurrentComponent onStateChange={onStateChange} />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
