import * as THREE from 'three';

export function initEmbers(canvas) {
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (err) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 9;

  const count = 260;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    speeds[i] = 0.002 + Math.random() * 0.006;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,210,160,1)');
  grad.addColorStop(0.35, 'rgba(242,143,121,.7)');
  grad.addColorStop(1, 'rgba(242,143,121,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const sprite = new THREE.CanvasTexture(c);

  const mat = new THREE.PointsMaterial({
    size: 0.3,
    map: sprite,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    color: new THREE.Color('#ffb38a'),
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let px = 0,
    py = 0,
    tx = 0,
    ty = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    },
    { passive: true },
  );

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let raf = 0;
  function tick() {
    raf = requestAnimationFrame(tick);
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i];
      if (arr[i * 3 + 1] > 7) arr[i * 3 + 1] = -7;
    }
    geo.attributes.position.needsUpdate = true;
    px += (tx - px) * 0.04;
    py += (ty - py) * 0.04;
    points.rotation.y = px * 0.5;
    points.rotation.x = py * 0.25;
    camera.position.x = px * 0.6;
    camera.position.y = -py * 0.4;
    renderer.render(scene, camera);
  }
  tick();

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        if (!raf) tick();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
  });
  io.observe(canvas);
}
