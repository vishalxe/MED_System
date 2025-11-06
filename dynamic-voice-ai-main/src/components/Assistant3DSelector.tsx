import { useState, lazy, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import SimpleAvatar from './SimpleAvatar';

// Lazy load heavy 3D components
const Assistant3D = lazy(() => import('./Assistant3D'));
const Assistant3DModelViewer = lazy(() => import('./Assistant3DModelViewer'));
const Assistant3DBabylon = lazy(() => import('./Assistant3DBabylon'));

interface Assistant3DSelectorProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

type FrameworkType = 'react-three-fiber' | 'model-viewer' | 'babylon';

const frameworks = [
  {
    id: 'react-three-fiber' as FrameworkType,
    name: 'Dr. Aura AI Assistant',
        description: 'Your caring medical companion with gentle, colorful animations',
    features: ['Gentle Core', 'Caring Particles', 'State Awareness', 'Warm Lighting'],
    component: Assistant3D,
    performance: 'High',
    complexity: 'Advanced'
  }
];

export default function Assistant3DSelector({ state }: Assistant3DSelectorProps) {
  const currentFramework = frameworks[0];
  const CurrentComponent = currentFramework.component;

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* AI Assistant Info */}
      <Card className="glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{currentFramework.name}</CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline">{currentFramework.performance} Performance</Badge>
              <Badge variant="outline">{currentFramework.complexity} Level</Badge>
            </div>
          </div>
          <CardDescription>{currentFramework.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {currentFramework.features.map((feature, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {feature}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3D Avatar Display */}
      <div className="flex-1 aspect-square rounded-3xl overflow-hidden glass glow">
        <Suspense fallback={<SimpleAvatar state={state} />}>
          <CurrentComponent state={state} />
        </Suspense>
      </div>
    </div>
  );
}
