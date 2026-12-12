import React, { useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';

export type VisualizerMode = 'orb' | 'ribbon';

interface AmbientAcousticVisualizerProps {
  mode?: VisualizerMode;
  isActive?: boolean;
  volumeLevel?: number; // 0.0 to 1.0
  activeSpeaker?: 'Doctor' | 'Patient' | 'None';
  className?: string;
  width?: number;
  height?: number;
}

export const AmbientAcousticVisualizer: React.FC<AmbientAcousticVisualizerProps> = ({
  mode = 'orb',
  isActive = true,
  volumeLevel = 0.45,
  activeSpeaker = 'None',
  className,
  width,
  height,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Time & physics accumulators
  const timeRef = useRef<number>(0);
  const smoothedVolRef = useRef<number>(0.3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isMounted = true;

    // Handle high DPI displays
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const updateCanvasSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const displayWidth = width || rect.width || 360;
      const displayHeight = height || rect.height || 360;

      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // ─────────────────────────────────────────────────────────────
    // PRE-CALCULATE 3D SPHERE PARTICLES (For 'orb' Mode)
    // Fibonacci sphere distribution for smooth particle mesh
    // ─────────────────────────────────────────────────────────────
    const particleCount = 850;
    const sphereParticles: Array<{
      origX: number;
      origY: number;
      origZ: number;
      phi: number;
      theta: number;
      size: number;
    }> = [];

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < particleCount; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const x = Math.cos(theta) * Math.sin(phi);
      const y = Math.sin(theta) * Math.sin(phi);
      const z = Math.cos(phi);

      sphereParticles.push({
        origX: x,
        origY: y,
        origZ: z,
        phi,
        theta,
        size: 0.9 + Math.random() * 1.3,
      });
    }

    // ─────────────────────────────────────────────────────────────
    // ANIMATION LOOP
    // ─────────────────────────────────────────────────────────────
    const render = () => {
      if (!isMounted || !canvas) return;

      const rect = canvas.getBoundingClientRect();
      const w = width || rect.width || 360;
      const h = height || rect.height || 360;

      // Smooth volume transitions with subtle organic speech fluctuations
      const targetVol = isActive ? Math.max(0.2, volumeLevel) : 0.05;
      smoothedVolRef.current += (targetVol - smoothedVolRef.current) * 0.08;
      const currentVol = smoothedVolRef.current;

      timeRef.current += 0.018 + currentVol * 0.025;
      const t = timeRef.current;

      // Clear with dark sleek background
      ctx.fillStyle = '#06060c';
      ctx.fillRect(0, 0, w, h);

      if (mode === 'orb') {
        // ─────────────────────────────────────────────────────────────
        // 1. 3D ORGANIC PARTICLE NEURAL ORB (Exact match to left image)
        // Golden-orange, hot-magenta, electric-purple glowing morphing sphere
        // ─────────────────────────────────────────────────────────────
        const cx = w / 2;
        const cy = h / 2;
        const baseRadius = Math.min(w, h) * 0.34;

        // Rotation angles
        const rotY = t * 0.6;
        const rotX = Math.sin(t * 0.4) * 0.45;
        const rotZ = Math.cos(t * 0.3) * 0.25;

        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        // Project and sort particles by depth (Z-buffer)
        const projectedParticles: Array<{
          x: number;
          y: number;
          z: number;
          r: number;
          g: number;
          b: number;
          alpha: number;
          size: number;
          distFromCenter: number;
        }> = [];

        for (let i = 0; i < particleCount; i++) {
          const p = sphereParticles[i];

          // 3D Harmonic Fluid Displacement (Morphing Blob)
          const harmonic1 = Math.sin(p.theta * 4 + t * 2.2) * Math.cos(p.phi * 3 - t * 1.5);
          const harmonic2 = Math.sin(p.phi * 6 + t * 3.1) * 0.5;
          const harmonic3 = Math.cos(p.theta * 2 - p.phi * 4 + t * 1.8) * 0.4;
          const displacement = (harmonic1 + harmonic2 + harmonic3) * (0.28 + currentVol * 0.35);

          const r = baseRadius * (1 + displacement);

          // Position in 3D model space
          const mx = p.origX * r;
          const my = p.origY * r;
          const mz = p.origZ * r;

          // Rotate Y
          const x1 = mx * cosY + mz * sinY;
          const z1 = -mx * sinY + mz * cosY;

          // Rotate X
          const y2 = my * cosX - z1 * sinX;
          const z2 = my * sinX + z1 * cosX;

          // Perspective projection
          const fov = 420;
          const scale = fov / (fov + z2 + 80);
          const px = cx + x1 * scale;
          const py = cy + y2 * scale;

          // Color Palette from Left Image:
          // Center is dark deep violet/indigo, outer folds ripple into hot magenta & blazing golden-orange!
          const normalizedDist = Math.sqrt(p.origX * p.origX + p.origY * p.origY);
          const foldHeight = (displacement + 0.3) / 0.7; // 0 to 1

          let red = 140;
          let green = 60;
          let blue = 240;

          if (foldHeight > 0.6) {
            // Hot fiery orange/gold crests (matching outer edge of image)
            const factor = (foldHeight - 0.6) / 0.4;
            red = 240 + factor * 15;
            green = 90 + factor * 120; // up to yellow/gold
            blue = 40 + (1 - factor) * 80;
          } else if (foldHeight > 0.3) {
            // Bright magenta / hot pink ridges
            const factor = (foldHeight - 0.3) / 0.3;
            red = 210 + factor * 35;
            green = 35 + factor * 50;
            blue = 200 - factor * 80;
          } else {
            // Deep violet-blue body
            red = 110 + foldHeight * 70;
            green = 40 + foldHeight * 30;
            blue = 240 - foldHeight * 30;
          }

          // Depth shading (Z-coordinate fading)
          const depthAlpha = Math.max(0.18, Math.min(1.0, (z2 + baseRadius * 1.2) / (baseRadius * 2.4)));

          projectedParticles.push({
            x: px,
            y: py,
            z: z2,
            r: Math.round(red),
            g: Math.round(green),
            b: Math.round(blue),
            alpha: depthAlpha * (0.7 + currentVol * 0.3),
            size: p.size * scale * (0.85 + currentVol * 0.4),
            distFromCenter: Math.sqrt(x1 * x1 + y2 * y2),
          });
        }

        // Sort by Z for proper alpha blending
        projectedParticles.sort((a, b) => a.z - b.z);

        // Draw particle mesh points with glowing radial soft dots
        ctx.globalCompositeOperation = 'screen';

        for (let i = 0; i < projectedParticles.length; i++) {
          const pt = projectedParticles[i];

          // Point
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.6, pt.size), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${pt.alpha})`;
          ctx.fill();

          // Outer atmospheric glow on crest particles
          if (pt.alpha > 0.75 && pt.distFromCenter > baseRadius * 0.8) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size * 2.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${pt.alpha * 0.22})`;
            ctx.fill();
          }
        }

        ctx.globalCompositeOperation = 'source-over';
      } else {
        // ─────────────────────────────────────────────────────────────
        // 2. HARMONIC MULTI-RIBBON WAVEFORM (Exact match to right image)
        // Multi-layered undulating wireframe sine curves in magenta, violet & cyan
        // ─────────────────────────────────────────────────────────────
        const cy = h / 2;
        const totalStrands = 28;
        const widthSamples = 120;

        ctx.globalCompositeOperation = 'screen';

        for (let s = 0; s < totalStrands; s++) {
          const strandProgress = s / (totalStrands - 1); // 0.0 to 1.0

          // Calculate strand color gradient from purple to magenta to soft cyan
          let strokeColor = '';
          if (strandProgress < 0.4) {
            // Magenta to Violet
            const factor = strandProgress / 0.4;
            const r = Math.round(220 + factor * 20);
            const g = Math.round(70 + factor * 30);
            const b = Math.round(230 + factor * 25);
            strokeColor = `rgba(${r}, ${g}, ${b}, ${0.35 + strandProgress * 0.4})`;
          } else if (strandProgress < 0.75) {
            // Violet to Lavender
            const factor = (strandProgress - 0.4) / 0.35;
            const r = Math.round(180 - factor * 40);
            const g = Math.round(100 + factor * 60);
            const b = Math.round(245 - factor * 10);
            strokeColor = `rgba(${r}, ${g}, ${b}, ${0.55 + factor * 0.2})`;
          } else {
            // Lavender to Soft Cyan highlights (top ribbons in photo)
            const factor = (strandProgress - 0.75) / 0.25;
            const r = Math.round(140 - factor * 70);
            const g = Math.round(170 + factor * 60);
            const b = Math.round(240 + factor * 15);
            strokeColor = `rgba(${r}, ${g}, ${b}, ${0.65 + factor * 0.25})`;
          }

          ctx.beginPath();
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = strokeColor;

          const strandOffset = (s - totalStrands / 2) * 1.6;
          const phaseOffset = s * 0.08;

          for (let i = 0; i <= widthSamples; i++) {
            const progress = i / widthSamples;
            const x = progress * w;

            // Multi-frequency undulating ribbon equation
            const envelope = Math.sin(progress * Math.PI); // Pinched at screen edges
            const freq1 = Math.sin(progress * 4.5 + t * 1.5 + phaseOffset);
            const freq2 = Math.cos(progress * 8.2 - t * 2.1 + phaseOffset * 1.4) * 0.45;
            const freq3 = Math.sin(progress * 2.1 + t * 0.9) * 0.6;

            const waveHeight = (freq1 + freq2 + freq3) * envelope;
            const amplitude = (35 + currentVol * 48) * (1 + (s % 4) * 0.1);

            const y = cy + strandOffset + waveHeight * amplitude;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }

          ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over';
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [mode, isActive, volumeLevel, activeSpeaker, width, height]);

  return (
    <div className={cn('relative w-full h-full flex items-center justify-center overflow-hidden bg-[#06060c]', className)}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block select-none pointer-events-none"
      />
    </div>
  );
};
