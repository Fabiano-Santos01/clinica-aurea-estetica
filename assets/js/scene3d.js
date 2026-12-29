// Optional Three.js ornament. Network, WebGL and data-saver failures fall back to CSS.
const host = document.getElementById('aurea-scene');
const canvas = document.getElementById('aurea-canvas');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = Boolean(navigator.connection && navigator.connection.saveData);

async function startScene() {
  if (!host || !canvas || reduced || saveData) {
    host?.classList.add('webgl-unavailable');
    return;
  }
  try {
    const THREE = await import('three');
    if (!host.isConnected) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0, 5.2);
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const geometry = new THREE.SphereGeometry(1, 64, 48);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const ripple = 1 + 0.075 * Math.sin(x * 4.4 + z * 2.2) * Math.cos(y * 3.8) + 0.035 * Math.sin(z * 7 + y * 3);
      positions.setXYZ(i, x * ripple * 0.86, y * ripple * 1.24, z * ripple * 0.36);
    }
    geometry.computeVertexNormals();
    const body = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
      color: 0xb79469, metalness: 0.68, roughness: 0.27, clearcoat: 0.9,
      clearcoatRoughness: 0.15, transparent: true, opacity: 0.88
    }));
    sculpture.add(body);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.012, 8, 144),
      new THREE.MeshStandardMaterial({ color: 0x8e704d, metalness: 0.85, roughness: 0.26 })
    );
    ringA.rotation.set(0.8, 0.2, -0.35);
    ringA.scale.set(1, 1.12, 0.65);
    sculpture.add(ringA);

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.007, 8, 144),
      new THREE.MeshStandardMaterial({ color: 0xd1b28b, metalness: 0.78, roughness: 0.32 })
    );
    ringB.rotation.set(-0.5, 0.75, 0.5);
    ringB.scale.set(0.9, 1.05, 0.62);
    sculpture.add(ringB);

    scene.add(new THREE.AmbientLight(0xfff2df, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2.5, 3.5, 4);
    scene.add(key);
    const warm = new THREE.PointLight(0xb88f61, 8, 8);
    warm.position.set(-2.5, -1.4, 2.2);
    scene.add(warm);

    let active = !document.hidden;
    let raf = 0;
    let last = performance.now();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const resize = () => {
      const box = host.getBoundingClientRect();
      const width = Math.max(1, box.width), height = Math.max(1, box.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    host.addEventListener('pointermove', event => {
      const box = host.getBoundingClientRect();
      pointer.tx = ((event.clientX - box.left) / box.width - 0.5) * 0.45;
      pointer.ty = ((event.clientY - box.top) / box.height - 0.5) * 0.35;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; }, { passive: true });

    const draw = () => {
      cancelAnimationFrame(raf);
      if (!active) return;
      raf = requestAnimationFrame(draw);
      const now = performance.now();
      const delta = Math.min(0.04, (now - last) / 1000);
      last = now;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;
      sculpture.rotation.y += delta * 0.16;
      sculpture.rotation.x += (pointer.y - sculpture.rotation.x) * 0.025;
      sculpture.rotation.z = pointer.x * 0.45 + Math.sin(now * 0.00028) * 0.06;
      renderer.render(scene, camera);
    };

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver(entries => {
        active = entries[0].isIntersecting && !document.hidden;
        if (active) draw(); else cancelAnimationFrame(raf);
      });
      visibilityObserver.observe(host);
    }
    document.addEventListener('visibilitychange', () => {
      active = !document.hidden && host.getBoundingClientRect().bottom > 0 && host.getBoundingClientRect().top < window.innerHeight;
      if (active) draw(); else cancelAnimationFrame(raf);
    });
    draw();
    host.classList.add('webgl-ready');
  } catch (error) {
    host?.classList.add('webgl-unavailable');
  }
}

startScene();
