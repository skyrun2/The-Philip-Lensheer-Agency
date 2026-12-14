"use client";

import { useEffect, useRef } from "react";

interface ChatbotHeadCanvasProps {
  className?: string;
}

const SEQUENCE_DURATION_MS = 3200;
const SEQUENCE_COUNT = 4;

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function ChatbotHeadCanvas({ className }: ChatbotHeadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId: number | null = null;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBot = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      // Transparent canvas — no background fill so only the chatbot figure renders
      ctx.clearRect(0, 0, width, height);

      const elapsed = prefersReducedMotion ? 0 : now - startTime;
      const totalCycle = SEQUENCE_DURATION_MS * SEQUENCE_COUNT;
      const cyclePos = elapsed % totalCycle;
      const sequenceIndex = Math.floor(cyclePos / SEQUENCE_DURATION_MS);
      const seqT = (cyclePos % SEQUENCE_DURATION_MS) / SEQUENCE_DURATION_MS;

      // Ambient gentle hover always keeps the figure alive from frame 0
      const hoverY = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * 0.0024) * 3.5;

      // Sequence-driven head kinematics & facial telemetry
      let headTilt = 0;
      let headOffsetX = 0;
      let lookX = 0;
      let lookY = 0;
      let eyeScaleY = 1;
      let mouthSpeakPhase = 0;
      let antennaPulse = 0;
      let scanLineY = -1;
      let signalWaveProgress = 0;

      if (sequenceIndex === 0) {
        // Sequence 01: Attentive Scan & Double Blink
        const sweep = Math.sin(seqT * Math.PI * 2);
        lookX = sweep * 6.5;
        headTilt = sweep * 0.045;
        headOffsetX = sweep * 3;
        // Crisp blink around t = 0.42 and t = 0.82
        const blink1 = Math.abs(seqT - 0.42) < 0.055;
        const blink2 = Math.abs(seqT - 0.82) < 0.055;
        if (blink1 || blink2) {
          eyeScaleY = 0.12;
        }
        antennaPulse = 0.4 + 0.3 * Math.sin(seqT * Math.PI * 4);
      } else if (sequenceIndex === 1) {
        // Sequence 02: Active Voice Response (Equalizer mouth + acoustic rings)
        const activeEnvelope = Math.sin(seqT * Math.PI);
        headTilt = -0.05 * easeInOutSine(activeEnvelope);
        lookY = -1.5 * activeEnvelope;
        mouthSpeakPhase = seqT * Math.PI * 14;
        signalWaveProgress = (seqT * 2.2) % 1;
        antennaPulse = 0.85;
      } else if (sequenceIndex === 2) {
        // Sequence 03: Deep Context Indexing (Visor laser scan + processing nodes)
        scanLineY = easeInOutSine(
          seqT < 0.5 ? seqT * 2 : 2 - seqT * 2,
        );
        headTilt = 0.04 * Math.sin(seqT * Math.PI);
        lookX = Math.sin(seqT * Math.PI) * 3;
        antennaPulse = 0.5 + 0.5 * Math.sin(seqT * Math.PI * 10);
      } else {
        // Sequence 04: Affirmative Nod & Warm Smile Arc
        const nodEnvelope = Math.sin(seqT * Math.PI);
        headTilt = Math.sin(seqT * Math.PI * 2) * 0.035;
        lookY = Math.sin(seqT * Math.PI * 3) * 3.5;
        eyeScaleY = 1 - 0.25 * nodEnvelope;
        antennaPulse = 0.65 * nodEnvelope;
      }

      const scale = Math.min(width / 220, height / 185);
      const cx = width * 0.5 + headOffsetX * scale;
      const cy = height * 0.54 + hoverY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.rotate(headTilt);

      // Optional outward acoustic signal waves on the right ear during Sequence 02
      if (sequenceIndex === 1 && signalWaveProgress > 0) {
        for (let r = 0; r < 2; r++) {
          const ringT = (signalWaveProgress + r * 0.45) % 1;
          const alpha = (1 - easeOutCubic(ringT)) * 0.55;
          ctx.beginPath();
          ctx.arc(
            74,
            -2,
            10 + ringT * 22,
            -Math.PI * 0.34,
            Math.PI * 0.34,
          );
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.75;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      // Neck / Collar Pedestal
      ctx.fillStyle = "#141414";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, 48, 48, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Collar status ticks
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillRect(-12, 54, 8, 3);
      ctx.fillRect(4, 54, 8, 3);

      // Antenna Stem & Beacon
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(0, -68);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.stroke();

      // Antenna Outer Halo
      ctx.beginPath();
      ctx.arc(0, -73, 7 + antennaPulse * 4.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.12 + antennaPulse * 0.22).toFixed(3)})`;
      ctx.fill();

      // Antenna Core Orb
      ctx.beginPath();
      ctx.arc(0, -73, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();

      // Left & Right Ear Audio Pods
      ctx.fillStyle = "#171717";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2.2;

      ctx.beginPath();
      ctx.roundRect(-72, -18, 11, 34, 5);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(61, -18, 11, 34, 5);
      ctx.fill();
      ctx.stroke();

      // Outer Cranium Chassis (Fully formed & crisp at all times)
      const headGrad = ctx.createLinearGradient(0, -50, 0, 50);
      headGrad.addColorStop(0, "#242424");
      headGrad.addColorStop(1, "#0E0E0E");

      ctx.fillStyle = headGrad;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-60, -48, 120, 96, 28);
      ctx.fill();
      ctx.stroke();

      // Subtle inner chassis bevel highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-55, -43, 110, 86, 23);
      ctx.stroke();

      // Recessed Dark Glass Face Visor
      ctx.fillStyle = "#050505";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-45, -31, 90, 62, 17);
      ctx.fill();
      ctx.stroke();

      // Clip interior visor telemetry
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -30, 88, 60, 16);
      ctx.clip();

      // Sequence 03: Vertical Indexing Laser Sweep across visor
      if (sequenceIndex === 2 && scanLineY >= 0) {
        const ly = -26 + scanLineY * 52;
        const beamGrad = ctx.createLinearGradient(0, ly - 10, 0, ly + 10);
        beamGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        beamGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.28)");
        beamGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-44, ly - 10, 88, 20);

        ctx.beginPath();
        ctx.moveTo(-42, ly);
        ctx.lineTo(42, ly);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Expressive Eyes (Track gaze & blink)
      const leftEyeX = -20 + lookX;
      const rightEyeX = 20 + lookX;
      const eyeY = -7 + lookY;

      ctx.fillStyle = "#FFFFFF";
      if (sequenceIndex === 3) {
        // Sequence 04: Happy curved arch eyes
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.arc(leftEyeX, eyeY + 2, 7.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rightEyeX, eyeY + 2, 7.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else {
        // Crisp rounded optical eyes
        const eyeW = 13;
        const eyeH = Math.max(2.2, 13 * eyeScaleY);

        ctx.beginPath();
        ctx.roundRect(
          leftEyeX - eyeW * 0.5,
          eyeY - eyeH * 0.5,
          eyeW,
          eyeH,
          eyeH * 0.45,
        );
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(
          rightEyeX - eyeW * 0.5,
          eyeY - eyeH * 0.5,
          eyeW,
          eyeH,
          eyeH * 0.45,
        );
        ctx.fill();

        // Tiny dark pupil glint when eyes are open
        if (eyeScaleY > 0.5) {
          ctx.fillStyle = "#050505";
          ctx.beginPath();
          ctx.arc(leftEyeX + 2.2, eyeY - 1.5, 1.8, 0, Math.PI * 2);
          ctx.arc(rightEyeX + 2.2, eyeY - 1.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Mouth / Voice Matrix
      const mouthY = 16;
      if (sequenceIndex === 1) {
        // Sequence 02: 5-bar voice equalizer waveform
        const barOffsets = [-16, -8, 0, 8, 16];
        ctx.fillStyle = "#FFFFFF";
        barOffsets.forEach((bx, idx) => {
          const wave = Math.abs(Math.sin(mouthSpeakPhase + idx * 0.9));
          const barH = 3 + wave * 9;
          ctx.beginPath();
          ctx.roundRect(bx - 2, mouthY - barH * 0.5, 4, barH, 2);
          ctx.fill();
        });
      } else if (sequenceIndex === 2) {
        // Sequence 03: Sequential thinking dots
        const dotOffsets = [-12, 0, 12];
        dotOffsets.forEach((dx, idx) => {
          const pulse = Math.sin(seqT * Math.PI * 6 - idx * 0.8);
          const alpha = 0.35 + Math.max(0, pulse) * 0.65;
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(dx, mouthY, 2.6, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Sequence 01 & 04: Clean friendly conversational smile arc
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, mouthY - 4, 11, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
      }

      // Subtle diagonal glass reflection across top-left of visor
      ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
      ctx.beginPath();
      ctx.moveTo(-40, -28);
      ctx.lineTo(-10, -28);
      ctx.lineTo(-28, 26);
      ctx.lineTo(-40, 26);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
      ctx.restore();
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReducedMotion) {
      drawBot(startTime);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const loop = (now: number) => {
      drawBot(now);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Animated AI concierge chatbot head performing attentive scan, voice response, context indexing, and greeting sequences"
      className={className}
    />
  );
}