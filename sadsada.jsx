import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

const COLORS = {
  bg: "#080810",
  blue: "#00D4FF",
  violet: "#8B5CF6",
  green: "#00FF88",
  pink: "#FF2D78",
  white: "#E8EAFF",
  glass: "rgba(255,255,255,0.04)",
  glassBorder: "rgba(0,212,255,0.18)",
};

const ENGINEER = {
  name: "ALEX CHEN",
  title: "Software Engineer",
  tagline: "Architect of Systems",
  bio: "I don't just write code — I engineer experiences that sit at the intersection of human intuition and machine precision. Five years building products at scale, from zero to millions.",
  email: "alex@systemsarchitect.io",
  github: "github.com/alexchen",
  linkedin: "linkedin.com/in/alexchen",
};

const PROJECTS = [
  {
    id: 1,
    name: "NEXUS ENGINE",
    category: "DISTRIBUTED SYSTEMS",
    desc: "Real-time event processing pipeline handling 50M+ events/day with sub-millisecond latency",
    metrics: [{ label: "Events/Day", value: "50M+" }, { label: "Latency", value: "<1ms" }, { label: "Uptime", value: "99.99%" }],
    tech: ["Go", "Kafka", "gRPC", "Redis"],
    color: "#00D4FF",
    accent: "#0066FF",
  },
  {
    id: 2,
    name: "AURORA AI",
    category: "MACHINE LEARNING",
    desc: "ML inference platform with dynamic model serving, A/B routing, and real-time feature computation",
    metrics: [{ label: "Models Served", value: "200+" }, { label: "Requests/s", value: "10K" }, { label: "Accuracy", value: "97.3%" }],
    tech: ["Python", "PyTorch", "FastAPI", "K8s"],
    color: "#8B5CF6",
    accent: "#6D28D9",
  },
  {
    id: 3,
    name: "ORBITAL DB",
    category: "DATABASE ENGINEERING",
    desc: "Distributed time-series database with adaptive compression achieving 40x storage reduction",
    metrics: [{ label: "Compression", value: "40x" }, { label: "Write Speed", value: "2GB/s" }, { label: "Nodes", value: "1000+" }],
    tech: ["Rust", "RocksDB", "Raft", "Protocol Buffers"],
    color: "#00FF88",
    accent: "#00994D",
  },
  {
    id: 4,
    name: "PHANTOM MESH",
    category: "INFRASTRUCTURE",
    desc: "Zero-trust service mesh enabling encrypted pod-to-pod communication at cloud scale",
    metrics: [{ label: "Throughput", value: "100Gbps" }, { label: "Encryption", value: "AES-256" }, { label: "Latency Overhead", value: "<0.1ms" }],
    tech: ["C++", "eBPF", "WASM", "Envoy"],
    color: "#FF2D78",
    accent: "#CC0055",
  },
];

const SKILLS = [
  { name: "Systems Architecture", level: 96 },
  { name: "Distributed Computing", level: 92 },
  { name: "Machine Learning", level: 85 },
  { name: "Frontend Engineering", level: 88 },
  { name: "DevOps & Cloud", level: 90 },
  { name: "Database Design", level: 87 },
];

const TECH_STACK = [
  "Go", "Rust", "Python", "TypeScript", "C++", "Java",
  "React", "Three.js", "gRPC", "Kafka", "Kubernetes",
  "PostgreSQL", "Redis", "Elasticsearch", "Terraform", "WASM"
];

const TIMELINE = [
  { year: "2024", title: "Principal Engineer", org: "NovaTech Systems", desc: "Leading distributed infrastructure team of 12" },
  { year: "2023", title: "Staff Engineer", org: "DataStream Inc", desc: "Architected ML platform serving 200+ models" },
  { year: "2021", title: "Senior Engineer", org: "CloudCore", desc: "Built real-time analytics engine, 50M events/day" },
  { year: "2019", title: "Software Engineer", org: "StartupX", desc: "Full-stack product development, 0 to 1M users" },
  { year: "2018", title: "CS Graduate", org: "MIT", desc: "Computer Science & Mathematics, Magna Cum Laude" },
];

/* ─── PARTICLE CANVAS ────────────────────────────────────────────── */
function ParticleCanvas({ mouseRef }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.z = 28;

    // Particles
    const COUNT = 1200;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);

    const palette = [
      new THREE.Color("#00D4FF"),
      new THREE.Color("#8B5CF6"),
      new THREE.Color("#00FF88"),
      new THREE.Color("#E8EAFF"),
    ];

    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 8 + Math.random() * 14;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi) - 5;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Connection lines
    const linePositions = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = positions[i * 3] - positions[j * 3];
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 3.5 && linePositions.length < 18000) {
          linePositions.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
          linePositions.push(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linePositions), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00D4FF, transparent: true, opacity: 0.08 });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lineSegments);

    // Ambient glow sphere
    const glowGeo = new THREE.SphereGeometry(6, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x8B5CF6, transparent: true, opacity: 0.04, side: THREE.BackSide });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glowMesh);

    let animId;
    let t = 0;

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.003;

      const mx = (mouseRef.current.x / window.innerWidth - 0.5) * 2;
      const my = -(mouseRef.current.y / window.innerHeight - 0.5) * 2;

      points.rotation.y = t * 0.12 + mx * 0.15;
      points.rotation.x = Math.sin(t * 0.07) * 0.2 + my * 0.08;
      lineSegments.rotation.copy(points.rotation);
      glowMesh.rotation.copy(points.rotation);

      mat.opacity = 0.65 + Math.sin(t * 2) * 0.1;
      renderer.render(scene, camera);
    };
    animate();

    stateRef.current = { renderer, animId };

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100vw", height: "100vh",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}

/* ─── CURSOR ──────────────────────────────────────────────────────── */
function MagneticCursor({ mouseRef }) {
  const cursorRef = useRef(null);
  const trailRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });
  const trailPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      trailPosRef.current.x += (mouseRef.current.x - trailPosRef.current.x) * 0.12;
      trailPosRef.current.y += (mouseRef.current.y - trailPosRef.current.y) * 0.12;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${mouseRef.current.x - 8}px, ${mouseRef.current.y - 8}px)`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate(${trailPosRef.current.x - 20}px, ${trailPosRef.current.y - 20}px)`;
      }
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <>
      <div ref={cursorRef} style={{
        position: "fixed", top: 0, left: 0, width: 16, height: 16,
        borderRadius: "50%", background: COLORS.blue,
        zIndex: 9999, pointerEvents: "none",
        boxShadow: `0 0 10px ${COLORS.blue}, 0 0 20px ${COLORS.blue}`,
        transition: "background 0.2s",
      }} />
      <div ref={trailRef} style={{
        position: "fixed", top: 0, left: 0, width: 40, height: 40,
        borderRadius: "50%", border: `1px solid ${COLORS.blue}`,
        zIndex: 9998, pointerEvents: "none", opacity: 0.4,
      }} />
    </>
  );
}

/* ─── GLASS PANEL ─────────────────────────────────────────────────── */
function GlassPanel({ children, style = {}, glow = COLORS.blue, className = "" }) {
  return (
    <div style={{
      background: "rgba(8, 8, 20, 0.65)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: `1px solid ${glow}33`,
      borderRadius: 16,
      boxShadow: `0 0 30px ${glow}11, inset 0 1px 0 rgba(255,255,255,0.06)`,
      ...style,
    }} className={className}>
      {children}
    </div>
  );
}

/* ─── ANIMATED NUMBER ────────────────────────────────────────────── */
function AnimatedNumber({ target, suffix = "", duration = 1500 }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const animated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !animated.current) {
        animated.current = true;
        const numTarget = parseFloat(target.replace(/[^0-9.]/g, "")) || 0;
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.floor(eased * numTarget));
          if (progress < 1) requestAnimationFrame(tick);
        };
        tick();
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  const displaySuffix = target.replace(/[0-9.]/g, "").replace(/\d/g, "") || suffix;
  return <span ref={ref}>{value}{displaySuffix}</span>;
}

/* ─── SECTION OBSERVER ────────────────────────────────────────────── */
function RevealSection({ children, delay = 0, style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.97)",
      transition: `opacity 0.9s ease ${delay}ms, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ─── HERO SECTION ────────────────────────────────────────────────── */
function HeroSection() {
  const [scrolled, setScrolled] = useState(0);
  const [phase, setPhase] = useState(0);
  const titleRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setPhase(1), 300);
    setTimeout(() => setPhase(2), 1200);
    setTimeout(() => setPhase(3), 2000);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const parallax = scrolled * 0.4;

  return (
    <section style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      position: "relative", zIndex: 1, textAlign: "center",
      padding: "0 24px",
    }}>
      <div style={{ transform: `translateY(${parallax}px)`, transition: "transform 0.1s linear" }}>
        {/* Status indicator */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "rgba(0,212,255,0.08)", border: `1px solid ${COLORS.blue}33`,
          borderRadius: 100, padding: "6px 16px", marginBottom: 32,
          opacity: phase >= 1 ? 1 : 0, transform: phase >= 1 ? "translateY(0)" : "translateY(-20px)",
          transition: "all 0.8s cubic-bezier(0.16,1,0.3,1)",
        }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: COLORS.green, boxShadow: `0 0 8px ${COLORS.green}`, display: "block", animation: "pulse 2s infinite" }} />
          <span style={{ color: COLORS.green, fontSize: 11, fontFamily: "'Space Mono', monospace", letterSpacing: "0.15em", fontWeight: 600 }}>AVAILABLE FOR NEW MISSIONS</span>
        </div>

        {/* Main title */}
        <div style={{
          opacity: phase >= 1 ? 1 : 0,
          transform: phase >= 1 ? "translateY(0)" : "translateY(60px)",
          transition: "all 1s cubic-bezier(0.16,1,0.3,1) 0.2s",
        }}>
          <h1 style={{
            fontFamily: "'Orbitron', 'Space Grotesk', sans-serif",
            fontSize: "clamp(52px, 10vw, 128px)",
            fontWeight: 900, letterSpacing: "-0.02em",
            lineHeight: 0.95, margin: "0 0 8px",
            background: `linear-gradient(135deg, ${COLORS.white} 0%, ${COLORS.blue} 50%, ${COLORS.violet} 100%)`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "none",
            filter: "drop-shadow(0 0 30px rgba(0,212,255,0.3))",
          }}>
            {ENGINEER.name.split("").map((char, i) => (
              <span key={i} style={{
                display: "inline-block",
                opacity: phase >= 2 ? 1 : 0,
                transform: phase >= 2 ? "translateY(0)" : "translateY(40px)",
                transition: `opacity 0.6s ease ${i * 40}ms, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${i * 40}ms`,
              }}>
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h1>
        </div>

        {/* Architect line */}
        <div style={{
          opacity: phase >= 2 ? 1 : 0,
          transform: phase >= 2 ? "translateY(0)" : "translateY(30px)",
          transition: "all 1s cubic-bezier(0.16,1,0.3,1) 0.8s",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, margin: "16px 0 24px" }}>
            <div style={{ height: 1, width: 60, background: `linear-gradient(to right, transparent, ${COLORS.blue})` }} />
            <span style={{
              fontFamily: "'Space Mono', monospace", fontSize: 13,
              color: COLORS.blue, letterSpacing: "0.3em", textTransform: "uppercase",
            }}>
              {ENGINEER.tagline}
            </span>
            <div style={{ height: 1, width: 60, background: `linear-gradient(to left, transparent, ${COLORS.blue})` }} />
          </div>
        </div>

        {/* Bio */}
        <div style={{
          opacity: phase >= 3 ? 1 : 0,
          transform: phase >= 3 ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.9s cubic-bezier(0.16,1,0.3,1)",
        }}>
          <p style={{
            maxWidth: 560, margin: "0 auto 40px",
            color: "rgba(232,234,255,0.6)", fontSize: 16, lineHeight: 1.7,
            fontFamily: "'DM Sans', system-ui, sans-serif",
          }}>
            {ENGINEER.bio}
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button style={{
              padding: "14px 32px",
              background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.violet})`,
              border: "none", borderRadius: 8, cursor: "pointer",
              color: "#fff", fontFamily: "'Space Mono', monospace",
              fontSize: 12, letterSpacing: "0.2em", fontWeight: 700,
              textTransform: "uppercase",
              boxShadow: `0 0 30px ${COLORS.blue}44`,
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={e => { e.target.style.transform = "scale(1.05)"; e.target.style.boxShadow = `0 0 50px ${COLORS.blue}66`; }}
            onMouseLeave={e => { e.target.style.transform = "scale(1)"; e.target.style.boxShadow = `0 0 30px ${COLORS.blue}44`; }}
            onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}>
              View Projects
            </button>
            <button style={{
              padding: "14px 32px",
              background: "transparent", border: `1px solid ${COLORS.blue}55`,
              borderRadius: 8, cursor: "pointer", color: COLORS.blue,
              fontFamily: "'Space Mono', monospace", fontSize: 12,
              letterSpacing: "0.2em", fontWeight: 700, textTransform: "uppercase",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.background = `${COLORS.blue}11`; e.target.style.borderColor = COLORS.blue; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.borderColor = `${COLORS.blue}55`; }}
            onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
              Contact
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        opacity: phase >= 3 ? 0.5 : 0, transition: "opacity 1s ease 1s",
        animation: "float 2s ease-in-out infinite",
      }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, letterSpacing: "0.2em", color: COLORS.blue }}>SCROLL</span>
        <div style={{ width: 1, height: 40, background: `linear-gradient(to bottom, ${COLORS.blue}, transparent)` }} />
      </div>
    </section>
  );
}

/* ─── ABOUT SECTION ───────────────────────────────────────────────── */
function AboutSection() {
  return (
    <section id="about" style={{ minHeight: "100vh", padding: "120px 24px", position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
      <RevealSection>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 64 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.blue, letterSpacing: "0.3em" }}>01 — ABOUT</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${COLORS.blue}44, transparent)` }} />
        </div>
      </RevealSection>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        {/* Philosophy card */}
        <RevealSection delay={100} style={{ gridColumn: "span 1" }}>
          <GlassPanel style={{ padding: 36, height: "100%" }}>
            <div style={{ color: COLORS.blue, marginBottom: 12, fontFamily: "'Space Mono', monospace", fontSize: 11, letterSpacing: "0.2em" }}>ENGINEERING PHILOSOPHY</div>
            <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 28, fontWeight: 800, color: COLORS.white, margin: "0 0 20px", lineHeight: 1.2 }}>
              Systems thinking meets artistic precision
            </h2>
            <p style={{ color: "rgba(232,234,255,0.55)", fontSize: 15, lineHeight: 1.8 }}>
              Every system I build is a reflection of intent. I obsess over the invisible — latency, throughput, failure modes — because the best engineering is felt, not seen.
            </p>
            <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
              {["Distributed", "Real-time", "Resilient", "Elegant"].map(tag => (
                <span key={tag} style={{ padding: "4px 12px", borderRadius: 4, border: `1px solid ${COLORS.violet}44`, color: COLORS.violet, fontSize: 11, fontFamily: "'Space Mono', monospace" }}>{tag}</span>
              ))}
            </div>
          </GlassPanel>
        </RevealSection>

        {/* Stats grid */}
        <RevealSection delay={200}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[
              { label: "Years Experience", value: "6+", icon: "◈", color: COLORS.blue },
              { label: "Systems Built", value: "40+", icon: "⬡", color: COLORS.violet },
              { label: "Engineers Mentored", value: "15+", icon: "◉", color: COLORS.green },
              { label: "Countries Deployed", value: "30+", icon: "◎", color: COLORS.pink },
            ].map(stat => (
              <GlassPanel key={stat.label} glow={stat.color} style={{ padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 22, marginBottom: 8, color: stat.color }}>{stat.icon}</div>
                <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 32, fontWeight: 900, color: stat.color, lineHeight: 1 }}>
                  <AnimatedNumber target={stat.value} />
                </div>
                <div style={{ fontSize: 11, color: "rgba(232,234,255,0.4)", marginTop: 6, fontFamily: "'Space Mono', monospace", letterSpacing: "0.1em" }}>{stat.label}</div>
              </GlassPanel>
            ))}
          </div>
        </RevealSection>

        {/* Skills */}
        <RevealSection delay={300} style={{ gridColumn: "1 / -1" }}>
          <GlassPanel style={{ padding: 36 }}>
            <div style={{ color: COLORS.violet, marginBottom: 28, fontFamily: "'Space Mono', monospace", fontSize: 11, letterSpacing: "0.2em" }}>CAPABILITY MATRIX</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
              {SKILLS.map((skill, i) => (
                <SkillBar key={skill.name} skill={skill} delay={i * 80} />
              ))}
            </div>
          </GlassPanel>
        </RevealSection>
      </div>
    </section>
  );
}

function SkillBar({ skill, delay }) {
  const [width, setWidth] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setTimeout(() => setWidth(skill.level), delay);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [skill.level, delay]);

  return (
    <div ref={ref}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: COLORS.white, fontFamily: "'DM Sans', sans-serif" }}>{skill.name}</span>
        <span style={{ fontSize: 12, color: COLORS.blue, fontFamily: "'Space Mono', monospace" }}>{skill.level}%</span>
      </div>
      <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${width}%`,
          background: `linear-gradient(to right, ${COLORS.blue}, ${COLORS.violet})`,
          borderRadius: 3, transition: "width 1.2s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: `0 0 8px ${COLORS.blue}`,
        }} />
      </div>
    </div>
  );
}

/* ─── PROJECTS SECTION ────────────────────────────────────────────── */
function ProjectsSection() {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <section id="projects" style={{ minHeight: "100vh", padding: "120px 24px", position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
      <RevealSection>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 64 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.blue, letterSpacing: "0.3em" }}>02 — MISSION ARCHIVE</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${COLORS.blue}44, transparent)` }} />
        </div>
      </RevealSection>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        {PROJECTS.map((project, i) => (
          <RevealSection key={project.id} delay={i * 120}>
            <ProjectCard project={project} onOpen={() => setActiveProject(project)} />
          </RevealSection>
        ))}
      </div>

      {activeProject && (
        <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
    </section>
  );
}

function ProjectCard({ project, onOpen }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onOpen}
      style={{
        background: "rgba(8, 8, 20, 0.7)",
        backdropFilter: "blur(20px)",
        border: `1px solid ${hovered ? project.color : project.color + "33"}`,
        borderRadius: 16,
        padding: 28,
        cursor: "pointer",
        transform: hovered ? "translateY(-6px) scale(1.02)" : "translateY(0) scale(1)",
        transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
        boxShadow: hovered ? `0 20px 60px ${project.color}22, 0 0 0 1px ${project.color}33` : "0 4px 20px rgba(0,0,0,0.3)",
        position: "relative", overflow: "hidden",
      }}
    >
      {/* Top glow */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(to right, transparent, ${project.color}, transparent)`,
        opacity: hovered ? 1 : 0.3,
        transition: "opacity 0.3s",
      }} />

      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span style={{ fontSize: 10, fontFamily: "'Space Mono', monospace", color: project.color, letterSpacing: "0.2em" }}>{project.category}</span>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `${project.color}22`, border: `1px solid ${project.color}44`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: project.color, fontSize: 14, fontWeight: 700,
          }}>
            {String(project.id).padStart(2, "0")}
          </div>
        </div>
        <h3 style={{
          fontFamily: "'Orbitron', sans-serif", fontSize: 22, fontWeight: 900,
          color: COLORS.white, margin: "12px 0 10px", letterSpacing: "0.04em",
        }}>{project.name}</h3>
        <p style={{ fontSize: 13, color: "rgba(232,234,255,0.5)", lineHeight: 1.7 }}>{project.desc}</p>
      </div>

      {/* Metrics */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {project.metrics.map(m => (
          <div key={m.label} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 16, fontWeight: 700, color: project.color }}>
              <AnimatedNumber target={m.value} />
            </div>
            <div style={{ fontSize: 9, color: "rgba(232,234,255,0.35)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em", marginTop: 3 }}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {project.tech.map(t => (
          <span key={t} style={{
            padding: "3px 10px", borderRadius: 4,
            background: `${project.color}11`, border: `1px solid ${project.color}33`,
            fontSize: 10, color: project.color, fontFamily: "'Space Mono', monospace",
          }}>{t}</span>
        ))}
      </div>

      <div style={{
        marginTop: 20, display: "flex", alignItems: "center", gap: 6,
        color: project.color, fontSize: 11, fontFamily: "'Space Mono', monospace",
        opacity: hovered ? 1 : 0, transition: "opacity 0.3s",
      }}>
        <span>VIEW MISSION</span>
        <span style={{ fontSize: 14 }}>→</span>
      </div>
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 400);
  };

  return (
    <div
      onClick={handleClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, opacity: visible ? 1 : 0, transition: "opacity 0.4s",
      }}>
      <GlassPanel
        glow={project.color}
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: 640, width: "100%", padding: 48, position: "relative",
          transform: visible ? "scale(1) translateY(0)" : "scale(0.9) translateY(20px)",
          transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: `0 0 80px ${project.color}22, 0 40px 80px rgba(0,0,0,0.5)`,
        }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(to right, transparent, ${project.color}, transparent)`, borderRadius: "16px 16px 0 0" }} />

        <button onClick={handleClose} style={{
          position: "absolute", top: 20, right: 20,
          background: "rgba(255,255,255,0.05)", border: `1px solid rgba(255,255,255,0.1)`,
          color: "rgba(255,255,255,0.6)", width: 32, height: 32, borderRadius: 8,
          cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
        }}>×</button>

        <span style={{ fontSize: 10, fontFamily: "'Space Mono', monospace", color: project.color, letterSpacing: "0.3em" }}>{project.category}</span>
        <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 36, fontWeight: 900, color: COLORS.white, margin: "12px 0 20px" }}>{project.name}</h2>
        <p style={{ color: "rgba(232,234,255,0.65)", fontSize: 15, lineHeight: 1.8, marginBottom: 32 }}>{project.desc}</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
          {project.metrics.map(m => (
            <GlassPanel key={m.label} glow={project.color} style={{ padding: "20px 16px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 24, fontWeight: 900, color: project.color }}>{m.value}</div>
              <div style={{ fontSize: 10, color: "rgba(232,234,255,0.4)", fontFamily: "'Space Mono', monospace", marginTop: 4 }}>{m.label}</div>
            </GlassPanel>
          ))}
        </div>

        <div>
          <div style={{ fontSize: 10, color: "rgba(232,234,255,0.35)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.2em", marginBottom: 12 }}>TECH STACK</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {project.tech.map(t => (
              <span key={t} style={{
                padding: "8px 16px", borderRadius: 8,
                background: `${project.color}15`, border: `1px solid ${project.color}44`,
                fontSize: 13, color: project.color, fontFamily: "'Space Mono', monospace",
              }}>{t}</span>
            ))}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ─── TECH STACK SECTION ──────────────────────────────────────────── */
function TechStackSection() {
  const [rotation, setRotation] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let frame;
    let t = 0;
    const animate = () => {
      t += 0.004;
      setRotation(t);
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, []);

  const getOrbitPosition = (index, total, radiusX, radiusY, rotOffset = 0) => {
    const angle = (index / total) * Math.PI * 2 + rotation + rotOffset;
    const x = Math.cos(angle) * radiusX;
    const y = Math.sin(angle) * radiusY * 0.4;
    const z = Math.sin(angle);
    return { x, y, z };
  };

  return (
    <section id="tech" style={{ minHeight: "80vh", padding: "120px 24px", position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
      <RevealSection>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 64 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.blue, letterSpacing: "0.3em" }}>03 — NEURAL CORE</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${COLORS.blue}44, transparent)` }} />
        </div>
      </RevealSection>

      <RevealSection delay={200}>
        <GlassPanel style={{ padding: 48, overflow: "hidden" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 36, fontWeight: 900, color: COLORS.white, margin: 0 }}>Technology Arsenal</h2>
            <p style={{ color: "rgba(232,234,255,0.4)", marginTop: 12, fontFamily: "'DM Sans', sans-serif" }}>The tools I wield to build the impossible</p>
          </div>

          <div style={{ position: "relative", height: 320, perspective: 800 }}>
            {/* Center core */}
            <div style={{
              position: "absolute", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: 80, height: 80, borderRadius: "50%",
              background: `radial-gradient(circle, ${COLORS.blue}44, ${COLORS.violet}22)`,
              border: `2px solid ${COLORS.blue}55`,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: `0 0 40px ${COLORS.blue}33, 0 0 80px ${COLORS.violet}22`,
              zIndex: 10,
            }}>
              <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, color: COLORS.blue, letterSpacing: "0.1em", textAlign: "center" }}>TECH<br/>CORE</span>
            </div>

            {/* Orbit rings */}
            {[200, 300].map((r, ri) => (
              <div key={r} style={{
                position: "absolute", top: "50%", left: "50%",
                width: r * 2, height: r * 0.8,
                borderRadius: "50%",
                border: `1px solid ${COLORS.blue}11`,
                transform: `translate(-50%, -50%)`,
              }} />
            ))}

            {/* Tech items - inner orbit */}
            {TECH_STACK.slice(0, 8).map((tech, i) => {
              const pos = getOrbitPosition(i, 8, 200, 200);
              const opacity = 0.5 + pos.z * 0.5;
              const scale = 0.7 + pos.z * 0.3;
              return (
                <div key={tech} style={{
                  position: "absolute",
                  top: `calc(50% + ${pos.y}px)`,
                  left: `calc(50% + ${pos.x}px)`,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  opacity, zIndex: Math.floor(pos.z * 10 + 10),
                  transition: "opacity 0.1s",
                }}>
                  <div style={{
                    padding: "6px 14px", borderRadius: 100,
                    background: `rgba(0,212,255,${0.05 + opacity * 0.1})`,
                    border: `1px solid rgba(0,212,255,${opacity * 0.5})`,
                    color: COLORS.blue, fontSize: 12,
                    fontFamily: "'Space Mono', monospace",
                    whiteSpace: "nowrap",
                    boxShadow: pos.z > 0.5 ? `0 0 15px ${COLORS.blue}33` : "none",
                  }}>{tech}</div>
                </div>
              );
            })}

            {/* Tech items - outer orbit */}
            {TECH_STACK.slice(8).map((tech, i) => {
              const pos = getOrbitPosition(i, 8, 300, 300, Math.PI / 8);
              const opacity = 0.3 + pos.z * 0.4;
              const scale = 0.6 + pos.z * 0.25;
              return (
                <div key={tech} style={{
                  position: "absolute",
                  top: `calc(50% + ${pos.y}px)`,
                  left: `calc(50% + ${pos.x}px)`,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  opacity, zIndex: Math.floor(pos.z * 8 + 8),
                }}>
                  <div style={{
                    padding: "5px 12px", borderRadius: 100,
                    background: `rgba(139,92,246,${0.05 + opacity * 0.08})`,
                    border: `1px solid rgba(139,92,246,${opacity * 0.5})`,
                    color: COLORS.violet, fontSize: 11,
                    fontFamily: "'Space Mono', monospace",
                    whiteSpace: "nowrap",
                  }}>{tech}</div>
                </div>
              );
            })}
          </div>
        </GlassPanel>
      </RevealSection>
    </section>
  );
}

/* ─── TIMELINE SECTION ────────────────────────────────────────────── */
function TimelineSection() {
  return (
    <section id="timeline" style={{ padding: "120px 24px", position: "relative", zIndex: 1, maxWidth: 800, margin: "0 auto" }}>
      <RevealSection>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 64 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.blue, letterSpacing: "0.3em" }}>04 — SYSTEM EVOLUTION</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${COLORS.blue}44, transparent)` }} />
        </div>
      </RevealSection>

      <div style={{ position: "relative", paddingLeft: 40 }}>
        {/* Vertical beam */}
        <div style={{
          position: "absolute", left: 12, top: 0, bottom: 0, width: 2,
          background: `linear-gradient(to bottom, ${COLORS.blue}, ${COLORS.violet}, transparent)`,
          boxShadow: `0 0 10px ${COLORS.blue}44`,
        }} />

        {TIMELINE.map((item, i) => (
          <RevealSection key={item.year} delay={i * 100} style={{ marginBottom: 40 }}>
            <div style={{ display: "flex", gap: 24, alignItems: "flex-start", position: "relative" }}>
              {/* Node */}
              <div style={{
                position: "absolute", left: -40 + 12 - 6, top: 20,
                width: 12, height: 12, borderRadius: "50%",
                background: i === 0 ? COLORS.blue : COLORS.violet,
                boxShadow: `0 0 12px ${i === 0 ? COLORS.blue : COLORS.violet}`,
                border: "2px solid rgba(8,8,20,1)",
                zIndex: 1,
              }} />

              <GlassPanel glow={i === 0 ? COLORS.blue : COLORS.violet} style={{ padding: "24px 28px", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 18, fontWeight: 800, color: COLORS.white }}>{item.title}</div>
                    <div style={{ color: i === 0 ? COLORS.blue : COLORS.violet, fontSize: 13, fontFamily: "'Space Mono', monospace", marginTop: 4 }}>{item.org}</div>
                  </div>
                  <div style={{
                    padding: "6px 14px", borderRadius: 6,
                    background: `${i === 0 ? COLORS.blue : COLORS.violet}18`,
                    border: `1px solid ${i === 0 ? COLORS.blue : COLORS.violet}44`,
                    fontFamily: "'Orbitron', sans-serif", fontSize: 14,
                    color: i === 0 ? COLORS.blue : COLORS.violet, fontWeight: 700,
                  }}>{item.year}</div>
                </div>
                <p style={{ color: "rgba(232,234,255,0.5)", fontSize: 14, marginTop: 12, lineHeight: 1.6 }}>{item.desc}</p>
              </GlassPanel>
            </div>
          </RevealSection>
        ))}
      </div>
    </section>
  );
}

/* ─── CONTACT SECTION ─────────────────────────────────────────────── */
function ContactSection() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = () => {
    setSending(true);
    setTimeout(() => { setSending(false); setSubmitted(true); }, 2000);
  };

  return (
    <section id="contact" style={{ padding: "120px 24px 80px", position: "relative", zIndex: 1, maxWidth: 700, margin: "0 auto" }}>
      <RevealSection>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 64 }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: COLORS.blue, letterSpacing: "0.3em" }}>05 — INITIATE TRANSMISSION</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${COLORS.blue}44, transparent)` }} />
        </div>
      </RevealSection>

      {submitted ? (
        <RevealSection>
          <div style={{ textAlign: "center", padding: "80px 40px" }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%", margin: "0 auto 28px",
              background: `radial-gradient(circle, ${COLORS.green}33, transparent)`,
              border: `2px solid ${COLORS.green}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 32, boxShadow: `0 0 40px ${COLORS.green}44`,
              animation: "pulse 2s infinite",
            }}>✓</div>
            <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 28, color: COLORS.green, marginBottom: 12 }}>CONNECTION ESTABLISHED</h2>
            <p style={{ color: "rgba(232,234,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>Transmission received. I'll respond within 24 cycles.</p>
          </div>
        </RevealSection>
      ) : (
        <RevealSection delay={100}>
          <GlassPanel style={{ padding: 48, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(to right, transparent, ${COLORS.blue}, ${COLORS.violet}, transparent)` }} />

            <div style={{ marginBottom: 36, textAlign: "center" }}>
              <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 32, fontWeight: 900, color: COLORS.white, margin: "0 0 12px" }}>Start a Conversation</h2>
              <p style={{ color: "rgba(232,234,255,0.45)", fontSize: 15 }}>Ready to build something extraordinary together?</p>
            </div>

            {[
              { key: "name", label: "DESIGNATION", placeholder: "Your name" },
              { key: "email", label: "COMM CHANNEL", placeholder: "your@email.com" },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 10, color: COLORS.blue, fontFamily: "'Space Mono', monospace", letterSpacing: "0.2em", marginBottom: 8 }}>{field.label}</label>
                <input
                  type={field.key === "email" ? "email" : "text"}
                  value={formState[field.key]}
                  onChange={e => setFormState({ ...formState, [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                  style={{
                    width: "100%", padding: "14px 18px", boxSizing: "border-box",
                    background: "rgba(255,255,255,0.03)", border: `1px solid rgba(0,212,255,0.2)`,
                    borderRadius: 8, color: COLORS.white, fontSize: 15, outline: "none",
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = COLORS.blue; e.target.style.boxShadow = `0 0 20px ${COLORS.blue}22`; }}
                  onBlur={e => { e.target.style.borderColor = "rgba(0,212,255,0.2)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
            ))}

            <div style={{ marginBottom: 32 }}>
              <label style={{ display: "block", fontSize: 10, color: COLORS.blue, fontFamily: "'Space Mono', monospace", letterSpacing: "0.2em", marginBottom: 8 }}>MESSAGE</label>
              <textarea
                value={formState.message}
                onChange={e => setFormState({ ...formState, message: e.target.value })}
                placeholder="Describe your mission..."
                rows={4}
                style={{
                  width: "100%", padding: "14px 18px", boxSizing: "border-box",
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(0,212,255,0.2)",
                  borderRadius: 8, color: COLORS.white, fontSize: 15, outline: "none",
                  fontFamily: "'DM Sans', sans-serif", resize: "vertical",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={e => { e.target.style.borderColor = COLORS.blue; e.target.style.boxShadow = `0 0 20px ${COLORS.blue}22`; }}
                onBlur={e => { e.target.style.borderColor = "rgba(0,212,255,0.2)"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={sending}
              style={{
                width: "100%", padding: "16px",
                background: sending ? "rgba(0,212,255,0.2)" : `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.violet})`,
                border: "none", borderRadius: 8, cursor: sending ? "not-allowed" : "pointer",
                color: "#fff", fontFamily: "'Space Mono', monospace",
                fontSize: 12, letterSpacing: "0.2em", fontWeight: 700,
                boxShadow: sending ? "none" : `0 0 30px ${COLORS.blue}44`,
                transition: "all 0.3s",
                position: "relative", overflow: "hidden",
              }}
            >
              {sending ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.6s linear infinite" }} />
                  TRANSMITTING...
                </span>
              ) : "TRANSMIT MESSAGE"}
            </button>

            <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 32 }}>
              {[
                { label: "GITHUB", value: ENGINEER.github },
                { label: "LINKEDIN", value: ENGINEER.linkedin },
                { label: "EMAIL", value: ENGINEER.email },
              ].map(link => (
                <div key={link.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 9, color: "rgba(232,234,255,0.3)", fontFamily: "'Space Mono', monospace", letterSpacing: "0.15em", marginBottom: 4 }}>{link.label}</div>
                  <div style={{ fontSize: 11, color: COLORS.blue, fontFamily: "'Space Mono', monospace" }}>{link.value}</div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </RevealSection>
      )}
    </section>
  );
}

/* ─── NAVIGATION ──────────────────────────────────────────────────── */
function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const nav = [
    { label: "ABOUT", id: "about" },
    { label: "PROJECTS", id: "projects" },
    { label: "TECH", id: "tech" },
    { label: "TIMELINE", id: "timeline" },
    { label: "CONTACT", id: "contact" },
  ];

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: "16px 32px",
      background: scrolled ? "rgba(8,8,20,0.85)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(0,212,255,0.1)" : "none",
      transition: "all 0.4s ease",
      display: "flex", justifyContent: "space-between", alignItems: "center",
    }}>
      <div style={{
        fontFamily: "'Orbitron', sans-serif", fontSize: 15, fontWeight: 900,
        letterSpacing: "0.15em", color: COLORS.white,
      }}>
        <span style={{ color: COLORS.blue }}>A</span>C
      </div>

      <div style={{ display: "flex", gap: 32 }}>
        {nav.map(item => (
          <button
            key={item.id}
            onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" })}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(232,234,255,0.5)",
              fontFamily: "'Space Mono', monospace", fontSize: 10,
              letterSpacing: "0.2em", textTransform: "uppercase",
              transition: "color 0.2s",
              padding: "4px 0",
            }}
            onMouseEnter={e => e.target.style.color = COLORS.blue}
            onMouseLeave={e => e.target.style.color = "rgba(232,234,255,0.5)"}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

/* ─── MAIN APP ────────────────────────────────────────────────────── */
export default function Portfolio() {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = e => { mouseRef.current.x = e.clientX; mouseRef.current.y = e.clientY; };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; cursor: none !important; }
        body { background: #080810; overflow-x: hidden; }
        html { scroll-behavior: smooth; }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(0.95); }
        }
        @keyframes float {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(-8px); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes glitch {
          0% { clip-path: inset(0 0 100% 0); }
          20% { clip-path: inset(33% 0 40% 0); }
          40% { clip-path: inset(70% 0 5% 0); }
          60% { clip-path: inset(20% 0 60% 0); }
          80% { clip-path: inset(80% 0 10% 0); }
          100% { clip-path: inset(0 0 0 0); }
        }
        
        ::selection { background: rgba(0,212,255,0.3); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #080810; }
        ::-webkit-scrollbar-thumb { background: rgba(0,212,255,0.3); border-radius: 2px; }
        
        input::placeholder, textarea::placeholder { color: rgba(232,234,255,0.2); }
      `}</style>

      {/* Background gradient */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        background: `radial-gradient(ellipse at 20% 20%, ${COLORS.violet}08 0%, transparent 50%),
                     radial-gradient(ellipse at 80% 80%, ${COLORS.blue}06 0%, transparent 50%),
                     radial-gradient(ellipse at 50% 50%, ${COLORS.violet}04 0%, transparent 70%),
                     #080810`,
      }} />

      {/* Grain overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
        opacity: 0.4, pointerEvents: "none",
      }} />

      <ParticleCanvas mouseRef={mouseRef} />
      <MagneticCursor mouseRef={mouseRef} />
      <Navigation />

      <div style={{ position: "relative", zIndex: 1 }}>
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <TechStackSection />
        <TimelineSection />
        <ContactSection />

        {/* Footer */}
        <footer style={{ textAlign: "center", padding: "40px 24px 60px", position: "relative", zIndex: 1 }}>
          <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${COLORS.blue}33, transparent)`, marginBottom: 32 }} />
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "rgba(232,234,255,0.2)", letterSpacing: "0.2em" }}>
            © 2024 ALEX CHEN — CRAFTED IN THE DIGITAL VOID
          </p>
        </footer>
      </div>
    </>
  );
}
