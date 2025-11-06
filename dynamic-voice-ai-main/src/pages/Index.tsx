import { useState, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { getTranslation } from '@/locales/translations';

// Lazy load heavy components for faster initial load
const Assistant3DSelector = lazy(() => import('@/components/Assistant3DSelector'));
const ChatModeSelector = lazy(() => import('@/components/ChatModeSelector'));

const Index = () => {
  const [assistantState, setAssistantState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const { currentLanguage } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row gap-8 p-4 lg:p-8">
      {/* 3D Assistant Section */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex flex-col items-center justify-center"
      >
        <div className="w-full max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-8"
          >
            <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
              {getTranslation(currentLanguage, 'appTitle')}
            </h1>
                    <p className="text-lg text-muted-foreground">
                      Your compassionate medical companion who listens with care
                    </p>
            <div className="mt-4">
              <motion.span
                animate={{
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="inline-block px-4 py-2 rounded-full glass text-sm font-medium"
              >
                    {assistantState === 'idle' && '🩺 Ready to listen with care and provide gentle guidance'}
                    {assistantState === 'listening' && '👂 Listening with understanding and empathy...'}
                    {assistantState === 'thinking' && '💭 Taking a moment to consider the best way to care for you...'}
                    {assistantState === 'speaking' && '💬 Sharing gentle, caring medical guidance...'}
              </motion.span>
            </div>
          </motion.div>
          
          <div className="aspect-square w-full">
            <Suspense fallback={
              <div className="w-full h-full bg-gradient-to-br from-blue-100 to-cyan-100 rounded-3xl flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-sm text-muted-foreground">Preparing Dr. Aura with care...</p>
                </div>
              </div>
            }>
              <Assistant3DSelector state={assistantState} />
            </Suspense>
          </div>
        </div>
      </motion.div>

      {/* Chat Interface Section */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="flex-1 flex items-center justify-center"
      >
        <div className="w-full max-w-2xl h-[600px]">
          <Suspense fallback={
            <div className="w-full h-full bg-gradient-to-br from-green-100 to-teal-100 rounded-3xl flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-sm text-muted-foreground">Preparing voice chat with care...</p>
              </div>
            </div>
          }>
            <ChatModeSelector onStateChange={setAssistantState} />
          </Suspense>
        </div>
      </motion.div>
    </div>
  );
};

export default Index;