import { useEffect } from 'react';
import { useControls } from 'leva';
import * as THREE from 'three';
import { GLASS_DEFAULTS, type GlassUniforms } from './liquidGlassConfig';

type GlassDevPanelProps = {
  uniforms: GlassUniforms;
};

export default function GlassDevPanel({ uniforms }: GlassDevPanelProps) {
  const values = useControls(
    'Liquid glass',
    {
      ior: { value: GLASS_DEFAULTS.ior, min: 1, max: 2.6, step: 0.01 },
      roughness: { value: GLASS_DEFAULTS.roughness, min: 0, max: 0.85, step: 0.005 },
      absorption: { value: GLASS_DEFAULTS.absorption, min: 0, max: 6, step: 0.01 },
      refractionStrength: { value: GLASS_DEFAULTS.refractionStrength, min: 0, max: 0.8, step: 0.005 },
      fresnelStrength: { value: GLASS_DEFAULTS.fresnelStrength, min: 0, max: 2.5, step: 0.01 },
      highlightIntensity: { value: GLASS_DEFAULTS.highlightIntensity, min: 0, max: 3.5, step: 0.01 },
      exposure: { value: GLASS_DEFAULTS.exposure, min: 0.4, max: 1.8, step: 0.01 },
      smooth: { value: GLASS_DEFAULTS.smooth, min: 0.02, max: 1.2, step: 0.01 },
      deform: { value: GLASS_DEFAULTS.deform, min: 0, max: 0.12, step: 0.001 },
      tint: { value: GLASS_DEFAULTS.tint },
    },
    { collapsed: true },
  );

  useEffect(() => {
    uniforms.uIor.value = values.ior;
    uniforms.uRoughness.value = values.roughness;
    uniforms.uAbsorption.value = values.absorption;
    uniforms.uRefractionStrength.value = values.refractionStrength;
    uniforms.uFresnelStrength.value = values.fresnelStrength;
    uniforms.uHighlightIntensity.value = values.highlightIntensity;
    uniforms.uExposure.value = values.exposure;
    uniforms.uSmooth.value = values.smooth;
    uniforms.uDeform.value = values.deform;
    const tint = new THREE.Color(values.tint);
    uniforms.uTint.value.set(tint.r, tint.g, tint.b);
  }, [uniforms, values]);

  return null;
}
