import * as THREE from 'three';

// An engraving is read at the scale of the page. Keep the fine lines and paper tooth
// at that scale too, independent of camera distance and the size of each mesh.
export function gardenPrint(renderer: THREE.WebGLRenderer) {
  const painting = new THREE.WebGLRenderTarget(1, 1, {
    colorSpace: THREE.SRGBColorSpace,
    samples: 4,
  });
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const step = new THREE.Vector2();
  const ink = new THREE.ShaderMaterial({
    uniforms: { wash: { value: painting.texture }, pixel: { value: step } },
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */`
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D wash;
      uniform vec2 pixel;
      varying vec2 coord;
      float value(vec3 rgb) {
        return sqrt(dot(rgb, vec3(0.27, 0.62, 0.11)));
      }
      float sampleValue(vec2 offset) {
        return value(texture2D(wash, coord + pixel * offset).rgb);
      }
      void main() {
        vec4 paint = texture2D(wash, coord);
        if (paint.a == 0.0) discard;
        float tone = value(paint.rgb);
        float neighbors = 0.25 * (sampleValue(vec2(-1., 0.)) + sampleValue(vec2(1., 0.))
          + sampleValue(vec2(0., 1.)) + sampleValue(vec2(0., -1.)));
        float edge = clamp(neighbors - tone, -0.12, 0.18);
        vec2 p = gl_FragCoord.xy;
        float grain = fract(52.982 * fract(dot(p, vec2(0.06711, 0.00584))));
        float hatch = smoothstep(0.48, 1.0, sin(p.x * 1.33 + p.y * 0.93 + grain));
        vec3 color = linearToOutputTexel(vec4(paint.rgb / paint.a, 1.)).rgb;
        color = mix(color, vec3(tone) * vec3(1.06, 1.01, 0.92), 0.15);
        color += (grain - 0.5) * 0.115 - hatch * (1.0 - tone) * 0.063;
        color -= edge * vec3(0.82, 0.87, 0.96);
        gl_FragColor = vec4(max(color, vec3(0.13, 0.11, 0.08)) * paint.a, paint.a);
      }
    `,
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ink);
  return {
    draw(scene: THREE.Scene, view: THREE.Camera) {
      const { width, height } = renderer.domElement;
      painting.setSize(width, height);
      step.set(1 / width, 1 / height);
      renderer.setRenderTarget(painting);
      renderer.render(scene, view);
      renderer.setRenderTarget(null);
      renderer.render(sheet, camera);
    },
    dispose() {
      painting.dispose();
      sheet.geometry.dispose();
      ink.dispose();
    },
  };
}
