import { motion } from 'framer-motion';

interface SimpleAvatarProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

export default function SimpleAvatar({ state }: SimpleAvatarProps) {
  const getStateColor = () => {
    switch (state) {
      case 'idle': return 'from-blue-400 to-blue-600';
      case 'listening': return 'from-teal-400 to-teal-600';
      case 'thinking': return 'from-cyan-400 to-cyan-600';
      case 'speaking': return 'from-green-400 to-green-600';
      default: return 'from-blue-400 to-blue-600';
    }
  };

  const getStateEmoji = () => {
    switch (state) {
      case 'idle': return '🩺';
      case 'listening': return '👂';
      case 'thinking': return '💭';
      case 'speaking': return '💬';
      default: return '🩺';
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <motion.div
        animate={{
          scale: state === 'speaking' ? [1, 1.1, 1] : 1,
          rotate: state === 'thinking' ? [0, 360] : 0,
        }}
        transition={{
          duration: state === 'speaking' ? 0.5 : 2,
          repeat: state === 'speaking' ? Infinity : (state === 'thinking' ? Infinity : 0),
          ease: "easeInOut"
        }}
        className={`w-32 h-32 rounded-full bg-gradient-to-br ${getStateColor()} flex items-center justify-center shadow-2xl`}
      >
        <motion.div
          animate={{
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-6xl"
        >
          {getStateEmoji()}
        </motion.div>
      </motion.div>
      
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 2 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut"
            }}
            className="absolute w-2 h-2 bg-blue-400 rounded-full"
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 2) * 40}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
