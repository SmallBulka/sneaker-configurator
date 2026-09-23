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
