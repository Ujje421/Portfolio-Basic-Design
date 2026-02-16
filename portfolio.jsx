import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import * as THREE from "three";

/* ============================================================
   GLOBAL STYLES
============================================================ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    :root {
      --black: #060608;
      --white: #f0eeea;
      --gray: #3a3a3f;
      --blue: #4a7dff;
      --purple: #9b59f5;
      --glow-blue: rgba(74, 125, 255, 0.15);
      --glow-purple: rgba(155, 89, 245, 0.12);
      --font-display: 'DM Serif Display', Georgia, serif;
      --font-body: 'DM Sans', system-ui, sans-serif;
    }

    html { scroll-behavior: smooth; }

    body {
      background: var(--black);
      color: var(--white);
      font-family: var(--font-body);
      overflow-x: hidden;
      cursor: none;
    }

    ::selection { background: var(--purple); color: var(--white); }

    /* Custom Scrollbar */
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: var(--black); }
    ::-webkit-scrollbar-thumb { background: var(--gray); border-radius: 2px; }

    /* Cursor */
    .cursor {
      position: fixed;
      pointer-events: none;
      z-index: 9999;
      mix-blend-mode: difference;
    }
    .cursor-dot {
      width: 8px; height: 8px;
      background: var(--white);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      transition: transform 0.1s ease;
    }
    .cursor-ring {
      width: 40px; height: 40px;
      border: 1px solid rgba(255,255,255,0.4);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      transition: all 0.25s cubic-bezier(0.23, 1, 0.32, 1);
    }
    .cursor-ring.hovering {
      width: 60px; height: 60px;
      border-color: rgba(255,255,255,0.8);
      background: rgba(255,255,255,0.05);
    }
    .cursor-ring.clicking {
      transform: translate(-50%, -50%) scale(0.8);
    }

    /* Canvas container */
    .hero-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    /* Loader */
    .loader {
      position: fixed;
      inset: 0;
      background: var(--black);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 24px;
    }
    .loader-bar-track {
      width: 200px;
      height: 1px;
      background: rgba(255,255,255,0.1);
      position: relative;
      overflow: hidden;
    }
    .loader-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--blue), var(--purple));
      transition: width 0.3s ease;
    }
    .loader-text {
      font-family: var(--font-body);
      font-size: 11px;
      letter-spacing: 4px;
      color: rgba(255,255,255,0.3);
      text-transform: uppercase;
    }
    .loader-num {
      font-family: var(--font-display);
      font-size: 64px;
      color: rgba(255,255,255,0.08);
      position: absolute;
      line-height: 1;
    }

    /* Nav */
    nav {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 100;
      padding: 28px 48px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      mix-blend-mode: difference;
    }
    .nav-logo {
      font-family: var(--font-display);
      font-size: 20px;
      letter-spacing: -0.5px;
      color: var(--white);
      text-decoration: none;
    }
    .nav-links {
      display: flex;
      gap: 36px;
      list-style: none;
    }
    .nav-links a {
      font-size: 12px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.5);
      text-decoration: none;
      transition: color 0.3s;
    }
    .nav-links a:hover { color: var(--white); }

    /* Scroll indicator */
    .scroll-indicator {
      position: fixed;
      right: 32px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 50;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .scroll-dots {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .scroll-dot {
      width: 4px; height: 4px;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      transition: all 0.3s ease;
      cursor: pointer;
    }
    .scroll-dot.active {
      background: var(--white);
      transform: scale(1.5);
    }

    /* Progress bar */
    .progress-bar {
      position: fixed;
      top: 0; left: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--blue), var(--purple));
      z-index: 200;
      transition: width 0.1s linear;
      box-shadow: 0 0 12px var(--blue);
    }

    /* Sections */
    section {
      min-height: 100vh;
      position: relative;
    }

    /* Hero */
    .hero {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .hero-content {
      position: relative;
      z-index: 10;
      text-align: center;
      pointer-events: none;
    }
    .hero-tag {
      display: inline-block;
      font-size: 11px;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: var(--blue);
      margin-bottom: 28px;
      opacity: 0;
      transform: translateY(20px);
      animation: fadeUp 0.8s 1.2s cubic-bezier(0.23,1,0.32,1) forwards;
    }
    .hero-title {
      font-family: var(--font-display);
      font-size: clamp(56px, 9vw, 140px);
      line-height: 0.9;
      letter-spacing: -4px;
      color: var(--white);
      margin-bottom: 32px;
    }
    .hero-title .line {
      display: block;
      overflow: hidden;
    }
    .hero-title .word {
      display: inline-block;
      opacity: 0;
      transform: translateY(100%) rotateX(-40deg);
      transform-origin: bottom;
    }
    .hero-title .word.animate {
      animation: revealWord 0.9s cubic-bezier(0.23,1,0.32,1) forwards;
    }
    .hero-title .word.italic { font-style: italic; color: rgba(240,238,234,0.5); }
    .hero-sub {
      font-size: 15px;
      letter-spacing: 0.5px;
      color: rgba(240,238,234,0.35);
      max-width: 380px;
      margin: 0 auto 48px;
      line-height: 1.7;
      opacity: 0;
      animation: fadeUp 0.8s 1.8s cubic-bezier(0.23,1,0.32,1) forwards;
    }
    .hero-cta {
      pointer-events: all;
      opacity: 0;
      animation: fadeUp 0.8s 2s cubic-bezier(0.23,1,0.32,1) forwards;
    }

    .btn-magnetic {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 16px 36px;
      border: 1px solid rgba(255,255,255,0.15);
      background: rgba(255,255,255,0.03);
      color: var(--white);
      font-family: var(--font-body);
      font-size: 12px;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      text-decoration: none;
      border-radius: 100px;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.23,1,0.32,1);
      backdrop-filter: blur(10px);
      position: relative;
      overflow: hidden;
    }
    .btn-magnetic::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(74,125,255,0.15), rgba(155,89,245,0.15));
      opacity: 0;
      transition: opacity 0.4s;
    }
    .btn-magnetic:hover::before { opacity: 1; }
    .btn-magnetic:hover {
      border-color: rgba(255,255,255,0.3);
      box-shadow: 0 0 40px rgba(74,125,255,0.2), 0 0 80px rgba(155,89,245,0.1);
      transform: translateY(-2px);
    }
    .btn-arrow {
      width: 20px; height: 1px;
      background: currentColor;
      position: relative;
      transition: width 0.3s ease;
    }
    .btn-arrow::after {
      content: '';
      position: absolute;
      right: 0; top: -3px;
      width: 6px; height: 6px;
      border-right: 1px solid currentColor;
      border-top: 1px solid currentColor;
      transform: rotate(45deg);
    }
    .btn-magnetic:hover .btn-arrow { width: 28px; }

    .hero-scroll {
      position: absolute;
      bottom: 48px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      opacity: 0;
      animation: fadeUp 0.8s 2.4s ease forwards;
    }
    .scroll-line {
      width: 1px;
      height: 60px;
      background: linear-gradient(to bottom, rgba(255,255,255,0.3), transparent);
      animation: scrollPulse 2s ease-in-out infinite;
    }
    .scroll-label {
      font-size: 10px;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.25);
    }

    /* About section */
    .about {
      background: var(--black);
      padding: 140px 8vw;
      display: flex;
      flex-direction: column;
      gap: 120px;
    }
    .about-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 40px;
    }
    .section-label {
      font-size: 11px;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: var(--purple);
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      opacity: 0.6;
      flex-shrink: 0;
    }
    .about-title {
      font-family: var(--font-display);
      font-size: clamp(40px, 6vw, 88px);
      line-height: 0.95;
      letter-spacing: -3px;
      flex: 1;
      max-width: 700px;
    }
    .about-title em { font-style: italic; color: rgba(240,238,234,0.4); }
    .about-body {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
      align-items: center;
    }
    .about-text p {
      font-size: 16px;
      line-height: 1.85;
      color: rgba(240,238,234,0.5);
      margin-bottom: 24px;
    }
    .about-text p strong { color: var(--white); font-weight: 500; }
    .about-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
    }
    .stat-card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.06);
      padding: 36px 28px;
      transition: all 0.4s ease;
      position: relative;
      overflow: hidden;
    }
    .stat-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, var(--glow-blue), var(--glow-purple));
      opacity: 0;
      transition: opacity 0.4s;
    }
    .stat-card:hover::before { opacity: 1; }
    .stat-card:hover { border-color: rgba(255,255,255,0.12); }
    .stat-num {
      font-family: var(--font-display);
      font-size: 52px;
      line-height: 1;
      letter-spacing: -2px;
      color: var(--white);
      margin-bottom: 8px;
    }
    .stat-num .stat-counter { color: var(--white); }
    .stat-label {
      font-size: 12px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.25);
    }

    /* Projects section */
    .projects {
      padding: 120px 0;
      background: var(--black);
      overflow: hidden;
    }
    .projects-header {
      padding: 0 8vw;
      margin-bottom: 80px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .projects-title {
      font-family: var(--font-display);
      font-size: clamp(36px, 5vw, 72px);
      letter-spacing: -3px;
      line-height: 0.95;
    }
    .projects-count {
      font-family: var(--font-display);
      font-size: 80px;
      color: rgba(255,255,255,0.05);
      letter-spacing: -4px;
      line-height: 1;
    }

    /* Horizontal scroll track */
    .projects-track-outer {
      overflow: hidden;
      cursor: grab;
      user-select: none;
    }
    .projects-track-outer:active { cursor: grabbing; }
    .projects-track {
      display: flex;
      gap: 24px;
      padding: 0 8vw;
      width: max-content;
      transition: transform 0.1s linear;
    }
    .project-card {
      width: min(480px, 80vw);
      flex-shrink: 0;
      position: relative;
      cursor: pointer;
      overflow: hidden;
      border-radius: 4px;
    }
    .project-thumb {
      width: 100%;
      aspect-ratio: 4/3;
      position: relative;
      overflow: hidden;
      background: #111;
    }
    .project-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .project-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(6,6,8,0.95) 0%, rgba(6,6,8,0.2) 50%, transparent 100%);
      opacity: 0;
      transition: opacity 0.5s ease;
    }
    .project-card:hover .project-overlay { opacity: 1; }
    .project-info {
      padding: 24px 4px 4px;
    }
    .project-num {
      font-size: 11px;
      letter-spacing: 3px;
      color: rgba(255,255,255,0.2);
      margin-bottom: 8px;
    }
    .project-name {
      font-family: var(--font-display);
      font-size: 26px;
      letter-spacing: -1px;
      color: var(--white);
      margin-bottom: 8px;
      transition: color 0.3s;
    }
    .project-card:hover .project-name { color: var(--blue); }
    .project-tags {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .tag {
      font-size: 10px;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 4px 10px;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 100px;
      color: rgba(255,255,255,0.3);
    }

    /* Project modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(6,6,8,0.95);
      z-index: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.5s ease;
      backdrop-filter: blur(20px);
    }
    .modal-overlay.open {
      opacity: 1;
      pointer-events: all;
    }
    .modal {
      width: min(900px, 90vw);
      max-height: 90vh;
      overflow-y: auto;
      transform: translateY(40px) scale(0.97);
      transition: all 0.5s cubic-bezier(0.23,1,0.32,1);
    }
    .modal-overlay.open .modal {
      transform: translateY(0) scale(1);
    }
    .modal-visual {
      width: 100%;
      aspect-ratio: 16/9;
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 40px;
    }
    .modal-content { padding: 0 8px; }
    .modal-title {
      font-family: var(--font-display);
      font-size: clamp(32px, 5vw, 60px);
      letter-spacing: -2px;
      margin-bottom: 20px;
    }
    .modal-desc {
      font-size: 15px;
      line-height: 1.8;
      color: rgba(240,238,234,0.45);
      margin-bottom: 32px;
      max-width: 600px;
    }
    .modal-close {
      position: absolute;
      top: 32px;
      right: 32px;
      width: 44px; height: 44px;
      border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.15);
      background: transparent;
      color: var(--white);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      transition: all 0.3s ease;
    }
    .modal-close:hover { background: rgba(255,255,255,0.1); }

    /* Skills section */
    .skills {
      padding: 120px 8vw;
      background: #080809;
      border-top: 1px solid rgba(255,255,255,0.04);
    }
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 2px;
      margin-top: 80px;
    }
    .skill-item {
      padding: 28px 20px;
      border: 1px solid rgba(255,255,255,0.05);
      font-size: 13px;
      letter-spacing: 1px;
      color: rgba(255,255,255,0.35);
      transition: all 0.35s ease;
      position: relative;
      overflow: hidden;
    }
    .skill-item::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0;
      width: 100%; height: 1px;
      background: linear-gradient(90deg, var(--blue), var(--purple));
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.4s ease;
    }
    .skill-item:hover::after { transform: scaleX(1); }
    .skill-item:hover {
      background: rgba(255,255,255,0.03);
      color: var(--white);
    }

    /* Contact */
    .contact {
      padding: 120px 8vw 80px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .contact::before {
      content: '';
      position: absolute;
      width: 600px; height: 600px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(74,125,255,0.08) 0%, transparent 70%);
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
    .contact-pre {
      font-size: 11px;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: var(--purple);
      opacity: 0.6;
      margin-bottom: 32px;
    }
    .contact-title {
      font-family: var(--font-display);
      font-size: clamp(48px, 8vw, 120px);
      letter-spacing: -4px;
      line-height: 0.9;
      margin-bottom: 52px;
    }
    .contact-email {
      font-family: var(--font-display);
      font-size: clamp(18px, 3vw, 28px);
      color: rgba(255,255,255,0.3);
      text-decoration: none;
      letter-spacing: -0.5px;
      transition: color 0.3s;
      display: inline-block;
      margin-bottom: 80px;
    }
    .contact-email:hover { color: var(--white); }

    /* Footer */
    footer {
      padding: 28px 8vw;
      border-top: 1px solid rgba(255,255,255,0.06);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    footer p {
      font-size: 12px;
      letter-spacing: 1px;
      color: rgba(255,255,255,0.2);
    }

    /* Noise overlay */
    .noise {
      position: fixed;
      inset: 0;
      z-index: 9998;
      pointer-events: none;
      opacity: 0.025;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
      background-size: 200px;
    }

    /* Marquee */
    .marquee-section {
      padding: 40px 0;
      border-top: 1px solid rgba(255,255,255,0.06);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      overflow: hidden;
      background: #070708;
    }
    .marquee-track {
      display: flex;
      gap: 80px;
      animation: marquee 25s linear infinite;
      width: max-content;
    }
    .marquee-item {
      font-family: var(--font-display);
      font-size: clamp(28px, 4vw, 48px);
      letter-spacing: -2px;
      color: rgba(255,255,255,0.08);
      flex-shrink: 0;
      white-space: nowrap;
      transition: color 0.3s;
    }
    .marquee-item:hover { color: rgba(255,255,255,0.2); }
    .marquee-dot {
      color: var(--purple);
      opacity: 0.5;
    }

    /* Mouse trail */
    .trail-dot {
      position: fixed;
      width: 6px; height: 6px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9990;
      transform: translate(-50%, -50%);
    }

    /* Reveal animation class */
    .reveal {
      opacity: 0;
      transform: translateY(40px);
      transition: opacity 0.9s cubic-bezier(0.23,1,0.32,1), transform 0.9s cubic-bezier(0.23,1,0.32,1);
    }
    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* Keyframes */
    @keyframes fadeUp {
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes revealWord {
      to { opacity: 1; transform: translateY(0) rotateX(0); }
    }
    @keyframes scrollPulse {
      0%, 100% { transform: scaleY(1); opacity: 0.3; }
      50% { transform: scaleY(0.6); opacity: 0.8; }
    }
    @keyframes marquee {
      from { transform: translateX(0); }
      to { transform: translateX(-50%); }
    }
    @keyframes floatOrb {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33% { transform: translateY(-20px) rotate(120deg); }
      66% { transform: translateY(10px) rotate(240deg); }
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.4; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.05); }
    }
    @keyframes countUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 768px) {
      nav { padding: 20px 24px; }
      .nav-links { display: none; }
      .about { padding: 80px 6vw; }
      .about-body { grid-template-columns: 1fr; gap: 48px; }
      .about-header { flex-direction: column; }
      .section-label { writing-mode: horizontal-tb; transform: none; }
      .projects-header { padding: 0 6vw; }
      .projects-track { padding: 0 6vw; }
      footer { flex-direction: column; gap: 16px; text-align: center; }
      .scroll-indicator { display: none; }
      .contact-title { letter-spacing: -2px; }
    }
  `}</style>
);

/* ============================================================
   PARTICLE SPHERE (Three.js Hero)
============================================================ */
function ParticleSphere({ containerRef }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = canvas.parentElement.offsetWidth;
    const H = canvas.parentElement.offsetHeight;
    canvas.width = W; canvas.height = H;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
    camera.position.z = 3.5;

    sceneRef.current = { renderer, scene, camera };

    // Create orb particles
    const COUNT = 6000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1 + (Math.random() - 0.5) * 0.25;

      pos[i*3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i*3 + 2] = r * Math.cos(phi);

      const t = Math.random();
      // Blue to purple gradient
      col[i*3]     = 0.29 + t * 0.38;  // R
      col[i*3 + 1] = 0.49 + t * 0.0;   // G
      col[i*3 + 2] = 1.0;               // B

      sizes[i] = Math.random() * 3 + 1;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: `
        attribute float aSize;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform vec2 uMouse;
        void main() {
          vColor = color;
          vec3 p = position;
          float wave = sin(p.x * 3.0 + uTime) * 0.04;
          wave += cos(p.y * 2.5 + uTime * 1.3) * 0.04;
          wave += sin(p.z * 2.0 + uTime * 0.7) * 0.04;
          p += normalize(p) * wave;
          // Mouse repulsion
          vec4 mvp = modelViewMatrix * vec4(p, 1.0);
          vec4 projected = projectionMatrix * mvp;
          vec2 screen = projected.xy / projected.w;
          float dist = length(screen - uMouse * 2.0);
          float repel = smoothstep(0.6, 0.0, dist) * 0.3;
          p += normalize(p) * repel;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (1.5 / -mvp.z);
          vAlpha = 0.6 + sin(uTime * 2.0 + p.x * 5.0) * 0.4;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float alpha = (1.0 - d) * vAlpha;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    });

    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // Inner glow sphere
    const glowGeo = new THREE.SphereGeometry(0.85, 32, 32);
    const glowMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform float uTime;
        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.5);
          vec3 blue = vec3(0.29, 0.49, 1.0);
          vec3 purple = vec3(0.61, 0.35, 0.96);
          vec3 col = mix(blue, purple, 0.5 + 0.5 * sin(uTime * 0.5));
          gl_FragColor = vec4(col * fresnel, fresnel * 0.25);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowSphere = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glowSphere);

    // Mouse tracking
    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;

    const onMouseMove = (e) => {
      mouseX = (e.clientX / W - 0.5) * 2;
      mouseY = -(e.clientY / H - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove);

    let t = 0;
    const animate = () => {
      t += 0.008;
      targetX += (mouseX - targetX) * 0.04;
      targetY += (mouseY - targetY) * 0.04;

      particles.rotation.y = t * 0.1 + targetX * 0.3;
      particles.rotation.x = targetY * 0.2;
      glowSphere.rotation.y = t * 0.05;

      mat.uniforms.uTime.value = t;
      mat.uniforms.uMouse.value.set(targetX, targetY);
      glowMat.uniforms.uTime.value = t;

      camera.position.x += (targetX * 0.3 - camera.position.x) * 0.05;
      camera.position.y += (targetY * 0.2 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      const w = canvas.parentElement.offsetWidth;
      const h = canvas.parentElement.offsetHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" style={{ position: 'absolute', inset: 0 }} />;
}

/* ============================================================
   PROJECT CANVAS (mini scene per card)
============================================================ */
function ProjectCanvas({ colors, index }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setClearColor(parseInt(colors[0].replace('#', ''), 16), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 4/3, 0.1, 100);
    camera.position.z = 2.5;

    const COUNT = 1200;
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      verts[i*3] = (Math.random()-0.5) * 4;
      verts[i*3+1] = (Math.random()-0.5) * 3;
      verts[i*3+2] = (Math.random()-0.5) * 2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.025,
      color: parseInt(colors[1].replace('#', ''), 16),
      transparent: true,
      opacity: 0.6,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    let t = index * 10;

    const resize = () => {
      const w = canvas.parentElement.offsetWidth;
      const h = canvas.parentElement.offsetHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const animate = () => {
      t += 0.005;
      pts.rotation.y = t * 0.3;
      pts.rotation.x = t * 0.1;
      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameRef.current);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="project-canvas" />;
}

/* ============================================================
   COUNTER COMPONENT
============================================================ */
function Counter({ target, suffix = "", duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = null;
        const step = (ts) => {
          if (!start) start = ts;
          const progress = Math.min((ts - start) / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          setCount(Math.floor(ease * target));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);

  return <span ref={ref} className="stat-counter">{count}{suffix}</span>;
}

/* ============================================================
   REVEAL WRAPPER
============================================================ */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setTimeout(() => {
          e.target.classList.add('visible');
        }, delay);
        obs.unobserve(e.target);
      }
    }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [delay]);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

/* ============================================================
   CUSTOM CURSOR
============================================================ */
function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const posRef = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const move = (e) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
    };

    let raf;
    const lerpRing = () => {
      ringPos.current.x += (posRef.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (posRef.current.y - ringPos.current.y) * 0.12;
      ring.style.left = ringPos.current.x + 'px';
      ring.style.top = ringPos.current.y + 'px';
      raf = requestAnimationFrame(lerpRing);
    };
    raf = requestAnimationFrame(lerpRing);

    const over = (e) => {
      if (e.target.closest('a, button, .project-card, .stat-card, .btn-magnetic')) setHovering(true);
    };
    const out = () => setHovering(false);
    const down = () => setClicking(true);
    const up = () => setClicking(false);

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    window.addEventListener('mouseout', out);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('mouseout', out);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, []);

  return (
    <div>
      <div className="cursor" style={{ position: 'fixed', left: 0, top: 0 }}>
        <div ref={dotRef} className="cursor-dot" style={{ position: 'fixed' }} />
        <div
          ref={ringRef}
          className={`cursor-ring ${hovering ? 'hovering' : ''} ${clicking ? 'clicking' : ''}`}
          style={{ position: 'fixed' }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   MOUSE TRAIL
============================================================ */
function MouseTrail() {
  const trailRef = useRef([]);

  useEffect(() => {
    const NUM = 12;
    const trail = [];
    for (let i = 0; i < NUM; i++) {
      const el = document.createElement('div');
      el.className = 'trail-dot';
      const t = i / NUM;
      el.style.background = `rgba(${Math.round(74 + t * 87)}, ${Math.round(125 - t * 90)}, ${Math.round(255 - t * 10)}, ${(1 - t) * 0.3})`;
      el.style.width = el.style.height = `${6 - t * 4}px`;
      document.body.appendChild(el);
      trail.push({ el, x: 0, y: 0 });
    }
    trailRef.current = trail;

    let mx = 0, my = 0;
    const onMove = (e) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener('mousemove', onMove);

    const animate = () => {
      let x = mx, y = my;
      trail.forEach((t, i) => {
        t.x += (x - t.x) * (1 - i * 0.06);
        t.y += (y - t.y) * (1 - i * 0.06);
        t.el.style.left = t.x + 'px';
        t.el.style.top = t.y + 'px';
        x = t.x; y = t.y;
      });
      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('mousemove', onMove);
      trail.forEach(t => t.el.remove());
    };
  }, []);

  return null;
}

/* ============================================================
   SCRAMBLE TEXT
============================================================ */
function ScrambleText({ text, trigger }) {
  const [display, setDisplay] = useState(text);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#';
  const frameRef = useRef(null);

  const scramble = useCallback(() => {
    let iteration = 0;
    clearInterval(frameRef.current);
    frameRef.current = setInterval(() => {
      setDisplay(
        text.split('').map((c, i) => {
          if (c === ' ') return ' ';
          if (i < iteration) return text[i];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('')
      );
      if (iteration >= text.length) clearInterval(frameRef.current);
      iteration += 0.5;
    }, 30);
  }, [text]);

  useEffect(() => {
    if (trigger) scramble();
  }, [trigger]);

  return <span>{display}</span>;
}

/* ============================================================
   PROJECT DATA
============================================================ */
const projects = [
  {
    num: '01',
    name: 'Luminara',
    desc: 'Immersive e-commerce experience for a luxury lighting brand. Full 3D product configurator with real-time ray tracing.',
    tags: ['WebGL', 'Three.js', 'Commerce'],
    colors: ['#0d0d14', '#5577ff'],
  },
  {
    num: '02',
    name: 'Morphic AI',
    desc: 'AI design tool featuring real-time generative art. Interactive canvas with machine learning integrations.',
    tags: ['AI', 'WebGL', 'React'],
    colors: ['#0d1014', '#55aaff'],
  },
  {
    num: '03',
    name: 'Vesper',
    desc: 'Dark luxury editorial platform. Custom CMS with cinematic scroll transitions and dynamic typography.',
    tags: ['Editorial', 'GSAP', 'Next.js'],
    colors: ['#110d14', '#9966ff'],
  },
  {
    num: '04',
    name: 'Kinetic',
    desc: 'Motion capture data visualization for a dance studio. WebXR performance with real-time skeletal rendering.',
    tags: ['WebXR', 'D3', 'Motion'],
    colors: ['#0d1410', '#44ddaa'],
  },
];

/* ============================================================
   MAIN APP
============================================================ */
export default function Portfolio() {
  const [loaded, setLoaded] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [titleVisible, setTitleVisible] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [modalProject, setModalProject] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrambleTrigger, setScrambleTrigger] = useState(false);
  const heroRef = useRef(null);
  const trackRef = useRef(null);
  const isDragging = useRef(false);
  const dragStart = useRef(0);
  const trackOffset = useRef(0);
  const currentOffset = useRef(0);

  // Loader
  useEffect(() => {
    let pct = 0;
    const interval = setInterval(() => {
      pct += Math.random() * 15;
      if (pct >= 100) {
        pct = 100;
        setLoadPct(100);
        clearInterval(interval);
        setTimeout(() => {
          setLoaded(true);
          setTimeout(() => setTitleVisible(true), 300);
        }, 500);
      } else {
        setLoadPct(Math.floor(pct));
      }
    }, 80);
    return () => clearInterval(interval);
  }, []);

  // Scroll progress
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress((window.scrollY / h) * 100);
      const sections = document.querySelectorAll('section[data-index]');
      sections.forEach((s, i) => {
        const rect = s.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
          setActiveSection(i);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Drag scroll for project track
  const onDragStart = useCallback((e) => {
    isDragging.current = true;
    dragStart.current = e.type === 'mousedown' ? e.clientX : e.touches[0].clientX;
    trackOffset.current = currentOffset.current;
  }, []);

  const onDragMove = useCallback((e) => {
    if (!isDragging.current || !trackRef.current) return;
    const x = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX;
    const dx = x - dragStart.current;
    const max = -(trackRef.current.scrollWidth - window.innerWidth + 80);
    const newOffset = Math.max(max, Math.min(0, trackOffset.current + dx));
    currentOffset.current = newOffset;
    trackRef.current.style.transform = `translateX(${newOffset}px)`;
  }, []);

  const onDragEnd = useCallback(() => {
    isDragging.current = false;
  }, []);

  const sections = ['Home', 'About', 'Work', 'Skills', 'Contact'];

  if (!loaded) {
    return (
      <div>
        <GlobalStyles />
        <div className="loader">
          <div className="loader-num">{loadPct}</div>
          <div className="loader-bar-track">
            <div className="loader-bar" style={{ width: `${loadPct}%` }} />
          </div>
          <div className="loader-text">Loading Experience</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--black)', minHeight: '100vh', opacity: loaded ? 1 : 0, transition: 'opacity 0.6s ease' }}>
      <GlobalStyles />
      <Cursor />
      <MouseTrail />
      <div className="noise" />

      {/* Progress bar */}
      <div className="progress-bar" style={{ width: `${scrollProgress}%` }} />

      {/* Nav */}
      <nav>
        <a href="#" className="nav-logo">Studio.</a>
        <ul className="nav-links">
          {['Work', 'About', 'Skills', 'Contact'].map(l => (
            <li key={l}><a href={`#${l.toLowerCase()}`}>{l}</a></li>
          ))}
        </ul>
      </nav>

      {/* Scroll indicator */}
      <div className="scroll-indicator">
        <div className="scroll-dots">
          {sections.map((_, i) => (
            <div key={i} className={`scroll-dot ${activeSection === i ? 'active' : ''}`} />
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section className="hero" data-index="0" ref={heroRef}>
        <ParticleSphere />

        {/* Vignette */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1,
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(6,6,8,0.7) 100%)',
          pointerEvents: 'none',
        }} />

        <div className="hero-content" style={{ position: 'relative', zIndex: 5 }}>
          <div className="hero-tag">Creative Developer &amp; 3D Artist</div>
          <h1 className="hero-title">
            <span className="line">
              <span className={`word ${titleVisible ? 'animate' : ''}`} style={{ animationDelay: '0s' }}>
                Crafting
              </span>
            </span>
            <span className="line">
              <span className={`word italic ${titleVisible ? 'animate' : ''}`} style={{ animationDelay: '0.12s' }}>
                Digital
              </span>
            </span>
            <span className="line">
              <span className={`word ${titleVisible ? 'animate' : ''}`} style={{ animationDelay: '0.24s' }}>
                Worlds
              </span>
            </span>
          </h1>
          <p className="hero-sub">
            Interactive experiences where technology meets artistry.
            Built at the edge of what's possible on the web.
          </p>
          <div className="hero-cta">
            <button
              className="btn-magnetic"
              onMouseEnter={() => setScrambleTrigger(t => !t)}
              onClick={() => document.getElementById('work').scrollIntoView({ behavior: 'smooth' })}
            >
              <ScrambleText text="VIEW WORK" trigger={scrambleTrigger} />
              <span className="btn-arrow" />
            </button>
          </div>
        </div>

        <div className="hero-scroll">
          <div className="scroll-line" />
          <span className="scroll-label">Scroll</span>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="marquee-section">
        <div className="marquee-track">
          {['Three.js', 'React', 'WebGL', 'GSAP', 'GLSL Shaders', 'Next.js', 'Motion Design', 'Creative Dev', 'Three.js', 'React', 'WebGL', 'GSAP', 'GLSL Shaders', 'Next.js', 'Motion Design', 'Creative Dev'].map((item, i) => (
            <span key={i} className="marquee-item">
              {item} <span className="marquee-dot">●</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── ABOUT ── */}
      <section className="about" id="about" data-index="1">
        <div className="about-header">
          <span className="section-label">About</span>
          <Reveal>
            <h2 className="about-title">
              Building at the<br />
              intersection of <em>art</em><br />
              and engineering.
            </h2>
          </Reveal>
        </div>

        <div className="about-body">
          <Reveal delay={100}>
            <div className="about-text">
              <p>
                <strong>I'm a creative developer</strong> obsessed with building web experiences
                that blur the line between design and technology. Every pixel is intentional.
                Every interaction, considered.
              </p>
              <p>
                With expertise spanning interactive 3D, motion design, and frontend architecture,
                I help brands create digital moments that are genuinely <strong>unforgettable</strong>.
              </p>
              <p style={{ marginBottom: 0 }}>
                Currently open for select projects — if you're building something
                extraordinary, let's talk.
              </p>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="about-stats">
              {[
                { num: 48, suffix: '+', label: 'Projects Shipped' },
                { num: 7, suffix: 'y', label: 'Experience' },
                { num: 32, suffix: '+', label: 'Happy Clients' },
                { num: 99, suffix: '%', label: 'Satisfaction' },
              ].map((s, i) => (
                <div key={i} className="stat-card">
                  <div className="stat-num">
                    <Counter target={s.num} suffix={s.suffix} />
                  </div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section className="projects" id="work" data-index="2">
        <div className="projects-header">
          <Reveal>
            <h2 className="projects-title">Selected<br /><em style={{ fontStyle: 'italic', color: 'rgba(240,238,234,0.35)', fontFamily: 'var(--font-display)' }}>Work</em></h2>
          </Reveal>
          <span className="projects-count">0{projects.length}</span>
        </div>

        <div
          className="projects-track-outer"
          onMouseDown={onDragStart}
          onMouseMove={onDragMove}
          onMouseUp={onDragEnd}
          onMouseLeave={onDragEnd}
          onTouchStart={onDragStart}
          onTouchMove={onDragMove}
          onTouchEnd={onDragEnd}
        >
          <div className="projects-track" ref={trackRef}>
            {projects.map((p, i) => (
              <div key={i} className="project-card" onClick={() => setModalProject(p)}>
                <div className="project-thumb">
                  <ProjectCanvas colors={p.colors} index={i} />
                  <div className="project-overlay" />
                </div>
                <div className="project-info">
                  <div className="project-num">{p.num}</div>
                  <div className="project-name">{p.name}</div>
                  <div className="project-tags">
                    {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '24px 8vw 0', opacity: 0.3 }}>
          <p style={{ fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase' }}>
            ← Drag to explore
          </p>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section className="skills" id="skills" data-index="3">
        <Reveal>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 24 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 5vw, 72px)', letterSpacing: '-3px', lineHeight: 0.95 }}>
              Tools &amp;<br /><em style={{ fontStyle: 'italic', color: 'rgba(240,238,234,0.35)' }}>Craft</em>
            </h2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.3)', maxWidth: 300, lineHeight: 1.7 }}>
              A curated toolkit built up over years of shipping products at the edge of what the web can do.
            </p>
          </div>
        </Reveal>
        <div className="skills-grid">
          {[
            'Three.js', 'React / Next.js', 'GLSL Shaders', 'WebGL', 'GSAP',
            'Framer Motion', 'TypeScript', 'Node.js', 'WebXR', 'Blender',
            'React Three Fiber', 'TailwindCSS', 'D3.js', 'Figma', 'Cinema 4D',
            'After Effects', 'Vercel', 'GraphQL', 'Lenis', 'Vite',
          ].map((s, i) => (
            <Reveal key={s} delay={i * 30}>
              <div className="skill-item">{s}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="contact" id="contact" data-index="4">
        <Reveal>
          <div className="contact-pre">Let's create something</div>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="contact-title">
            Let's<br />
            <em style={{ fontStyle: 'italic', color: 'rgba(240,238,234,0.25)', fontFamily: 'var(--font-display)' }}>Talk.</em>
          </h2>
        </Reveal>
        <Reveal delay={200}>
          <a href="mailto:hello@studio.dev" className="contact-email">
            hello@studio.dev
          </a>
        </Reveal>
        <Reveal delay={300}>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Twitter', 'GitHub', 'Dribbble', 'LinkedIn'].map(s => (
              <a
                key={s}
                href="#"
                style={{
                  padding: '10px 20px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '100px',
                  fontSize: 12,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.3)',
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => {
                  e.target.style.color = 'rgba(255,255,255,0.8)';
                  e.target.style.borderColor = 'rgba(255,255,255,0.25)';
                  e.target.style.background = 'rgba(255,255,255,0.05)';
                }}
                onMouseLeave={e => {
                  e.target.style.color = 'rgba(255,255,255,0.3)';
                  e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                  e.target.style.background = 'transparent';
                }}
              >{s}</a>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <footer>
        <p>© 2025 Studio — All rights reserved</p>
        <p style={{ color: 'var(--purple)', opacity: 0.5 }}>Crafted with precision &amp; curiosity</p>
      </footer>

      {/* ── PROJECT MODAL ── */}
      <div
        className={`modal-overlay ${modalProject ? 'open' : ''}`}
        onClick={(e) => e.target === e.currentTarget && setModalProject(null)}
      >
        {modalProject && (
          <div className="modal" style={{ position: 'relative' }}>
            <button className="modal-close" onClick={() => setModalProject(null)}>✕</button>
            <div className="modal-visual">
              <ProjectCanvas colors={modalProject.colors} index={projects.indexOf(modalProject)} />
            </div>
            <div className="modal-content">
              <div style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 12 }}>
                Project {modalProject.num}
              </div>
              <h3 className="modal-title">{modalProject.name}</h3>
              <p className="modal-desc">{modalProject.desc}</p>
              <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
                {modalProject.tags.map(t => <span key={t} className="tag">{t}</span>)}
              </div>
              <button className="btn-magnetic" style={{ marginBottom: 8 }}>
                View Case Study <span className="btn-arrow" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
