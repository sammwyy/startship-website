<script lang="ts">
  import { onMount } from 'svelte';

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return;

    // A low-resolution ordered-dither field, not a video or a WebGL dependency.
    const size = 560;
    canvas.width = size;
    canvas.height = size;
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let phase = 0;
    let visible = true;
    let pointer = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };

    function draw() {
      if (!context) return;
      context.fillStyle = '#080808';
      context.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 3) {
        for (let x = 0; x < size; x += 3) {
          const px = (x - size / 2) / 222;
          const py = (y - size / 2) / 222;
          const distance = px * px + py * py;
          if (distance > 1) continue;
          const z = Math.sqrt(1 - distance);
          const u = px * Math.cos(phase) + z * Math.sin(phase) + pointer.x * z * 0.5;
          const v = py + pointer.y * z * 0.35;
          const folds = Math.sin(u * 13 + v * 7 + Math.sin(v * 8 - phase) * 1.6);
          const light = Math.max(0, -px * 0.38 - py * 0.48 + z * 0.8);
          const value = light * (0.28 + 0.72 * Math.pow((folds + 1) / 2, 1.7));
          const threshold = (bayer[(y / 3 % 4) * 4 + (x / 3 % 4)] + 0.5) / 16;
          if (value < threshold) continue;
          // The fixed public brand-kit lime; the surface behind it stays black.
          context.fillStyle = value > 0.68 ? '#bef264' : value > 0.35 ? '#8db449' : '#53692c';
          context.fillRect(x, y, 2, 2);
        }
      }
    }

    function tick(time: number) {
      if (!visible || document.hidden || motion.matches) return;
      if (time - last > 65) {
        // Clamp elapsed time so returning to the tab never jumps the animation.
        phase += Math.min(time - last, 100) * 0.00008;
        pointer.x += (target.x - pointer.x) * 0.08;
        pointer.y += (target.y - pointer.y) * 0.08;
        draw();
        last = time;
      }
      frame = requestAnimationFrame(tick);
    }

    function resume() {
      cancelAnimationFrame(frame);
      if (motion.matches) { pointer = { x: 0, y: 0 }; draw(); }
      else if (visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }

    function move(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      target = { x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 };
    }

    function leave() { target = { x: 0, y: 0 }; }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    observer.observe(canvas);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', resume);
    motion.addEventListener('change', resume);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', resume);
      motion.removeEventListener('change', resume);
    };
  });
</script>

<canvas bind:this={canvas} width="560" height="560" aria-hidden="true"></canvas>

<style>
  canvas { display: block; width: 100%; height: 100%; background: #080808 url('/media/orbit.webp') center / contain no-repeat; image-rendering: pixelated; }
</style>
