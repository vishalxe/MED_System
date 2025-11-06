import { useEffect, useRef } from 'react';

interface Assistant3DModelViewerProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

export default function Assistant3DModelViewer({ state }: Assistant3DModelViewerProps) {
  const modelViewerRef = useRef<any>(null);

  useEffect(() => {
    // Load model-viewer script if not already loaded
    if (!document.querySelector('script[src*="model-viewer"]')) {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (modelViewerRef.current) {
      const modelViewer = modelViewerRef.current;
      
      // Apply state-based animations
      switch (state) {
        case 'idle':
          modelViewer.animationName = 'idle';
          modelViewer.autoRotate = true;
          modelViewer.autoRotateDelay = 0;
          break;
        case 'listening':
          modelViewer.animationName = 'listening';
          modelViewer.autoRotate = true;
          modelViewer.autoRotateDelay = 0;
          break;
        case 'thinking':
          modelViewer.animationName = 'thinking';
          modelViewer.autoRotate = true;
          modelViewer.autoRotateDelay = 0;
          break;
        case 'speaking':
          modelViewer.animationName = 'speaking';
          modelViewer.autoRotate = true;
          modelViewer.autoRotateDelay = 0;
          break;
      }
    }
  }, [state]);

  const getStateColor = () => {
    switch (state) {
      case 'idle': return '#0ea5e9';
      case 'listening': return '#14b8a6';
      case 'thinking': return '#06b6d4';
      case 'speaking': return '#22c55e';
      default: return '#0ea5e9';
    }
  };

  return (
    <div className="w-full h-full relative">
      {/* State indicator overlay */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div 
          className="w-4 h-4 rounded-full animate-pulse"
          style={{ backgroundColor: getStateColor() }}
        />
      </div>
      
      {/* Model Viewer */}
      <model-viewer
        ref={modelViewerRef}
        src="/source/恶毒.glb"
        alt="Dr. Aura AI Assistant"
        auto-rotate
        camera-controls
        shadow-intensity="1"
        environment-image="https://unpkg.com/@google/model-viewer/dist/environments/studio_small_09_1k.hdr"
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: 'transparent',
        }}
        exposure="1"
        tone-mapping="neutral"
        skybox-image="https://unpkg.com/@google/model-viewer/dist/environments/studio_small_09_1k.hdr"
      />
      
      {/* Loading indicator */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-sm text-muted-foreground">Loading Dr. Aura...</p>
        </div>
      </div>
    </div>
  );
}
