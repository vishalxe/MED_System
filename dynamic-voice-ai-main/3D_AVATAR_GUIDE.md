# 3D Avatar Implementation Guide

This project now includes multiple 3D avatar implementations using different frameworks. Each framework offers unique advantages for creating interactive 3D avatars for your AI assistant.

## 🎯 Available Frameworks

### 1. React Three Fiber (Default)

**File**: `src/components/Assistant3D.tsx`

**Features**:

- ✅ Custom GLB model loading
- ✅ Advanced particle systems
- ✅ State-based animations
- ✅ Professional lighting setup
- ✅ Shadow mapping
- ✅ Environment mapping
- ✅ Float animations
- ✅ State indicators

**Best For**: Advanced 3D experiences with custom animations and effects

**Performance**: High
**Complexity**: Advanced

### 2. Model Viewer (Google's Web Component)

**File**: `src/components/Assistant3DModelViewer.tsx`

**Features**:

- ✅ Easy GLB/GLTF model display
- ✅ Built-in AR support
- ✅ Web standards compliance
- ✅ Cross-platform compatibility
- ✅ Automatic optimization
- ✅ State-based color indicators

**Best For**: Simple, reliable 3D model display with minimal setup

**Performance**: Medium
**Complexity**: Simple

### 3. Babylon.js

**File**: `src/components/Assistant3DBabylon.tsx`

**Features**:

- ✅ Professional 3D engine
- ✅ Advanced physics simulation
- ✅ PBR material support
- ✅ VR/AR capabilities
- ✅ Custom animation system
- ✅ Particle systems
- ✅ Professional lighting

**Best For**: Professional 3D applications requiring advanced features

**Performance**: Very High
**Complexity**: Expert

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

The project includes all necessary dependencies:

- `@react-three/fiber` - React Three Fiber
- `@react-three/drei` - Three.js helpers
- `@babylonjs/core` - Babylon.js core
- `@babylonjs/loaders` - Babylon.js loaders

### 2. Add Your 3D Model

Place your GLB/GLTF model in the `source/` directory:

```
source/
  └── your-model.glb
```

### 3. Update Model Path

In each component, update the model path:

```typescript
// React Three Fiber
loader.load('/source/your-model.glb', ...)

// Model Viewer
<model-viewer src="/source/your-model.glb" ... />

// Babylon.js
loader.importMeshAsync('', '/source/your-model.glb', '', scene)
```

## 🎨 Customization

### State-Based Animations

Each framework responds to the assistant state:

```typescript
type AssistantState = "idle" | "listening" | "thinking" | "speaking";
```

**State Colors**:

- `idle`: Medical Blue (#0ea5e9)
- `listening`: Teal (#14b8a6)
- `thinking`: Cyan (#06b6d4)
- `speaking`: Green (#22c55e)

### Custom Animations

#### React Three Fiber

```typescript
useFrame(({ clock }) => {
  const time = clock.getElapsedTime();

  switch (state) {
    case "idle":
      avatarRef.current.rotation.y = Math.sin(time * 0.5) * 0.1;
      break;
    // ... other states
  }
});
```

#### Babylon.js

```typescript
const animation = new Animation(
  "rotationAnimation",
  "rotation.y",
  30,
  Animation.ANIMATIONTYPE_FLOAT,
  Animation.ANIMATIONLOOPMODE_CYCLE
);
```

## 🔧 Framework Comparison

| Feature           | React Three Fiber | Model Viewer | Babylon.js |
| ----------------- | ----------------- | ------------ | ---------- |
| Setup Complexity  | Medium            | Low          | High       |
| Custom Animations | ✅                | ❌           | ✅         |
| Particle Systems  | ✅                | ❌           | ✅         |
| AR Support        | ❌                | ✅           | ✅         |
| VR Support        | ❌                | ❌           | ✅         |
| Physics           | ❌                | ❌           | ✅         |
| Performance       | High              | Medium       | Very High  |
| Bundle Size       | Medium            | Small        | Large      |

## 🎯 Usage Examples

### Basic Usage

```tsx
import Assistant3DSelector from "@/components/Assistant3DSelector";

function MyComponent() {
  const [state, setState] = useState("idle");

  return <Assistant3DSelector state={state} />;
}
```

### Direct Framework Usage

```tsx
import Assistant3D from '@/components/Assistant3D';
import Assistant3DModelViewer from '@/components/Assistant3DModelViewer';
import Assistant3DBabylon from '@/components/Assistant3DBabylon';

// Use specific framework
<Assistant3D state={state} />
<Assistant3DModelViewer state={state} />
<Assistant3DBabylon state={state} />
```

## 🚀 Performance Tips

### React Three Fiber

- Use `useMemo` for expensive calculations
- Implement `useFrame` efficiently
- Consider LOD (Level of Detail) for complex models

### Model Viewer

- Optimize your GLB files
- Use appropriate texture sizes
- Enable compression

### Babylon.js

- Use instanced meshes for repeated objects
- Implement frustum culling
- Optimize shader materials

## 🐛 Troubleshooting

### Model Not Loading

1. Check file path is correct
2. Ensure GLB/GLTF file is valid
3. Check browser console for errors

### Performance Issues

1. Reduce model complexity
2. Lower texture resolutions
3. Implement LOD systems

### Animation Issues

1. Check animation names match
2. Verify animation timing
3. Test on different devices

## 📱 Mobile Considerations

- **React Three Fiber**: Good mobile support with WebGL
- **Model Viewer**: Excellent mobile optimization
- **Babylon.js**: Advanced mobile features but larger bundle

## 🔮 Future Enhancements

- [ ] Facial animation support
- [ ] Voice-sync animations
- [ ] Gesture recognition
- [ ] Multi-avatar support
- [ ] Cloud rendering integration

## 📚 Resources

- [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber)
- [Model Viewer Docs](https://modelviewer.dev/)
- [Babylon.js Docs](https://doc.babylonjs.com/)
- [Three.js Docs](https://threejs.org/docs/)

## 🤝 Contributing

Feel free to enhance any of the 3D avatar implementations:

1. Fork the repository
2. Create your feature branch
3. Implement improvements
4. Submit a pull request

---

**Note**: The current implementation uses a placeholder model (`恶毒.glb`). Replace it with your own 3D character model for the best experience.
