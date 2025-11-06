# Voice-to-Voice AI Assistant Setup Guide

Your Dr. Aura medical assistant now features **real-time voice-to-voice communication** with your OpenAI API key for fast, friendly medical responses.

## 🎯 **What's New**

### **Enhanced Features**

- ✅ **Real-time voice-to-voice** conversation
- ✅ **OpenAI GPT-4o-mini** integration for faster responses
- ✅ **Voice mode optimization** with shorter, conversational responses
- ✅ **Text-to-speech** with natural voice synthesis
- ✅ **Continuous speech recognition** for seamless interaction
- ✅ **Real-time streaming** responses
- ✅ **Multiple chat modes** to choose from

## 🚀 **Quick Start**

### **1. Install Dependencies**

```bash
npm install
```

### **2. Start the Development Server**

```bash
npm run dev
```

### **3. Open Your Browser**

Navigate to `http://localhost:8080` and you'll see:

- **3D Avatar Selector** (left side)
- **Chat Mode Selector** (right side)

## 🎙️ **Chat Modes Available**

### **1. Voice Chat Mode**

**Features:**

- Traditional voice-to-voice with text display
- Message history and timestamps
- Voice controls and settings
- Toggle between voice and text modes

**Best For:** Users who want both voice and text interaction

### **2. Real-time Voice Stream Mode**

**Features:**

- Ultra-fast voice-to-voice communication
- Continuous listening
- Instant streaming responses
- Voice-only interface

**Best For:** Users who want pure voice conversation with minimal latency

## 🎨 **3D Avatar Options**

### **1. React Three Fiber (Enhanced)**

- Your actual GLB character model
- State-based animations
- Advanced particle systems
- Professional lighting

### **2. Model Viewer**

- Google's web component
- Easy setup and optimization
- Built-in AR support

### **3. Babylon.js**

- Professional 3D engine
- Advanced physics and animations
- VR/AR capabilities

## 🔧 **Technical Implementation**

### **OpenAI Integration**

```typescript
// Enhanced system prompt for voice mode
const systemPrompt = voiceMode
  ? `You are Dr. Aura, a warm and friendly AI medical assistant designed for voice conversations...`
  : `You are Dr. Aura, a compassionate and knowledgeable AI medical assistant...`;

// Fast model for real-time responses
model: "gpt-4o-mini";
max_tokens: voiceMode ? 150 : 500;
temperature: 0.7;
```

### **Voice Recognition**

```typescript
// Continuous speech recognition
recognitionRef.current.continuous = true;
recognitionRef.current.interimResults = true;
recognitionRef.current.lang = "en-US";
```

### **Text-to-Speech**

```typescript
// Natural voice synthesis
const utterance = new SpeechSynthesisUtterance(text);
utterance.rate = 1.2; // Slightly faster for real-time
utterance.pitch = 1.0;
utterance.volume = 0.8;
```

## 🎯 **Usage Instructions**

### **Voice Chat Mode**

1. **Enable Voice Mode**: Toggle the "Enable Voice-to-Voice Mode" switch
2. **Start Speaking**: Click the microphone button or use voice commands
3. **Listen**: Dr. Aura will respond with both text and voice
4. **Control**: Use voice controls to stop/start speaking

### **Real-time Voice Stream Mode**

1. **Tap to Start**: Click the large microphone button
2. **Speak Naturally**: Dr. Aura listens continuously
3. **Instant Response**: Get immediate voice responses
4. **Stop Anytime**: Click stop or speak again

## 🎨 **State-Based Animations**

Your 3D avatar responds to conversation states:

- **🩺 Idle**: Gentle floating and slow rotation
- **🎤 Listening**: Active rotation and dynamic movement
- **💭 Thinking**: Complex multi-axis rotation with scaling
- **🔊 Speaking**: Fast rotation with pulsing scale effects

## 🔧 **Customization Options**

### **Voice Settings**

- **Speech Rate**: Adjust speaking speed (default: 1.2x)
- **Speech Pitch**: Modify voice pitch (default: 1.0)
- **Voice Selection**: Automatic selection of best available voice

### **Response Optimization**

- **Voice Mode**: Shorter, conversational responses (150 tokens)
- **Text Mode**: Detailed responses (500 tokens)
- **Temperature**: 0.7 for friendly, natural responses

## 🚀 **Performance Features**

### **Real-time Streaming**

- **Chunked Responses**: Text streams in real-time
- **Early Speech**: Starts speaking after 20 characters
- **Abort Control**: Can cancel ongoing requests
- **Error Handling**: Graceful fallbacks for network issues

### **Optimization**

- **Fast Model**: GPT-4o-mini for speed
- **Reduced Tokens**: Shorter responses in voice mode
- **Efficient Streaming**: Minimal latency
- **Browser Optimization**: Uses native Web APIs

## 🎯 **Medical Assistant Features**

### **Friendly Medical Responses**

- **Conversational Tone**: Speaks like a caring friend
- **Medical Accuracy**: Provides helpful health information
- **Professional Boundaries**: Always recommends consulting doctors
- **Empathetic Support**: Warm and understanding responses

### **Response Examples**

- **Health Questions**: "That sounds concerning. I'd recommend seeing a doctor to get that checked out. 🩺"
- **Wellness Tips**: "Great question! Regular exercise and a balanced diet are key to staying healthy. 💪"
- **Symptom Discussion**: "I understand your concern. While I can't diagnose, I suggest consulting a healthcare professional for proper evaluation. 🏥"

## 🐛 **Troubleshooting**

### **Voice Recognition Issues**

1. **Check Browser Support**: Ensure Web Speech API is supported
2. **Microphone Permissions**: Allow microphone access
3. **Network Connection**: Ensure stable internet connection
4. **Browser Console**: Check for error messages

### **Speech Synthesis Issues**

1. **Voice Availability**: Check if voices are loaded
2. **Audio Output**: Ensure speakers/headphones are working
3. **Browser Settings**: Check audio permissions

### **API Issues**

1. **OpenAI Key**: Verify API key is valid and has credits
2. **Rate Limits**: Check if you've exceeded API limits
3. **Network**: Ensure stable connection to OpenAI

## 📱 **Browser Compatibility**

### **Supported Browsers**

- ✅ **Chrome**: Full support for all features
- ✅ **Edge**: Full support for all features
- ✅ **Safari**: Good support (some voice limitations)
- ✅ **Firefox**: Good support (some voice limitations)

### **Mobile Support**

- ✅ **iOS Safari**: Good voice support
- ✅ **Android Chrome**: Excellent voice support
- ✅ **Mobile Optimization**: Responsive design

## 🔮 **Future Enhancements**

- [ ] **Voice Cloning**: Custom Dr. Aura voice
- [ ] **Multi-language**: Support for multiple languages
- [ ] **Voice Commands**: "Hey Dr. Aura" activation
- [ ] **Conversation Memory**: Remember previous conversations
- [ ] **Medical Database**: Integration with medical knowledge base
- [ ] **Emergency Mode**: Quick access to emergency information

## 📚 **API Documentation**

### **OpenAI Integration**

```typescript
// Request format
{
  model: "gpt-4o-mini",
  messages: [...],
  stream: true,
  max_tokens: 150,
  temperature: 0.7
}
```

### **Voice Recognition**

```typescript
// Web Speech API
const recognition = new webkitSpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;
```

### **Speech Synthesis**

```typescript
// Web Speech Synthesis API
const utterance = new SpeechSynthesisUtterance(text);
speechSynthesis.speak(utterance);
```

## 🎉 **Ready to Use!**

Your voice-to-voice AI medical assistant is now ready! Simply:

1. **Start the server**: `npm run dev`
2. **Open your browser**: Navigate to the local URL
3. **Choose your mode**: Select Voice Chat or Real-time Voice Stream
4. **Start talking**: Click the microphone and begin your conversation with Dr. Aura!

**Enjoy your new voice-enabled medical assistant! 🩺🎙️**
