import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import './MetaballsScene.css';

// Вершинный шейдер (оставляем как было)
const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Фрагментный шейдер с добавленным свечением
const fragmentShader = `
  precision highp float;
  
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_resolution;
  
  varying vec2 vUv;
  
  vec2 random2(vec2 p) {
    return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);
  }

  // Функция для плавного свечения
  float glow(float d, float radius, float intensity) {
    return intensity * (1.0 - smoothstep(0.0, radius, d));
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    st.x *= u_resolution.x / u_resolution.y;

    // Масштаб метаболов
    st *= 2.0;

    // Плитка в пространстве
    vec2 i_st = floor(st);
    vec2 f_st = fract(st);

    // Минимальное расстояние
    float m_dist = 0.6;
    float nearest_dist = 1.0;
    vec2 nearest_pos = vec2(0.0);

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        // Соседние ячейки в сетке
        vec2 neighbor = vec2(float(i), float(j));

        // Случайная позиция
        vec2 offset = random2(i_st + neighbor) - u_mouse;

        // Анимируем смещение
        offset = 0.5 + 0.5 * sin(u_time + 2.321 * offset);

        // Позиция ячейки
        vec2 pos = neighbor + offset - f_st;

        // Расстояние до ячейки
        float dist = length(pos);
        
        // Сохраняем ближайшее расстояние для свечения
        if (dist < nearest_dist) {
          nearest_dist = dist;
          nearest_pos = pos;
        }

        // Метод для метаболов (оставляем оригинальный)
        m_dist = min(m_dist, m_dist * dist);
      }
    }

    // Отрисовка ячеек (оригинальная логика)
    float result = step(0.090, m_dist);
    
    // Цвета
    vec3 outputColor = vec3(0.02, 0.02, 0.02);
    vec3 blobColor = vec3(0.24, 0.3, 2.0);
    
    // Добавляем свечение вокруг метаболов
    float glow_intensity = 0.0;
    
    if (result < 0.5) {
      // Если это метабол, добавляем свечение
      glow_intensity = glow(nearest_dist, 0.20, 1.0);
      
      // Усиливаем свечение на краях
      float edge_glow = 1.0 - smoothstep(0.08, 0.09, m_dist);
      glow_intensity += edge_glow * 0.8;
      
      // Цвет свечения (немного светлее основного цвета)
      vec3 glowColor = blobColor * 2.5;
      glowColor = mix(glowColor, vec3(1.0, 0.8, 1.0), 0.5);
      
      // Смешиваем цвет метабола со свечением
      outputColor = mix(blobColor, glowColor, glow_intensity * 0.4);
      
      // Добавляем пульсацию свечению
      float pulse = 0.5 + 0.5 * sin(u_time * 3.0);
      outputColor += outputColor * glow_intensity * pulse * 0.3;
    } else {
      // Фон
      outputColor = vec3(0.02, 0.02, 0.02);
      
      // Легкое свечение от соседних метаболов
      float ambient_glow = glow(nearest_dist, 0.25, 0.3);
      if (ambient_glow > 0.01) {
        vec3 ambientColor = blobColor * 1.5;
        outputColor = mix(outputColor, ambientColor, ambient_glow);
      }
    }

    // Легкая постобработка для плавности
    outputColor = pow(outputColor, vec3(1.0/2.2)); // Gamma correction
    
    gl_FragColor = vec4(outputColor, 1.0);
  }
`;

// Компонент метаболов (практически без изменений)
const MetaballsMesh: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const [uniforms] = useState(() => ({
    u_time: { value: 1.0 },
    u_mouse: { value: new THREE.Vector2(0, 0) },
    u_resolution: { value: new THREE.Vector2(size.width, size.height) }
  }));

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      // Немного замедляем анимацию для плавности
      material.uniforms.u_time.value = state.clock.elapsedTime * 0.8;
    }
  });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (meshRef.current) {
        const material = meshRef.current.material as THREE.ShaderMaterial;
        const x = event.clientX;
        const y = event.clientY;
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        material.uniforms.u_mouse.value.x = (x - width / 2.0) / (width / 2.0);
        material.uniforms.u_mouse.value.y = -((y - height / 2.0) / (height / 2.0));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.u_resolution.value.set(size.width, size.height);
    }
  }, [size]);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        blending={THREE.AdditiveBlending}
        transparent={false}
      />
    </mesh>
  );
};

// Основной компонент сцены (без изменений)
const MetaballsScene: React.FC = () => {
  const [isDarkTheme, setIsDarkTheme] = useState(true);

  const handleThemeToggle = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  return (
    <section className="section hero-section">
      <div id="container" className="canvas-container">
        <Canvas
          camera={{
            fov: 60,
            position: [0, 0, 1],
            near: 0.1,
            far: 10
          }}
          onCreated={({ gl }) => {
            gl.setPixelRatio(window.devicePixelRatio);
          }}
          className="webgl-canvas"
        >
          <MetaballsMesh />
        </Canvas>
      </div>
      
      <div id="stats"></div>
      <div id="ui-container"></div>

      <div className="header-area">
        
      </div>

      <div className="hero">
        <h1>
          Where design becomes<br />
          motion and motion<br />
          becomes form
        </h1>
      </div>

      <div className="contact-info">
        <p className="contact-heading">+Get in touch</p>
        <span className="contact-email">hi@filip.fyi</span>
      </div>

      <div className="coordinates">
        <p>Nexus State • Active</p>
        <p>where consciousness flows</p>
      </div>
            <section className="section-top"></section>
<div className="torn-divider">
    {/* <img src="./Paper.svg">
    </img> */}
</div>
<section className="section-bottom"></section>
    </section>
    
  );
};

export default MetaballsScene;


// import React, { useEffect, useRef } from 'react';
// import * as THREE from 'three';
// import './MetaballsScene.css';

// const MetaballsScene: React.FC = () => {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   const sceneRef = useRef<THREE.Scene | null>(null);
//   const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
//   const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
//   const materialRef = useRef<THREE.ShaderMaterial | null>(null);
//   const animationRef = useRef<number>(0);
  
//   // State for story text
//   const [storyText, setStoryText] = React.useState<string>(
//     'our vessel drifts at coordinates (0.00, 0.00)<br>gravitational field extends 0.10 units into quantum foam<br>currently merging with 0 other entities'
//   );

//   // Enhanced device detection
//   const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
//     navigator.userAgent
//   );
//   const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
//   const isLowPowerDevice = isMobile || navigator.hardwareConcurrency <= 4;
//   const devicePixelRatio = Math.min(
//     window.devicePixelRatio || 1,
//     isMobile ? 1.5 : 2
//   );

//   const presets = {
//     moody: {
//       sphereCount: isMobile ? 4 : 6,
//       ambientIntensity: 0.02,
//       diffuseIntensity: 0.6,
//       specularIntensity: 1.8,
//       specularPower: 8,
//       fresnelPower: 1.2,
//       backgroundColor: new THREE.Color(0x050505),
//       sphereColor: new THREE.Color(0x000000),
//       lightColor: new THREE.Color(0xffffff),
//       lightPosition: new THREE.Vector3(1, 1, 1),
//       smoothness: 0.3,
//       contrast: 2.0,
//       fogDensity: 0.12,
//       cursorGlowIntensity: 0.4,
//       cursorGlowRadius: 1.2,
//       cursorGlowColor: new THREE.Color(0xffffff)
//     },
//     cosmic: {
//       sphereCount: isMobile ? 5 : 8,
//       ambientIntensity: 0.03,
//       diffuseIntensity: 0.8,
//       specularIntensity: 1.6,
//       specularPower: 6,
//       fresnelPower: 1.4,
//       backgroundColor: new THREE.Color(0x000011),
//       sphereColor: new THREE.Color(0x000022),
//       lightColor: new THREE.Color(0x88aaff),
//       lightPosition: new THREE.Vector3(0.5, 1, 0.5),
//       smoothness: 0.4,
//       contrast: 2.0,
//       fogDensity: 0.15,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.5,
//       cursorGlowColor: new THREE.Color(0x4477ff)
//     },
//     minimal: {
//       sphereCount: isMobile ? 2 : 3,
//       ambientIntensity: 0.0,
//       diffuseIntensity: 0.25,
//       specularIntensity: 1.3,
//       specularPower: 11,
//       fresnelPower: 1.7,
//       backgroundColor: new THREE.Color(0x0a0a0a),
//       sphereColor: new THREE.Color(0x000000),
//       lightColor: new THREE.Color(0xffffff),
//       lightPosition: new THREE.Vector3(1, 0.5, 0.8),
//       smoothness: 0.25,
//       contrast: 2.0,
//       fogDensity: 0.1,
//       cursorGlowIntensity: 0.3,
//       cursorGlowRadius: 1.0,
//       cursorGlowColor: new THREE.Color(0xffffff)
//     },
//     vibrant: {
//       sphereCount: isMobile ? 6 : 10,
//       ambientIntensity: 0.05,
//       diffuseIntensity: 0.9,
//       specularIntensity: 1.5,
//       specularPower: 5,
//       fresnelPower: 1.3,
//       backgroundColor: new THREE.Color(0x0a0505),
//       sphereColor: new THREE.Color(0x110000),
//       lightColor: new THREE.Color(0xff8866),
//       lightPosition: new THREE.Vector3(0.8, 1.2, 0.6),
//       smoothness: 0.5,
//       contrast: 2.0,
//       fogDensity: 0.08,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.3,
//       cursorGlowColor: new THREE.Color(0xff6644)
//     },
//     neon: {
//       sphereCount: isMobile ? 4 : 7,
//       ambientIntensity: 0.04,
//       diffuseIntensity: 1.0,
//       specularIntensity: 2.0,
//       specularPower: 4,
//       fresnelPower: 1.0,
//       backgroundColor: new THREE.Color(0x000505),
//       sphereColor: new THREE.Color(0x000808),
//       lightColor: new THREE.Color(0x00ffcc),
//       lightPosition: new THREE.Vector3(0.7, 1.3, 0.8),
//       smoothness: 0.7,
//       contrast: 2.0,
//       fogDensity: 0.08,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.4,
//       cursorGlowColor: new THREE.Color(0x00ffaa)
//     },
//     sunset: {
//       sphereCount: isMobile ? 3 : 5,
//       ambientIntensity: 0.04,
//       diffuseIntensity: 0.7,
//       specularIntensity: 1.4,
//       specularPower: 7,
//       fresnelPower: 1.5,
//       backgroundColor: new THREE.Color(0x150505),
//       sphereColor: new THREE.Color(0x100000),
//       lightColor: new THREE.Color(0xff6622),
//       lightPosition: new THREE.Vector3(1.2, 0.4, 0.6),
//       smoothness: 0.35,
//       contrast: 2.0,
//       fogDensity: 0.1,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.4,
//       cursorGlowColor: new THREE.Color(0xff4422)
//     },
//     midnight: {
//       sphereCount: isMobile ? 3 : 4,
//       ambientIntensity: 0.01,
//       diffuseIntensity: 0.4,
//       specularIntensity: 1.6,
//       specularPower: 9,
//       fresnelPower: 1.8,
//       backgroundColor: new THREE.Color(0x000010),
//       sphereColor: new THREE.Color(0x000015),
//       lightColor: new THREE.Color(0x4466ff),
//       lightPosition: new THREE.Vector3(0.9, 0.8, 1.0),
//       smoothness: 0.28,
//       contrast: 2.0,
//       fogDensity: 0.14,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.6,
//       cursorGlowColor: new THREE.Color(0x3355ff)
//     },
//     toxic: {
//       sphereCount: isMobile ? 5 : 9,
//       ambientIntensity: 0.06,
//       diffuseIntensity: 0.85,
//       specularIntensity: 1.7,
//       specularPower: 6,
//       fresnelPower: 1.1,
//       backgroundColor: new THREE.Color(0x001000),
//       sphereColor: new THREE.Color(0x001500),
//       lightColor: new THREE.Color(0x66ff44),
//       lightPosition: new THREE.Vector3(0.6, 1.1, 0.7),
//       smoothness: 0.55,
//       contrast: 2.0,
//       fogDensity: 0.09,
//       cursorGlowIntensity: 0.8,
//       cursorGlowRadius: 1.7,
//       cursorGlowColor: new THREE.Color(0x44ff22)
//     },
//     pastel: {
//       sphereCount: isMobile ? 4 : 6,
//       ambientIntensity: 0.08,
//       diffuseIntensity: 0.5,
//       specularIntensity: 1.2,
//       specularPower: 12,
//       fresnelPower: 2.0,
//       backgroundColor: new THREE.Color(0x101018),
//       sphereColor: new THREE.Color(0x080814),
//       lightColor: new THREE.Color(0xaabbff),
//       lightPosition: new THREE.Vector3(1.0, 0.7, 0.9),
//       smoothness: 0.38,
//       contrast: 1.8,
//       fogDensity: 0.07,
//       cursorGlowIntensity: 0.35,
//       cursorGlowRadius: 1.1,
//       cursorGlowColor: new THREE.Color(0x8899ff)
//     },
//     dithered: {
//       sphereCount: isMobile ? 5 : 8,
//       ambientIntensity: 0.1,
//       diffuseIntensity: 0.8,
//       specularIntensity: 1.5,
//       specularPower: 6,
//       fresnelPower: 1.2,
//       backgroundColor: new THREE.Color(0x0a0520),
//       sphereColor: new THREE.Color(0x000000),
//       lightColor: new THREE.Color(0xff00ff),
//       lightPosition: new THREE.Vector3(0.8, 0.8, 0.8),
//       smoothness: 0.6,
//       contrast: 1.8,
//       fogDensity: 0.05,
//       cursorGlowIntensity: 1.0,
//       cursorGlowRadius: 2.0,
//       cursorGlowColor: new THREE.Color(0x00ffff)
//     },
//     holographic: {
//       sphereCount: isMobile ? 4 : 6,
//       ambientIntensity: 0.12,
//       diffuseIntensity: 1.2,
//       specularIntensity: 2.5,
//       specularPower: 3,
//       fresnelPower: 0.8,
//       backgroundColor: new THREE.Color(0x0a0a15),
//       sphereColor: new THREE.Color(0x050510),
//       lightColor: new THREE.Color(0xccaaff),
//       lightPosition: new THREE.Vector3(0.9, 0.9, 1.2),
//       smoothness: 0.8,
//       contrast: 1.6,
//       fogDensity: 0.06,
//       cursorGlowIntensity: 1.2,
//       cursorGlowRadius: 2.2,
//       cursorGlowColor: new THREE.Color(0xaa77ff)
//     }
//   };

//   const [settings, setSettings] = React.useState({
//     preset: "holographic",
//     ...presets.holographic,
//     fixedTopLeftRadius: 0.8,
//     fixedBottomRightRadius: 0.9,
//     smallTopLeftRadius: 0.3,
//     smallBottomRightRadius: 0.35,
//     cursorRadiusMin: 0.08,
//     cursorRadiusMax: 0.15,
//     animationSpeed: 0.6,
//     movementScale: 1.2,
//     mouseSmoothness: 0.1,
//     mergeDistance: 1.5,
//     mouseProximityEffect: true,
//     minMovementScale: 0.3,
//     maxMovementScale: 1.0
//   });

//   const getStoryText = (x: number, y: number, radius: number, merges: number, fps: number) => {
//     if (isMobile) {
//       return `vessel: (${x}, ${y})<br>field: ${radius}u<br>merges: ${merges}<br>flux: ${fps}hz`;
//     }
//     return `our vessel drifts at coordinates (${x}, ${y})<br>gravitational field extends ${radius} units into quantum foam<br>currently merging with ${merges} other entities<br>temporal flux: ${fps} cycles per second`;
//   };

//   const init = () => {
//     if (!containerRef.current) return;

//     const scene = new THREE.Scene();
//     const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
//     camera.position.z = 1;

//     const renderer = new THREE.WebGLRenderer({
//       antialias: !isMobile && !isLowPowerDevice,
//       alpha: true,
//       powerPreference: isMobile ? "default" : "high-performance",
//       preserveDrawingBuffer: false,
//       premultipliedAlpha: false,
//       canvas: canvasRef.current || undefined
//     });

//     const pixelRatio = Math.min(devicePixelRatio, isMobile ? 0.5 : 2);
//     renderer.setPixelRatio(pixelRatio);

//     const viewportWidth = window.innerWidth;
//     const viewportHeight = window.innerHeight;
//     renderer.setSize(viewportWidth, viewportHeight);
//     renderer.setClearColor(0x000000, 0);
//     renderer.outputColorSpace = THREE.SRGBColorSpace;

//     if (canvasRef.current) {
//       canvasRef.current.style.cssText = `
//         position: fixed !important;
//         top: 0 !important;
//         left: 0 !important;
//         width: 100vw !important;
//         height: 100vh !important;
//         z-index: 0 !important;
//         display: block !important;
//       `;
//     }

//     const material = new THREE.ShaderMaterial({
//       uniforms: {

//         uTime: { value: 0 },
//         uResolution: { value: new THREE.Vector2(viewportWidth, viewportHeight) },
//         uActualResolution: {
//           value: new THREE.Vector2(
//             viewportWidth * pixelRatio,
//             viewportHeight * pixelRatio
//           )
//         },
//         uPixelRatio: { value: pixelRatio },
//         uMousePosition: { value: new THREE.Vector2(0.5, 0.5) },
//         uCursorSphere: { value: new THREE.Vector3(0, 0, 0) },
//         uCursorRadius: { value: settings.cursorRadiusMin },
//         uSphereCount: { value: settings.sphereCount },
//         uFixedTopLeftRadius: { value: settings.fixedTopLeftRadius },
//         uFixedBottomRightRadius: { value: settings.fixedBottomRightRadius },
//         uSmallTopLeftRadius: { value: settings.smallTopLeftRadius },
//         uSmallBottomRightRadius: { value: settings.smallBottomRightRadius },
//         uMergeDistance: { value: settings.mergeDistance },
//         uSmoothness: { value: settings.smoothness },
//         uAmbientIntensity: { value: settings.ambientIntensity },
//         uDiffuseIntensity: { value: settings.diffuseIntensity },
//         uSpecularIntensity: { value: settings.specularIntensity },
//         uSpecularPower: { value: settings.specularPower },
//         uFresnelPower: { value: settings.fresnelPower },
//         uBackgroundColor: { value: settings.backgroundColor },
//         uSphereColor: { value: settings.sphereColor },
//         uLightColor: { value: settings.lightColor },
//         uLightPosition: { value: settings.lightPosition },
//         uContrast: { value: settings.contrast },
//         uFogDensity: { value: settings.fogDensity },
//         uAnimationSpeed: { value: settings.animationSpeed },
//         uMovementScale: { value: settings.movementScale },
//         uMouseProximityEffect: { value: settings.mouseProximityEffect },
//         uMinMovementScale: { value: settings.minMovementScale },
//         uMaxMovementScale: { value: settings.maxMovementScale },
//         uCursorGlowIntensity: { value: settings.cursorGlowIntensity },
//         uCursorGlowRadius: { value: settings.cursorGlowRadius },
//         uCursorGlowColor: { value: settings.cursorGlowColor },
//         uIsSafari: { value: isSafari ? 1.0 : 0.0 },
//         uIsMobile: { value: isMobile ? 1.0 : 0.0 },
//         uIsLowPower: { value: isLowPowerDevice ? 1.0 : 0.0 }
//       },
//       vertexShader: `
//         varying vec2 vUv;
//         void main() {
//           vUv = uv;
//           gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
//         }
//       `,
//       fragmentShader: `
//         ${isMobile || isSafari || isLowPowerDevice ? "precision mediump float;" : "precision highp float;"}
//         uniform float uTime;
//         uniform vec2 uResolution;
//         uniform vec2 uActualResolution;
//         uniform float uPixelRatio;
//         uniform vec2 uMousePosition;
//         uniform vec3 uCursorSphere;
//         uniform float uCursorRadius;
//         uniform int uSphereCount;
//         uniform float uFixedTopLeftRadius;
//         uniform float uFixedBottomRightRadius;
//         uniform float uSmallTopLeftRadius;
//         uniform float uSmallBottomRightRadius;
//         uniform float uMergeDistance;
//         uniform float uSmoothness;
//         uniform float uAmbientIntensity;
//         uniform float uDiffuseIntensity;
//         uniform float uSpecularIntensity;
//         uniform float uSpecularPower;
//         uniform float uFresnelPower;
//         uniform vec3 uBackgroundColor;
//         uniform vec3 uSphereColor;
//         uniform vec3 uLightColor;
//         uniform vec3 uLightPosition;
//         uniform float uContrast;
//         uniform float uFogDensity;
//         uniform float uAnimationSpeed;
//         uniform float uMovementScale;
//         uniform bool uMouseProximityEffect;
//         uniform float uMinMovementScale;
//         uniform float uMaxMovementScale;
//         uniform float uCursorGlowIntensity;
//         uniform float uCursorGlowRadius;
//         uniform vec3 uCursorGlowColor;
//         uniform float uIsSafari;
//         uniform float uIsMobile;
//         uniform float uIsLowPower;
        
//         varying vec2 vUv;
        
//         // Screen to world conversion
//         vec3 screenToWorld(vec2 uv) {
//           float aspect = uResolution.x / uResolution.y;
//           vec2 centered = (uv * 2.0 - 1.0);
//           return vec3(centered.x * aspect, centered.y, 0.0);
//         }
        
//         // Smooth minimum function for metaballs
//         float smin(float a, float b, float k) {
//           float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
//           return mix(b, a, h) - k * h * (1.0 - h);
//         }
        
//         void main() {
//           vec2 uv = vUv;
//           vec3 worldPos = screenToWorld(uv);
          
//           // Fixed spheres
//           vec3 fixedSphere1 = screenToWorld(vec2(0.08, 0.92)); // top left
//           vec3 fixedSphere2 = screenToWorld(vec2(0.25, 0.72)); // small top left
//           vec3 fixedSphere3 = screenToWorld(vec2(0.92, 0.08)); // bottom right
//           vec3 fixedSphere4 = screenToWorld(vec2(0.72, 0.25)); // small bottom right
          
//           float dist1 = length(worldPos - fixedSphere1) - uFixedTopLeftRadius;
//           float dist2 = length(worldPos - fixedSphere2) - uSmallTopLeftRadius;
//           float dist3 = length(worldPos - fixedSphere3) - uFixedBottomRightRadius;
//           float dist4 = length(worldPos - fixedSphere4) - uSmallBottomRightRadius;
//           float distCursor = length(worldPos - uCursorSphere) - uCursorRadius;
          
//           // Moving spheres with procedural animation
//           float metaball = dist1;
//           metaball = smin(metaball, dist2, uSmoothness);
//           metaball = smin(metaball, dist3, uSmoothness);
//           metaball = smin(metaball, dist4, uSmoothness);
          
//           for(int i = 0; i < 10; i++) {
//             if(i >= uSphereCount) break;
//             float t = uTime * uAnimationSpeed + float(i) * 0.5;
//             float scale = uMovementScale;
            
//             if(uMouseProximityEffect) {
//               float mouseDist = length(worldPos - screenToWorld(uMousePosition));
//               float proximity = 1.0 - smoothstep(0.0, uMergeDistance * 0.5, mouseDist);
//               scale = mix(uMinMovementScale, uMaxMovementScale, proximity);
//             }
            
//             vec3 movingSphere = vec3(
//               sin(t * 0.7 + float(i) * 1.2) * 0.5 * scale,
//               cos(t * 0.9 + float(i) * 1.5) * 0.5 * scale,
//               sin(t * 0.5 + float(i) * 0.8) * 0.3 * scale
//             );
//             float movingRadius = 0.2 + sin(t * 0.3 + float(i)) * 0.05;
//             float distMoving = length(worldPos - movingSphere) - movingRadius;
//             metaball = smin(metaball, distMoving, uSmoothness);
//           }
          
//           metaball = smin(metaball, distCursor, uSmoothness);
          
//           // Normal calculation
//           float eps = 0.001;
//           vec3 normal = normalize(vec3(
//             metaball - length(worldPos + vec3(eps, 0, 0) - uCursorSphere) + uCursorRadius,
//             metaball - length(worldPos + vec3(0, eps, 0) - uCursorSphere) + uCursorRadius,
//             metaball - length(worldPos + vec3(0, 0, eps) - uCursorSphere) + uCursorRadius
//           ));
          
//           // Lighting
//           vec3 lightDir = normalize(uLightPosition);
//           float diffuse = max(dot(normal, lightDir), 0.0) * uDiffuseIntensity;
//           vec3 viewDir = normalize(vec3(0, 0, 1) - worldPos);
//           vec3 reflectDir = reflect(-lightDir, normal);
//           float specular = pow(max(dot(viewDir, reflectDir), 0.0), uSpecularPower) * uSpecularIntensity;
//           float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), uFresnelPower);
          
//           // Color composition
//           vec3 baseColor = uSphereColor;
//           vec3 finalColor = baseColor * (uAmbientIntensity + diffuse) + uLightColor * specular;
//           finalColor = mix(finalColor, uBackgroundColor, fresnel * 0.5);
          
//           // Fog
//           float fog = exp(-length(worldPos) * uFogDensity);
//           finalColor = mix(uBackgroundColor, finalColor, fog);
          
//           // Cursor glow
//           float cursorDist = length(worldPos - uCursorSphere);
//           float glow = uCursorGlowIntensity * (1.0 - smoothstep(0.0, uCursorGlowRadius, cursorDist));
//           finalColor += uCursorGlowColor * glow;
          
//           // Contrast adjustment
//           finalColor = (finalColor - 0.5) * uContrast + 0.5;
          
//           // Dithering for low power devices
//           if(uIsLowPower > 0.5 || uIsMobile > 0.5) {
//             float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 256.0;
//             finalColor += dither;
//           }
          
//           gl_FragColor = vec4(finalColor, 1.0);
//         }
//       `,
//       transparent: true
//     });

//     const geometry = new THREE.PlaneGeometry(2, 2);
//     const mesh = new THREE.Mesh(geometry, material);
//     scene.add(mesh);

//     sceneRef.current = scene;
//     cameraRef.current = camera;
//     rendererRef.current = renderer;
//     materialRef.current = material;

//     // Initialize UI controls
//     setupUI();

//     // Setup event listeners
//     setupEventListeners();

//     // Start animation
//     animate();
//   };

//   const setupEventListeners = () => {
//     const handlePointerMove = (event: MouseEvent | TouchEvent) => {
//       let clientX, clientY;
      
//       if ('touches' in event) {
//         if (event.touches.length > 0) {
//           event.preventDefault();
//           clientX = event.touches[0].clientX;
//           clientY = event.touches[0].clientY;
//         } else {
//           return;
//         }
//       } else {
//         clientX = event.clientX;
//         clientY = event.clientY;
//       }

//       const targetMousePosition = new THREE.Vector2(
//         clientX / window.innerWidth,
//         1.0 - clientY / window.innerHeight
//       );

//       const normalizedX = targetMousePosition.x;
//       const normalizedY = targetMousePosition.y;
//       const worldPos = screenToWorldJS(normalizedX, normalizedY);

//       // Update story text
//       let closestDistance = 1000.0;
//       let activeMerges = 0;

//       const fixedPositions = [
//         screenToWorldJS(0.08, 0.92),
//         screenToWorldJS(0.25, 0.72),
//         screenToWorldJS(0.92, 0.08),
//         screenToWorldJS(0.72, 0.25)
//       ];

//       fixedPositions.forEach((pos) => {
//         const dist = worldPos.distanceTo(pos);
//         closestDistance = Math.min(closestDistance, dist);
//         if (dist < settings.mergeDistance) activeMerges++;
//       });

//       const proximityFactor = Math.max(
//         0,
//         1.0 - closestDistance / settings.mergeDistance
//       );
//       const smoothFactor =
//         proximityFactor * proximityFactor * (3.0 - 2.0 * proximityFactor);
//       const dynamicRadius =
//         settings.cursorRadiusMin +
//         (settings.cursorRadiusMax - settings.cursorRadiusMin) * smoothFactor;

//       if (materialRef.current) {
//         materialRef.current.uniforms.uCursorSphere.value.copy(worldPos);
//         materialRef.current.uniforms.uCursorRadius.value = dynamicRadius;
//       }

//       setStoryText(getStoryText(
//         worldPos.x.toFixed(2),
//         worldPos.y.toFixed(2),
//         dynamicRadius.toFixed(2),
//         activeMerges,
//         60 // Placeholder for FPS
//       ));
//     };

//     const handleResize = () => {
//       if (!rendererRef.current || !cameraRef.current || !materialRef.current) return;

//       const width = window.innerWidth;
//       const height = window.innerHeight;
//       const currentPixelRatio = Math.min(devicePixelRatio, isMobile ? 1.5 : 2);

//       cameraRef.current.updateProjectionMatrix();
//       rendererRef.current.setSize(width, height);
//       rendererRef.current.setPixelRatio(currentPixelRatio);

//       materialRef.current.uniforms.uResolution.value.set(width, height);
//       materialRef.current.uniforms.uActualResolution.value.set(
//         width * currentPixelRatio,
//         height * currentPixelRatio
//       );
//       materialRef.current.uniforms.uPixelRatio.value = currentPixelRatio;
//     };

//     window.addEventListener('mousemove', handlePointerMove as EventListener);
//     window.addEventListener('touchmove', handlePointerMove as EventListener, { passive: false });
//     window.addEventListener('resize', handleResize);

//     return () => {
//       window.removeEventListener('mousemove', handlePointerMove as EventListener);
//       window.removeEventListener('touchmove', handlePointerMove as EventListener);
//       window.removeEventListener('resize', handleResize);
//     };
//   };
//   const screenToWorldJS = (normalizedX: number, normalizedY: number) => {
//     const uv_x = normalizedX * 2.0 - 1.0;
//     const uv_y = normalizedY * 2.0 - 1.0;
//     const aspect = window.innerWidth / window.innerHeight;
//     return new THREE.Vector3(uv_x * aspect * 2.0, uv_y * 2.0, 0.0);
//   };

//   const setupUI = () => {
//     const uiContainer = document.getElementById('ui-container');
//     if (!uiContainer) return;



//     // Add UI controls here (similar to original setupUI function)
//     // For brevity, I've included the structure but not all controls
    
//   };



//   const animate = () => {
//     if (!rendererRef.current || !sceneRef.current || !cameraRef.current || !materialRef.current) return;

//     const render = () => {
//       materialRef.current!.uniforms.uTime.value = performance.now() / 1000;
//       rendererRef.current!.render(sceneRef.current!, cameraRef.current!);
//       animationRef.current = requestAnimationFrame(render);
//     };

//     render();
//   };

//   useEffect(() => {
//     init();

//     // Email functionality
//     const emailLink = document.querySelector(".contact-email");
//     if (emailLink) {
//       const originalText = emailLink.textContent;
//       const handleEmailClick = (e: Event) => {
//         e.preventDefault();
//         navigator.clipboard
//           .writeText("hi@filip.fyi")
//           .then(() => {
//             emailLink.textContent = "transmission sent to clipboard";
//             setTimeout(() => {
//               if (emailLink) {
//                 emailLink.textContent = originalText;
//               }
//             }, 2000);
//           })
//           .catch(() => {
//             window.location.href = "mailto:hi@filip.fyi";
//           });
//       };

//       emailLink.addEventListener("click", handleEmailClick as EventListener);
      
//       return () => {
//         emailLink.removeEventListener("click", handleEmailClick as EventListener);
//       };
//     }

//     return () => {
//       if (animationRef.current) {
//         cancelAnimationFrame(animationRef.current);
//       }
//       if (rendererRef.current) {
//         rendererRef.current.dispose();
//       }
//     };
//   }, []);

//   return (
//     <>
//       <section className="section hero-section">
//         <div id="container" ref={containerRef}>
//           <canvas ref={canvasRef} />
//         </div>
//         <div id="stats"></div>
//         <div id="ui-container"></div>

//         <div className="header-area">
//           <div className="logo-container" id="theme-toggle">
//             <div className="logo-circles">
//               <div className="circle circle-1"></div>
//               <div className="circle circle-2"></div>
//             </div>
//           </div>
//           <div className="center-logo">
//             <h1 id="logo-text">Nexus.</h1>
//           </div>
//         </div>

//         <div className="hero">
//           <h1>Where matter becomes<br />thought and thought<br />becomes form</h1>
//           <h2 id="story-text" dangerouslySetInnerHTML={{ __html: storyText }} />
//         </div>

//         <div className="contact-info">
//           <p className="contact-heading">+Get in touch</p>
//           <span className="contact-email">hi@filip.fyi</span>
//         </div>

//         <div className="footer-links">
//           <a href="#" className="footer-link">Fluid Dynamics</a>
//           <a href="#" className="footer-link">Organic Shapes</a>
//           <a href="#" className="footer-link">Interactive Forms</a>
//           <a href="#" className="footer-link">Motion Studies</a>
//           <a href="#" className="footer-link">Contact</a>
//         </div>

//         <div className="coordinates">
//           <p>Nexus State • Active</p>
//           <p>where consciousness flows</p>
//         </div>
//       </section>

//       {/* <section className="section fin-section">
//         <div className="fin-text">{'{ Fin }'}</div>
//       </section> */}
//     </>
//   );
// };

// export default MetaballsScene;