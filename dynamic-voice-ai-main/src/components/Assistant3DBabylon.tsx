import { useEffect, useRef } from 'react';
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Vector3, MeshBuilder, StandardMaterial, Color3, Animation, AnimationGroup } from '@babylonjs/core';
import { GLTFLoader } from '@babylonjs/loaders/glTF';

interface Assistant3DBabylonProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

export default function Assistant3DBabylon({ state }: Assistant3DBabylonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const avatarRef = useRef<any>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Create Babylon.js engine and scene
    const engine = new Engine(canvasRef.current, true);
    const scene = new Scene(engine);
    sceneRef.current = scene;

    // Create camera
    const camera = new ArcRotateCamera(
      'camera',
      -Math.PI / 2,
      Math.PI / 2.5,
      5,
      Vector3.Zero(),
      scene
    );
    camera.attachControls(canvasRef.current, true);

    // Create lighting
    const light = new HemisphericLight('light', new Vector3(0, 1, 0), scene);
    light.intensity = 0.7;

    // Add additional lights for better illumination
    const directionalLight = new HemisphericLight('directionalLight', new Vector3(-1, -1, -1), scene);
    directionalLight.intensity = 0.5;

    // Load the GLB model
    const loader = new GLTFLoader();
    loader.importMeshAsync('', '/source/恶毒.glb', '', scene).then((result) => {
      const { meshes, animationGroups } = result;
      
      if (meshes.length > 0) {
        avatarRef.current = meshes[0];
        
        // Scale and position the model
        avatarRef.current.scaling = new Vector3(0.8, 0.8, 0.8);
        avatarRef.current.position.y = -1;

        // Enable shadows
        meshes.forEach(mesh => {
          mesh.receiveShadows = true;
          mesh.getChildMeshes().forEach(child => {
            child.receiveShadows = true;
          });
        });

        // Set up animations if available
        if (animationGroups && animationGroups.length > 0) {
          animationGroups.forEach(animGroup => {
            animGroup.play(true);
          });
        }
      }
    }).catch((error) => {
      console.error('Error loading model:', error);
      
      // Fallback: create a simple sphere
      const sphere = MeshBuilder.CreateSphere('fallbackSphere', { diameter: 2 }, scene);
      const material = new StandardMaterial('sphereMaterial', scene);
      material.diffuseColor = new Color3(0.1, 0.6, 0.9);
      material.specularColor = new Color3(0.5, 0.6, 0.87);
      sphere.material = material;
      avatarRef.current = sphere;
    });

    // Create particle system for ambient effects
    const particleSystem = new BABYLON.ParticleSystem('particles', 2000, scene);
    particleSystem.particleTexture = new BABYLON.Texture('/textures/tex_char_90111_00_face_diff_2.png', scene);
    particleSystem.emitter = new Vector3(0, 0, 0);
    particleSystem.minEmitBox = new Vector3(-5, -5, -5);
    particleSystem.maxEmitBox = new Vector3(5, 5, 5);
    particleSystem.color1 = new Color3(0.1, 0.6, 0.9);
    particleSystem.color2 = new Color3(0.1, 0.7, 0.6);
    particleSystem.colorDead = new Color3(0, 0, 0, 0);
    particleSystem.minSize = 0.1;
    particleSystem.maxSize = 0.5;
    particleSystem.minLifeTime = 0.3;
    particleSystem.maxLifeTime = 1.5;
    particleSystem.emitRate = 1500;
    particleSystem.gravity = new Vector3(0, -9.81, 0);
    particleSystem.direction1 = new Vector3(-7, 8, 3);
    particleSystem.direction2 = new Vector3(7, 8, -3);
    particleSystem.minAngularSpeed = 0;
    particleSystem.maxAngularSpeed = Math.PI;
    particleSystem.minEmitPower = 1;
    particleSystem.maxEmitPower = 3;
    particleSystem.updateSpeed = 0.025;
    particleSystem.start();

    // Render loop
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Handle resize
    const handleResize = () => {
      engine.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.dispose();
    };
  }, []);

  useEffect(() => {
    if (!avatarRef.current || !sceneRef.current) return;

    const avatar = avatarRef.current;
    const scene = sceneRef.current;

    // Create state-based animations
    const createStateAnimation = (property: string, values: number[], duration: number) => {
      const animation = new Animation(
        `${property}Animation`,
        property,
        30,
        Animation.ANIMATIONTYPE_FLOAT,
        Animation.ANIMATIONLOOPMODE_CYCLE
      );

      const keys = [];
      for (let i = 0; i < values.length; i++) {
        keys.push({
          frame: (i / (values.length - 1)) * duration * 30,
          value: values[i]
        });
      }
      animation.setKeys(keys);
      return animation;
    };

    // Stop existing animations
    scene.stopAllAnimations();

    // Apply state-based animations
    switch (state) {
      case 'idle':
        const idleRotation = createStateAnimation('rotation.y', [0, Math.PI * 2], 4);
        const idleFloat = createStateAnimation('position.y', [-1, -0.8, -1], 2);
        avatar.animations = [idleRotation, idleFloat];
        scene.beginAnimation(avatar, 0, 120, true);
        break;

      case 'listening':
        const listeningRotation = createStateAnimation('rotation.y', [0, Math.PI * 4], 2);
        const listeningFloat = createStateAnimation('position.y', [-1, -0.6, -1], 1);
        avatar.animations = [listeningRotation, listeningFloat];
        scene.beginAnimation(avatar, 0, 60, true);
        break;

      case 'thinking':
        const thinkingRotation = createStateAnimation('rotation.y', [0, Math.PI * 6], 1.5);
        const thinkingFloat = createStateAnimation('position.y', [-1, -0.7, -1], 0.8);
        const thinkingScale = createStateAnimation('scaling.x', [0.8, 0.9, 0.8], 1);
        avatar.animations = [thinkingRotation, thinkingFloat, thinkingScale];
        scene.beginAnimation(avatar, 0, 45, true);
        break;

      case 'speaking':
        const speakingRotation = createStateAnimation('rotation.y', [0, Math.PI * 8], 1);
        const speakingFloat = createStateAnimation('position.y', [-1, -0.5, -1], 0.5);
        const speakingScale = createStateAnimation('scaling.x', [0.8, 1.1, 0.8], 0.3);
        avatar.animations = [speakingRotation, speakingFloat, speakingScale];
        scene.beginAnimation(avatar, 0, 30, true);
        break;
    }
  }, [state]);

  return (
    <div className="w-full h-full relative">
      <canvas 
        ref={canvasRef} 
        className="w-full h-full rounded-3xl"
        style={{ background: 'transparent' }}
      />
      
      {/* State indicator */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div 
          className="w-4 h-4 rounded-full animate-pulse"
          style={{ 
            backgroundColor: state === 'idle' ? '#0ea5e9' : 
                           state === 'listening' ? '#14b8a6' : 
                           state === 'thinking' ? '#06b6d4' : '#22c55e'
          }}
        />
      </div>
    </div>
  );
}
