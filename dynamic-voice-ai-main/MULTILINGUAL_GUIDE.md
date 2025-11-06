# 🌍 Multilingual Support Guide

## Overview

Dr. Aura now supports **13 languages** with full voice-to-voice capabilities, including:

- **English** 🇺🇸
- **Spanish** 🇪🇸
- **French** 🇫🇷
- **German** 🇩🇪
- **Italian** 🇮🇹
- **Portuguese** 🇵🇹
- **Russian** 🇷🇺
- **Japanese** 🇯🇵
- **Korean** 🇰🇷
- **Chinese** 🇨🇳
- **Arabic** 🇸🇦
- **Hindi** 🇮🇳
- **Tamil** 🇮🇳

## Features

### 🎯 Language Selection

- **Interactive Language Selector**: Choose from 13 supported languages
- **Persistent Settings**: Language preference saved in localStorage
- **Real-time Switching**: Change language without page reload
- **Native Language Names**: Display languages in their native scripts

### 🎤 Voice Recognition

- **Language-Specific Recognition**: Speech recognition uses the correct language
- **Voice Code Mapping**: Each language mapped to appropriate voice codes
- **Continuous Recognition**: Real-time voice stream supports all languages
- **Accent Adaptation**: Recognition adapts to language-specific accents

### 🔊 Text-to-Speech

- **Native Voice Selection**: Automatically selects appropriate voice for each language
- **Voice Quality**: Prioritizes high-quality voices (Google, Microsoft, etc.)
- **Language Matching**: Ensures TTS voice matches selected language
- **Fallback Support**: Graceful fallback to available voices

### 🤖 AI Responses

- **Language-Specific Prompts**: AI responds in the selected language
- **Cultural Adaptation**: Responses adapted to cultural context
- **Medical Terminology**: Uses appropriate medical terms for each language
- **Tone Consistency**: Maintains warm, professional tone across all languages

## Technical Implementation

### Language Hook (`useLanguage.ts`)

```typescript
export const useLanguage = () => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("en");
  const [isLoading, setIsLoading] = useState(false);

  const changeLanguage = (language: Language) => {
    // Changes language and saves to localStorage
  };

  const getCurrentLanguageConfig = () => {
    // Returns current language configuration
  };
};
```

### Translation System (`translations.ts`)

- **Comprehensive Translations**: All UI text translated to 13 languages
- **Fallback Support**: Falls back to English if translation missing
- **Type Safety**: TypeScript interfaces ensure translation consistency
- **Easy Extension**: Simple to add new languages or text

### Voice Integration

- **Speech Recognition**: Uses `getCurrentLanguageConfig().voiceCode`
- **Text-to-Speech**: Automatically selects appropriate voice
- **Language Detection**: Real-time language switching support

## Usage

### For Users

1. **Select Language**: Use the language selector at the top of the page
2. **Voice Interaction**: Speak naturally in your selected language
3. **AI Responses**: Dr. Aura will respond in your chosen language
4. **Persistent Settings**: Your language choice is remembered

### For Developers

1. **Add New Language**:

   - Add language config to `supportedLanguages` array
   - Add translations to `translations` object
   - Update voice code mapping

2. **Use Translations**:

   ```typescript
   import { getTranslation } from "@/locales/translations";
   import { useLanguage } from "@/hooks/useLanguage";

   const { currentLanguage } = useLanguage();
   const text = getTranslation(currentLanguage, "appTitle");
   ```

3. **Voice Integration**:
   ```typescript
   const { getCurrentLanguageConfig } = useLanguage();
   recognitionRef.current.lang = getCurrentLanguageConfig().voiceCode;
   ```

## Language-Specific Features

### 🎯 Voice Recognition Languages

- **English**: en-US
- **Spanish**: es-ES
- **French**: fr-FR
- **German**: de-DE
- **Italian**: it-IT
- **Portuguese**: pt-PT
- **Russian**: ru-RU
- **Japanese**: ja-JP
- **Korean**: ko-KR
- **Chinese**: zh-CN
- **Arabic**: ar-SA
- **Hindi**: hi-IN
- **Tamil**: ta-IN

### 🗣️ Text-to-Speech Voices

- **Automatic Selection**: Chooses best available voice for each language
- **Quality Priority**: Prefers Google, Microsoft, and high-quality voices
- **Language Matching**: Ensures voice language matches selected language
- **Fallback Support**: Uses default voice if language-specific voice unavailable

### 🤖 AI Response Languages

- **Native Responses**: AI responds in the selected language
- **Cultural Context**: Responses adapted to cultural norms
- **Medical Terms**: Uses appropriate medical terminology
- **Professional Tone**: Maintains warm, professional demeanor

## Performance Optimizations

### 🚀 Loading Performance

- **Lazy Loading**: Language components loaded on demand
- **Caching**: Language settings cached in localStorage
- **Minimal Bundle**: Only active language translations loaded
- **Fast Switching**: Instant language switching without reload

### 🎤 Voice Performance

- **Optimized Recognition**: Language-specific recognition settings
- **Voice Caching**: Voice selection cached for performance
- **Stream Processing**: Real-time voice processing optimized
- **Error Handling**: Graceful fallback for voice issues

## Browser Compatibility

### ✅ Supported Browsers

- **Chrome**: Full support for all languages
- **Firefox**: Full support for all languages
- **Safari**: Full support for all languages
- **Edge**: Full support for all languages

### 🎤 Voice Features

- **Speech Recognition**: Supported in all modern browsers
- **Text-to-Speech**: Supported in all modern browsers
- **Voice Quality**: Varies by browser and OS
- **Language Support**: Depends on browser language packs

## Troubleshooting

### Common Issues

1. **Voice Not Working**: Check browser permissions and language support
2. **Recognition Issues**: Ensure microphone access and language selection
3. **TTS Problems**: Check browser voice availability
4. **Translation Missing**: Falls back to English automatically

### Solutions

1. **Enable Microphone**: Grant microphone permissions
2. **Check Language**: Verify language selection
3. **Update Browser**: Use latest browser version
4. **Clear Cache**: Clear browser cache if issues persist

## Future Enhancements

### 🔮 Planned Features

- **More Languages**: Support for additional languages
- **Accent Recognition**: Better accent detection and adaptation
- **Voice Customization**: User-selectable voice options
- **Language Learning**: AI learns user's language preferences
- **Offline Support**: Offline language processing
- **Voice Cloning**: Custom voice generation

### 🌟 Advanced Features

- **Multi-language Conversations**: Switch languages mid-conversation
- **Language Detection**: Automatic language detection
- **Translation Services**: Real-time translation between languages
- **Cultural Adaptation**: Responses adapted to cultural context
- **Regional Variants**: Support for regional language variants

## Support

### 📞 Getting Help

- **Documentation**: Check this guide for common issues
- **Browser Support**: Ensure browser supports required features
- **Language Issues**: Verify language selection and voice availability
- **Performance**: Check network connection and browser performance

### 🔧 Technical Support

- **Voice Issues**: Check microphone permissions and browser support
- **Language Problems**: Verify language configuration and translations
- **Performance**: Monitor network and browser performance
- **Compatibility**: Ensure browser and OS compatibility

---

**Dr. Aura Multilingual Support** - Breaking language barriers in healthcare communication! 🌍🩺
