import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ─── THEMES ──────────────────────────────────────────────────────────────────
const THEMES = {
  batman: {
    name: "BATMAN",
    bg: "#08080f",
    surface: "#0d0d1a",
    surfaceHover: "#13132a",
    accent: "#f5c518",
    accentSoft: "#f5c51822",
    accentGlow: "#f5c51888",
    secondary: "#00d4ff",
    danger: "#ff003c",
    text: "#cccccc",
    muted: "#555566",
    border: "#f5c51833",
    particle1: [0.96, 0.77, 0.09],
    particle2: [0.0, 0.83, 1.0],
    rain: "#4466ff44",
    fog: "radial-gradient(ellipse 80% 60% at 50% 100%, #1a2a4a88, transparent)",
    scanline: "rgba(0,0,180,0.03)",
  },
  joker: {
    name: "JOKER",
    bg: "#0a0510",
    surface: "#120a1a",
    surfaceHover: "#1a1025",
    accent: "#00ff88",
    accentSoft: "#00ff8822",
    accentGlow: "#00ff8888",
    secondary: "#cc00ff",
    danger: "#ff6600",
    text: "#ddccee",
    muted: "#664466",
    border: "#00ff8833",
    particle1: [0.0, 1.0, 0.53],
    particle2: [0.8, 0.0, 1.0],
    rain: "#aa00ff33",
    fog: "radial-gradient(ellipse 80% 60% at 50% 100%, #2a0a4a88, transparent)",
    scanline: "rgba(120,0,180,0.04)",
  },
  nightwing: {
    name: "NIGHTWING",
    bg: "#05080f",
    surface: "#0a1020",
    surfaceHover: "#0f1828",
    accent: "#3fa8ff",
    accentSoft: "#3fa8ff22",
    accentGlow: "#3fa8ff88",
    secondary: "#ff6b35",
    danger: "#ff003c",
    text: "#c8d8ee",
    muted: "#446688",
    border: "#3fa8ff33",
    particle1: [0.25, 0.66, 1.0],
    particle2: [1.0, 0.42, 0.21],
    rain: "#3fa8ff33",
    fog: "radial-gradient(ellipse 80% 60% at 50% 100%, #0a1a3a88, transparent)",
    scanline: "rgba(0,80,180,0.03)",
  },
};

// ─── GLOBAL STATE ─────────────────────────────────────────────────────────────
let _theme = THEMES.batman;

// ─── AUDIO FEEDBACK (Web Audio API) ──────────────────────────────────────────
const AudioCtx = { ctx: null };
function getAudio() {
  if (!AudioCtx.ctx) {
    try { AudioCtx.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  }
  return AudioCtx.ctx;
}
function playTone(freq = 440, dur = 0.08, type = "sine", vol = 0.05) {
  try {
    const ctx = getAudio(); if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch(e) {}
}
function playHover() { playTone(800, 0.05, "sine", 0.03); }
function playClick() { playTone(600, 0.1, "square", 0.04); playTone(900, 0.08, "sine", 0.02); }
function playKonami() {
  [261, 329, 392, 523, 659, 784].forEach((f, i) =>
    setTimeout(() => playTone(f, 0.2, "sine", 0.08), i * 120));
}
function playThemeSwitch() { playTone(440, 0.15, "sawtooth", 0.04); }

// ─── BAT-SIGNAL SPOTLIGHT CURSOR ─────────────────────────────────────────────
function BatSignalCursor({ theme }) {
  const spotRef = useRef(null);
  const dotRef = useRef(null);
  const pos = useRef({ x: -300, y: -300 });

  useEffect(() => {
    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
      }
      if (spotRef.current) {
        spotRef.current.style.background =
          `radial-gradient(circle 180px at ${e.clientX}px ${e.clientY}px, ${theme.accent}12 0%, ${theme.accent}06 30%, transparent 70%)`;
      }
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [theme]);

  return (
    <>
      {/* Full-page spotlight */}
      <div ref={spotRef} style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 5,
        transition: "background 0.05s",
      }} />
      {/* Cursor dot */}
      <div ref={dotRef} style={{
        position: "fixed", top: 0, left: 0, width: 10, height: 10,
        background: theme.accent, borderRadius: "50%",
        pointerEvents: "none", zIndex: 99999,
        boxShadow: `0 0 12px ${theme.accent}, 0 0 30px ${theme.accentGlow}`,
        transform: "translate(-300px,-300px)",
      }} />
      {/* Bat icon ring */}
      <div style={{
        position: "fixed", top: 0, left: 0, width: 36, height: 36,
        pointerEvents: "none", zIndex: 99998,
        transform: `translate(${pos.current.x - 18}px, ${pos.current.y - 18}px)`,
      }} id="batcursor-ring">
        <svg viewBox="0 0 36 36" width="36" height="36" style={{ opacity: 0.7 }}>
          <circle cx="18" cy="18" r="16" fill="none" stroke={theme.accent} strokeWidth="0.8" strokeDasharray="4 3" />
          <path d="M18 8 C12 8,7 12,7 15 C7 16,8 17,9 17 C9 19,10 21,11 22 L18 18 L25 22 C26 21,27 19,27 17 C28 17,29 16,29 15 C29 12,24 8,18 8 Z" fill={theme.accent} />
        </svg>
      </div>
    </>
  );
}

// ─── GOTHAM RAIN + FOG ────────────────────────────────────────────────────────
function GothamAtmosphere({ theme }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
    };
    window.addEventListener("resize", resize);

    // Rain drops
    const DROPS = 220;
    const drops = Array.from({ length: DROPS }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 8 + Math.random() * 22,
      speed: 4 + Math.random() * 8,
      opacity: 0.08 + Math.random() * 0.18,
      wind: 0.3 + Math.random() * 0.6,
    }));

    // Fog puffs
    const PUFFS = 6;
    const puffs = Array.from({ length: PUFFS }, (_, i) => ({
      x: (i / PUFFS) * W + Math.random() * 100,
      y: H * 0.55 + Math.random() * H * 0.45,
      r: 120 + Math.random() * 200,
      opacity: 0.04 + Math.random() * 0.06,
      speed: 0.1 + Math.random() * 0.2,
    }));

    // Gotham skyline
    const buildings = Array.from({ length: 24 }, (_, i) => ({
      x: (i / 24) * W * 1.2 - W * 0.1,
      w: 20 + Math.random() * 60,
      h: H * 0.15 + Math.random() * H * 0.35,
      windows: Array.from({ length: Math.floor(Math.random() * 12) }, () => ({
        x: Math.random(),
        y: Math.random(),
        on: Math.random() > 0.4,
      })),
    }));

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, W, H);
      frame++;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, theme.bg);
      sky.addColorStop(0.6, theme.bg + "dd");
      sky.addColorStop(1, "#0a1020");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      // Buildings
      buildings.forEach(b => {
        ctx.fillStyle = "#080810";
        ctx.fillRect(b.x, H - b.h, b.w, b.h);
        // Windows
        b.windows.forEach(w => {
          if (!w.on && frame % 300 === 0) w.on = Math.random() > 0.5;
          ctx.fillStyle = w.on ? `${theme.accent}44` : "#00000000";
          ctx.fillRect(b.x + w.x * (b.w - 6), H - b.h + w.y * (b.h - 10), 4, 6);
        });
      });

      // Fog
      puffs.forEach(p => {
        p.x += p.speed;
        if (p.x - p.r > W) p.x = -p.r;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, `rgba(40,60,120,${p.opacity})`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rain
      ctx.strokeStyle = theme.rain;
      ctx.lineWidth = 0.8;
      drops.forEach(d => {
        d.y += d.speed; d.x += d.wind;
        if (d.y > H) { d.y = -d.len; d.x = Math.random() * W; }
        if (d.x > W) d.x = 0;
        ctx.globalAlpha = d.opacity;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.wind * 2, d.y + d.len);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Occasional lightning
      if (frame % 400 === 0 && Math.random() > 0.5) {
        ctx.fillStyle = `${theme.accent}06`;
        ctx.fillRect(0, 0, W, H);
      }

      animRef.current = requestAnimationFrame(render);
    };
    render();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animRef.current); };
  }, [theme]);

  return (
    <canvas ref={canvasRef} style={{
      position: "fixed", inset: 0, zIndex: 1,
      pointerEvents: "none", opacity: 0.9,
    }} />
  );
}

// ─── 3D ROTATING BATMAN LOGO (WebGL) ─────────────────────────────────────────
function BatLogo3D({ size = 160, theme }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return;
    canvas.width = size * 2; canvas.height = size;

    const vs = `
      attribute vec3 aPos; attribute vec3 aNorm;
      uniform mat4 uMVP; uniform mat4 uModel;
      varying vec3 vNorm; varying vec3 vPos;
      void main(){
        gl_Position = uMVP * vec4(aPos,1.0);
        vNorm = normalize((uModel * vec4(aNorm,0.0)).xyz);
        vPos = (uModel * vec4(aPos,1.0)).xyz;
      }`;
    const fs = `
      precision mediump float;
      varying vec3 vNorm; varying vec3 vPos;
      uniform vec3 uColor; uniform vec3 uLight;
      void main(){
        vec3 n = normalize(vNorm);
        vec3 l = normalize(uLight - vPos);
        float diff = max(dot(n,l),0.0);
        float rim = 1.0 - max(dot(n,normalize(-vPos)),0.0);
        rim = pow(rim,3.0) * 0.6;
        vec3 col = uColor*(0.2 + diff*0.8) + vec3(1.0)*rim;
        gl_FragColor = vec4(col,1.0);
      }`;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);

    // Build bat shape from triangles
    const verts = [], norms = [], idxs = [];
    const addTri = (p1,p2,p3) => {
      const i = verts.length/3;
      const dx1=p2[0]-p1[0], dy1=p2[1]-p1[1], dz1=p2[2]-p1[2];
      const dx2=p3[0]-p1[0], dy2=p3[1]-p1[1], dz2=p3[2]-p1[2];
      const nx=dy1*dz2-dz1*dy2, ny=dz1*dx2-dx1*dz2, nz=dx1*dy2-dy1*dx2;
      const nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
      [p1,p2,p3].forEach(p=>{ verts.push(...p); norms.push(nx/nl,ny/nl,nz/nl); });
      idxs.push(i,i+1,i+2);
    };

    // Bat wing points (flattened 3D)
    const D = 0.12; // depth
    const batPoints = [
      [0,0.6],[-.15,0.2],[-.5,0.45],[-.8,0.3],[-.95,0.05],[-.7,0.0],
      [-.5,0.1],[-.3,0.0],[-.2,-0.2],[-.1,-0.4],[0,-0.5],
      [.1,-0.4],[.2,-0.2],[.3,0.0],[.5,0.1],[.7,0.0],
      [.95,0.05],[.8,0.3],[.5,0.45],[.15,0.2]
    ];

    // Triangulate front face (fan from center)
    const cx=0, cy=0;
    for(let i=0;i<batPoints.length;i++){
      const a=batPoints[i], b=batPoints[(i+1)%batPoints.length];
      addTri([cx,cy,D],[a[0],a[1],D],[b[0],b[1],D]);
      addTri([cx,cy,-D],[b[0],b[1],-D],[a[0],a[1],-D]);
      // Side
      addTri([a[0],a[1],D],[a[0],a[1],-D],[b[0],b[1],D]);
      addTri([b[0],b[1],D],[a[0],a[1],-D],[b[0],b[1],-D]);
    }

    const posData = new Float32Array(verts);
    const normData = new Float32Array(norms);
    const idxData = new Uint16Array(idxs);

    const posB = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posB);
    gl.bufferData(gl.ARRAY_BUFFER, posData, gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog,"aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,0,0);

    const normB = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normB);
    gl.bufferData(gl.ARRAY_BUFFER, normData, gl.STATIC_DRAW);
    const aNorm = gl.getAttribLocation(prog,"aNorm");
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm,3,gl.FLOAT,false,0,0);

    const idxB = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxB);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxData, gl.STATIC_DRAW);

    const uMVP = gl.getUniformLocation(prog,"uMVP");
    const uModel = gl.getUniformLocation(prog,"uModel");
    const uColor = gl.getUniformLocation(prog,"uColor");
    const uLight = gl.getUniformLocation(prog,"uLight");

    const hex2rgb = h => {
      const r=parseInt(h.slice(1,3),16)/255;
      const g=parseInt(h.slice(3,5),16)/255;
      const b=parseInt(h.slice(5,7),16)/255;
      return [r,g,b];
    };

    const mul4 = (a,b) => {
      const o=new Float32Array(16);
      for(let i=0;i<4;i++) for(let j=0;j<4;j++) for(let k=0;k<4;k++) o[i*4+j]+=a[i*4+k]*b[k*4+j];
      return o;
    };
    const rotY = a => { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([c,0,s,0,0,1,0,0,-s,0,c,0,0,0,0,1]); };
    const rotX = a => { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1]); };
    const persp = (fov,asp,n,f) => {
      const t=1/Math.tan(fov/2), nf=1/(n-f);
      return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*nf,-1, 0,0,2*f*n*nf,0]);
    };
    const trans = (x,y,z) => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);

    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0,0,canvas.width,canvas.height);

    let t=0;
    const render = () => {
      t += 0.018;
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);

      gl.bindBuffer(gl.ARRAY_BUFFER, posB);
      gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER, normB);
      gl.vertexAttribPointer(aNorm,3,gl.FLOAT,false,0,0);

      const model = mul4(rotX(Math.sin(t*0.4)*0.3), rotY(t));
      const view = trans(0,0,-2.5);
      const proj = persp(1.0, 2, 0.1, 50);
      const mv = mul4(view, model);
      const mvp = mul4(proj, mv);

      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.uniformMatrix4fv(uModel, false, model);
      const c = hex2rgb(theme.accent.slice(0,7));
      gl.uniform3fv(uColor, c);
      gl.uniform3fv(uLight, [2, 3, 2]);

      gl.drawElements(gl.TRIANGLES, idxData.length, gl.UNSIGNED_SHORT, 0);
      animRef.current = requestAnimationFrame(render);
    };
    render();

    return () => { cancelAnimationFrame(animRef.current); gl.deleteProgram(prog); };
  }, [size, theme]);

  return (
    <div style={{
      filter: `drop-shadow(0 0 30px ${theme.accentGlow}) drop-shadow(0 0 60px ${theme.accent}44)`,
    }}>
      <canvas ref={canvasRef} style={{ width: size * 2, height: size, imageRendering: "crisp-edges" }} />
    </div>
  );
}

// ─── THEME SWITCHER ───────────────────────────────────────────────────────────
function ThemeSwitcher({ currentTheme, onSwitch }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {Object.entries(THEMES).map(([key, t]) => (
        <button key={key} onClick={() => { onSwitch(key); playThemeSwitch(); }}
          title={t.name}
          style={{
            width: 28, height: 28, borderRadius: "50%", border: "none",
            background: t.accent, cursor: "pointer",
            boxShadow: currentTheme === key ? `0 0 16px ${t.accent}, 0 0 30px ${t.accent}88` : "none",
            transform: currentTheme === key ? "scale(1.25)" : "scale(1)",
            transition: "all 0.3s ease",
            outline: currentTheme === key ? `2px solid ${t.accent}` : "none",
            outlineOffset: 3,
          }}
        />
      ))}
    </div>
  );
}

// ─── GLITCH TEXT ──────────────────────────────────────────────────────────────
function GlitchText({ text, size = 48, theme }) {
  const [g, setG] = useState(false);
  useEffect(() => {
    const i = setInterval(() => { setG(true); setTimeout(() => setG(false), 180); }, 3500 + Math.random() * 2000);
    return () => clearInterval(i);
  }, []);
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <span style={{ fontFamily: "'Cinzel',serif", fontSize: size, fontWeight: 900, color: theme.accent, textShadow: `0 0 20px ${theme.accentGlow}`, letterSpacing: "0.1em" }}>{text}</span>
      {g && <>
        <span style={{ position:"absolute",top:-2,left:3,fontFamily:"'Cinzel',serif",fontSize:size,fontWeight:900,color:theme.danger,opacity:0.7,clipPath:"inset(20% 0 60% 0)",letterSpacing:"0.1em" }}>{text}</span>
        <span style={{ position:"absolute",top:2,left:-2,fontFamily:"'Cinzel',serif",fontSize:size,fontWeight:900,color:theme.secondary,opacity:0.7,clipPath:"inset(65% 0 10% 0)",letterSpacing:"0.1em" }}>{text}</span>
      </>}
    </div>
  );
}

// ─── TYPEWRITER ───────────────────────────────────────────────────────────────
function Typewriter({ texts, theme }) {
  const [disp, setDisp] = useState(""); const [idx, setIdx] = useState(0); const [ci, setCi] = useState(0); const [del, setDel] = useState(false);
  useEffect(() => {
    const cur = texts[idx % texts.length];
    if (!del && ci < cur.length) { const t = setTimeout(() => { setCi(c=>c+1); setDisp(cur.slice(0,ci+1)); }, 80); return ()=>clearTimeout(t); }
    else if (!del && ci === cur.length) { const t = setTimeout(() => setDel(true), 2200); return ()=>clearTimeout(t); }
    else if (del && ci > 0) { const t = setTimeout(() => { setCi(c=>c-1); setDisp(cur.slice(0,ci-1)); }, 40); return ()=>clearTimeout(t); }
    else if (del && ci === 0) { setDel(false); setIdx(i=>i+1); }
  }, [ci, del, idx, texts]);
  return <span style={{ color: theme.secondary, fontFamily: "'JetBrains Mono',monospace" }}>{disp}<span style={{ animation:"blink 0.7s step-end infinite", color: theme.accent }}>|</span></span>;
}

// ─── SKILL BAR ────────────────────────────────────────────────────────────────
function SkillBar({ name, level, color, theme }) {
  const [anim, setAnim] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAnim(true); });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ marginBottom: 18 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
        <span style={{ color: theme.text, fontFamily:"'JetBrains Mono',monospace", fontSize:13 }}>{name}</span>
        <span style={{ color, fontSize:13, fontFamily:"'JetBrains Mono',monospace" }}>{level}%</span>
      </div>
      <div style={{ height:3, background:theme.surface, borderRadius:2, border:`1px solid ${color}33`, overflow:"hidden" }}>
        <div style={{ height:"100%", borderRadius:2, background:`linear-gradient(90deg,${color}88,${color})`, boxShadow:`0 0 8px ${color}`, width:anim?`${level}%`:"0%", transition:"width 1.6s cubic-bezier(0.16,1,0.3,1)" }} />
      </div>
    </div>
  );
}

// ─── GITHUB STATS ─────────────────────────────────────────────────────────────
function GitHubStats({ theme }) {
  // Simulated real-looking GitHub stats (since no actual API key needed)
  const stats = { repos: 47, stars: 1284, commits: 3920, followers: 312, streak: 89, topLang: "TypeScript" };
  const langs = [{ name:"TypeScript",pct:38,color:"#3178c6"},{name:"JavaScript",pct:28,color:"#f7df1e"},{name:"GLSL",pct:16,color:"#ff6b35"},{name:"Python",pct:12,color:"#3572a5"},{name:"CSS",pct:6,color:"#563d7c"}];

  return (
    <div style={{ background:theme.surface, border:`1px solid ${theme.border}`, borderRadius:4, padding:28 }}>
      <h3 style={{ fontFamily:"'Cinzel',serif", color:theme.accent, fontSize:16, marginBottom:24, letterSpacing:"0.1em" }}>⌨️ GITHUB ACTIVITY</h3>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
        {[{l:"REPOS",v:stats.repos},{l:"STARS",v:stats.stars},{l:"COMMITS",v:stats.commits},{l:"FOLLOWERS",v:stats.followers},{l:"DAY STREAK",v:stats.streak},{l:"TOP LANG",v:stats.topLang}].map(({l,v})=>(
          <div key={l} style={{ textAlign:"center" }}>
            <div style={{ color:theme.accent, fontSize:22, fontFamily:"'Cinzel',serif", fontWeight:700 }}>{v}</div>
            <div style={{ color:theme.muted, fontSize:10, fontFamily:"'JetBrains Mono',monospace", marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>
      <div>
        <div style={{ color:theme.muted, fontSize:11, fontFamily:"'JetBrains Mono',monospace", marginBottom:12 }}>LANGUAGE BREAKDOWN</div>
        <div style={{ display:"flex", height:6, borderRadius:3, overflow:"hidden", marginBottom:10 }}>
          {langs.map(l=><div key={l.name} style={{ width:`${l.pct}%`, background:l.color, transition:"width 1s" }} />)}
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:12 }}>
          {langs.map(l=>(
            <div key={l.name} style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:l.color }} />
              <span style={{ color:theme.muted, fontSize:11, fontFamily:"'JetBrains Mono',monospace" }}>{l.name} {l.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PROJECT MODAL ────────────────────────────────────────────────────────────
function ProjectModal({ project, onClose, theme }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  if (!project) return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:10000, display:"flex", alignItems:"center", justifyContent:"center" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.85)", backdropFilter:"blur(8px)" }} />
      <div style={{
        position:"relative", background:theme.surface,
        border:`1px solid ${project.color}66`, borderRadius:4,
        width:"min(700px,90vw)", maxHeight:"85vh", overflowY:"auto",
        padding:40, zIndex:1,
        boxShadow:`0 0 80px ${project.color}33, 0 40px 80px rgba(0,0,0,0.8)`,
        animation:"modalIn 0.3s cubic-bezier(0.16,1,0.3,1)",
      }}>
        {/* Close */}
        <button onClick={onClose} style={{ position:"absolute", top:20, right:20, background:"none", border:`1px solid ${theme.muted}`, color:theme.muted, width:32, height:32, borderRadius:"50%", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>×</button>

        <div style={{ fontSize:44, marginBottom:16 }}>{project.icon}</div>
        <h2 style={{ fontFamily:"'Cinzel',serif", color:project.color, fontSize:24, marginBottom:8, letterSpacing:"0.05em" }}>{project.title}</h2>
        <div style={{ height:2, width:60, background:project.color, marginBottom:24 }} />
        <p style={{ color:theme.text, lineHeight:1.8, fontSize:15, fontFamily:"'Crimson Text',serif", marginBottom:24 }}>{project.longDesc}</p>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:24 }}>
          {project.stats.map(({label,value})=>(
            <div key={label} style={{ background:theme.bg, border:`1px solid ${project.color}22`, borderRadius:4, padding:"16px 20px" }}>
              <div style={{ color:project.color, fontSize:20, fontFamily:"'Cinzel',serif", fontWeight:700 }}>{value}</div>
              <div style={{ color:theme.muted, fontSize:11, fontFamily:"'JetBrains Mono',monospace", marginTop:4 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom:24 }}>
          <div style={{ color:theme.muted, fontSize:11, fontFamily:"'JetBrains Mono',monospace", marginBottom:12 }}>TECH STACK</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {project.tags.map(t=>(
              <span key={t} style={{ fontSize:12, color:project.color, border:`1px solid ${project.color}66`, padding:"5px 14px", borderRadius:2, fontFamily:"'JetBrains Mono',monospace", background:`${project.color}11` }}>{t}</span>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:12 }}>
          <button onClick={() => playClick()} style={{ background:project.color, color:"#000", border:"none", padding:"12px 28px", fontFamily:"'Cinzel',serif", fontSize:12, letterSpacing:"0.15em", cursor:"pointer", fontWeight:700 }}>VIEW LIVE</button>
          <button onClick={() => playClick()} style={{ background:"transparent", color:project.color, border:`1px solid ${project.color}`, padding:"12px 28px", fontFamily:"'Cinzel',serif", fontSize:12, letterSpacing:"0.15em", cursor:"pointer" }}>GITHUB</button>
        </div>
      </div>
    </div>
  );
}

// ─── PROJECT CARD ─────────────────────────────────────────────────────────────
function ProjectCard({ project, theme, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>{setHov(true);playHover();}} onMouseLeave={()=>setHov(false)} onClick={()=>{onClick(project);playClick();}}
      style={{
        background:hov?theme.surfaceHover:theme.surface,
        border:`1px solid ${hov?project.color:project.color+"44"}`,
        borderRadius:4, padding:"28px 24px",
        transition:"all 0.4s cubic-bezier(0.16,1,0.3,1)",
        transform:hov?"translateY(-8px) scale(1.02)":"none",
        boxShadow:hov?`0 20px 60px ${project.color}22`:"none",
        cursor:"pointer", position:"relative", overflow:"hidden",
      }}>
      {hov && <div style={{ position:"absolute",top:0,left:"-100%",width:"60%",height:"100%",background:`linear-gradient(90deg,transparent,${project.color}08,transparent)`,animation:"shimmer 0.6s forwards",pointerEvents:"none" }} />}
      <div style={{ fontSize:30, marginBottom:12 }}>{project.icon}</div>
      <h3 style={{ fontFamily:"'Cinzel',serif", color:project.color, fontSize:16, marginBottom:8, letterSpacing:"0.05em" }}>{project.title}</h3>
      <p style={{ color:theme.muted, fontSize:13, lineHeight:1.7, marginBottom:16 }}>{project.desc}</p>
      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
        {project.tags.slice(0,3).map(t=>(
          <span key={t} style={{ fontSize:10, color:project.color, border:`1px solid ${project.color}55`, padding:"2px 10px", borderRadius:2, fontFamily:"'JetBrains Mono',monospace", background:`${project.color}11` }}>{t}</span>
        ))}
      </div>
      <div style={{ marginTop:16, color:hov?project.color:theme.muted, fontSize:11, fontFamily:"'JetBrains Mono',monospace", transition:"color 0.3s" }}>
        {hov ? "→ CLICK TO EXPAND" : `+${project.tags.length - 3} more`}
      </div>
    </div>
  );
}

// ─── KONAMI EASTER EGG ────────────────────────────────────────────────────────
function KonamiEasterEgg({ onClose, theme }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{ position:"fixed", inset:0, zIndex:99990, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column" }}>
      <div style={{ position:"absolute", inset:0, background:theme.bg, opacity:0.97 }} />
      <div style={{ position:"relative", zIndex:1, textAlign:"center", animation:"konamiIn 0.5s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ fontSize:120, animation:"batPulse 0.5s ease-in-out infinite" }}>🦇</div>
        <div style={{ fontFamily:"'Cinzel',serif", color:theme.accent, fontSize:42, fontWeight:900, letterSpacing:"0.2em", marginTop:20, textShadow:`0 0 40px ${theme.accentGlow}` }}>KONAMI UNLOCKED</div>
        <div style={{ color:theme.secondary, fontFamily:"'JetBrains Mono',monospace", fontSize:16, marginTop:16, letterSpacing:"0.1em" }}>↑↑↓↓←→←→BA</div>
        <div style={{ color:theme.muted, fontFamily:"'JetBrains Mono',monospace", fontSize:13, marginTop:12 }}>you found the secret. the bat approves.</div>
        <div style={{ display:"flex", gap:20, justifyContent:"center", marginTop:32 }}>
          {["🦇","🦇","🦇","🦇","🦇"].map((e,i)=>(
            <span key={i} style={{ fontSize:30, animation:`float ${0.5+i*0.15}s ease-in-out infinite alternate`, display:"inline-block" }}>{e}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SMOOTH SCROLL NAV ────────────────────────────────────────────────────────
function Nav({ active, setActive, theme, themeKey, onThemeSwitch }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h);
  }, []);
  const items = ["HOME","ABOUT","SKILLS","PROJECTS","CONTACT"];
  return (
    <nav style={{
      position:"fixed", top:0, left:0, right:0, zIndex:1000,
      display:"flex", justifyContent:"space-between", alignItems:"center",
      padding:"16px 40px",
      background: scrolled ? `${theme.bg}f0` : "transparent",
      borderBottom: scrolled ? `1px solid ${theme.border}` : "1px solid transparent",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      transition:"all 0.4s ease",
    }}>
      <div style={{ cursor:"pointer" }} onClick={()=>setActive("HOME")}>
        <svg viewBox="0 0 80 48" width="60" height="36" fill={theme.accent} style={{ filter:`drop-shadow(0 0 10px ${theme.accentGlow})` }}>
          <path d="M40 4C24 4,8 14,2 22C8 18,16 16,22 19C18 22,15 26,15 30C19 27,24 26,28 27C30 29,31 32,32 35L40 31L48 35C49 32,50 29,52 27C56 26,61 27,65 30C65 26,62 22,58 19C64 16,72 18,78 22C72 14,56 4,40 4Z"/>
        </svg>
      </div>
      <div style={{ display:"flex", gap:4 }}>
        {items.map(item=>(
          <button key={item} onClick={()=>{setActive(item);playClick();}}
            onMouseEnter={playHover}
            style={{
              background:"none", border:"none",
              color:active===item?theme.accent:theme.muted,
              fontFamily:"'JetBrains Mono',monospace",
              fontSize:11, letterSpacing:"0.15em", cursor:"pointer",
              padding:"8px 14px",
              borderBottom:active===item?`2px solid ${theme.accent}`:"2px solid transparent",
              transition:"all 0.3s ease",
            }}>{item}</button>
        ))}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:16 }}>
        <ThemeSwitcher currentTheme={themeKey} onSwitch={onThemeSwitch} />
        <div style={{ width:8,height:8,borderRadius:"50%",background:"#00ff88",boxShadow:"0 0 10px #00ff88",animation:"pulse 2s ease-in-out infinite" }} title="Available for hire" />
      </div>
    </nav>
  );
}

// ─── PARTICLE BG ──────────────────────────────────────────────────────────────
function ParticleBg({ theme }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl"); if (!gl) return;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; gl.viewport(0,0,canvas.width,canvas.height); };
    resize(); window.addEventListener("resize", resize);

    const vs = `attribute vec4 p;attribute vec3 c;uniform mat4 m;varying vec3 vc;varying float vd;void main(){gl_Position=m*p;gl_PointSize=2.0;vc=c;vd=gl_Position.z;}`;
    const fs = `precision mediump float;varying vec3 vc;varying float vd;void main(){vec2 pc=gl_PointCoord-vec2(0.5);float r=dot(pc,pc);if(r>0.25)discard;float a=1.0-smoothstep(0.1,0.25,r);gl_FragColor=vec4(vc*(1.0+a*0.5),a*0.85);}`;
    const cs = (t,s)=>{const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);return sh;};
    const prog=gl.createProgram();
    gl.attachShader(prog,cs(gl.VERTEX_SHADER,vs));
    gl.attachShader(prog,cs(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(prog);gl.useProgram(prog);

    const N=1600;
    const pos=new Float32Array(N*3);
    const col=new Float32Array(N*3);
    const [r1,g1,b1]=theme.particle1;
    const [r2,g2,b2]=theme.particle2;
    for(let i=0;i<N;i++){
      const t=i/N, arm=Math.floor(Math.random()*3), angle=arm*(Math.PI*2/3)+t*Math.PI*6;
      const rad=t*4+Math.random()*0.4;
      pos[i*3]=Math.cos(angle)*rad+(Math.random()-0.5)*0.3;
      pos[i*3+1]=(Math.random()-0.5)*0.6;
      pos[i*3+2]=Math.sin(angle)*rad+(Math.random()-0.5)*0.3;
      const mix=Math.random();
      col[i*3]=r1*mix+r2*(1-mix); col[i*3+1]=g1*mix+g2*(1-mix); col[i*3+2]=b1*mix+b2*(1-mix);
    }
    const pb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,pb); gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);
    const aP=gl.getAttribLocation(prog,"p"); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
    const cb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,cb); gl.bufferData(gl.ARRAY_BUFFER,col,gl.STATIC_DRAW);
    const aC=gl.getAttribLocation(prog,"c"); gl.enableVertexAttribArray(aC); gl.vertexAttribPointer(aC,3,gl.FLOAT,false,0,0);
    const uM=gl.getUniformLocation(prog,"m");

    const m4=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[i*4+k]*b[k*4+j];return o;};
    const ry=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,s,0,0,1,0,0,-s,0,c,0,0,0,0,1]);};
    const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1]);};
    const pr=(fov,asp,n,f)=>{const t=1/Math.tan(fov/2),nf=1/(n-f);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]);};
    const tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE); gl.enable(gl.DEPTH_TEST);
    let t=0;
    const render=()=>{
      t+=0.003;
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const model=m4(rx(0.3),ry(t*0.3));
      const view=tr(0,-0.3,-6);
      const mvp=m4(pr(0.8,canvas.width/canvas.height,0.1,100),m4(view,model));
      gl.uniformMatrix4fv(uM,false,mvp);
      gl.bindBuffer(gl.ARRAY_BUFFER,pb); gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,cb); gl.vertexAttribPointer(aC,3,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.POINTS,0,N);
      animRef.current=requestAnimationFrame(render);
    };
    render();
    return ()=>{ window.removeEventListener("resize",resize); cancelAnimationFrame(animRef.current); gl.deleteProgram(prog); };
  }, [theme]);
  return <canvas ref={canvasRef} style={{ position:"fixed",inset:0,zIndex:0,pointerEvents:"none",opacity:0.55 }} />;
}

// ─── SECTIONS ─────────────────────────────────────────────────────────────────
function HeroSection({ theme, setActive }) {
  return (
    <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",textAlign:"center",padding:"0 20px",position:"relative" }}>
      <div style={{ animation:"fadeInDown 1s ease" }}><BatLogo3D size={140} theme={theme} /></div>
      <div style={{ marginTop:8, animation:"fadeInUp 1s ease 0.3s both" }}><GlitchText text="BRUCE WAYNE" size={52} theme={theme} /></div>
      <div style={{ marginTop:16, animation:"fadeInUp 1s ease 0.5s both" }}>
        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:18, color:theme.muted }}>
          <Typewriter texts={["Full-Stack Developer","WebGL Architect","React Specialist","3D Experience Creator","Dark Knight of Code"]} theme={theme} />
        </span>
      </div>
      <p style={{ color:theme.muted, maxWidth:520, marginTop:24, fontFamily:"'Crimson Text',serif", fontSize:18, lineHeight:1.8, animation:"fadeInUp 1s ease 0.7s both" }}>
        I am the night. I am the code. Building immersive digital experiences from the shadows of Gotham — one commit at a time.
      </p>
      <div style={{ display:"flex", gap:16, marginTop:40, animation:"fadeInUp 1s ease 0.9s both" }}>
        <button onClick={()=>{setActive("CONTACT");playClick();}}
          onMouseEnter={e=>{e.currentTarget.style.boxShadow=`0 0 50px ${theme.accent}`;e.currentTarget.style.transform="scale(1.05)";}}
          onMouseLeave={e=>{e.currentTarget.style.boxShadow=`0 0 30px ${theme.accentGlow}`;e.currentTarget.style.transform="scale(1)";}}
          style={{ background:theme.accent, color:theme.bg, border:"none", padding:"14px 36px", fontFamily:"'Cinzel',serif", fontSize:13, letterSpacing:"0.2em", cursor:"pointer", boxShadow:`0 0 30px ${theme.accentGlow}`, transition:"all 0.3s", fontWeight:700 }}>HIRE THE DARK KNIGHT</button>
        <button onClick={()=>{setActive("PROJECTS");playClick();}}
          onMouseEnter={e=>{e.currentTarget.style.background=`${theme.accent}11`;}}
          onMouseLeave={e=>{e.currentTarget.style.background="transparent";}}
          style={{ background:"transparent", color:theme.accent, border:`1px solid ${theme.accent}88`, padding:"14px 36px", fontFamily:"'Cinzel',serif", fontSize:13, letterSpacing:"0.2em", cursor:"pointer", transition:"all 0.3s" }}>VIEW WORK</button>
      </div>
      <div style={{ position:"absolute", bottom:40, animation:"float 2s ease-in-out infinite" }}>
        <div style={{ width:24,height:40,border:`2px solid ${theme.accent}55`,borderRadius:12,display:"flex",justifyContent:"center",paddingTop:6 }}>
          <div style={{ width:4,height:8,background:theme.accent,borderRadius:2,animation:"scrollDot 1.5s ease-in-out infinite" }} />
        </div>
      </div>
    </section>
  );
}

function AboutSection({ theme }) {
  return (
    <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"80px 40px" }}>
      <div style={{ maxWidth:1100,width:"100%",display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"center" }}>
        <div style={{ display:"flex",justifyContent:"center" }}>
          <div style={{ width:320,background:`linear-gradient(135deg,${theme.surface},${theme.surfaceHover})`,border:`1px solid ${theme.border}`,borderRadius:4,position:"relative",overflow:"hidden",boxShadow:`0 0 60px ${theme.accent}11,inset 0 1px 0 ${theme.border}`,padding:32 }}>
            <BatLogo3D size={90} theme={theme} />
            <div style={{ marginTop:20 }}>
              {["Wayne Enterprises CEO","Vigilante Developer","Master of Code","Dark Knight of UI/UX"].map((t,i)=>(
                <div key={i} style={{ borderLeft:`2px solid ${theme.accent}`,paddingLeft:12,marginBottom:12,color:theme.muted,fontSize:13,fontFamily:"'JetBrains Mono',monospace",animation:`fadeInLeft 0.5s ease ${i*0.1}s both` }}>{t}</div>
              ))}
            </div>
            <div style={{ position:"absolute",bottom:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${theme.accent},transparent)` }} />
          </div>
        </div>
        <div>
          <GlitchText text="THE ORIGIN" size={36} theme={theme} />
          <div style={{ height:2,width:60,background:theme.accent,marginTop:16,marginBottom:32 }} />
          <p style={{ color:theme.muted,lineHeight:1.9,fontSize:16,fontFamily:"'Crimson Text',serif",marginBottom:20 }}>
            By day, I architect enterprise-grade web applications. By night, I craft breathtaking 3D experiences that blur the line between web and art.
          </p>
          <p style={{ color:theme.muted,lineHeight:1.9,fontSize:16,fontFamily:"'Crimson Text',serif",marginBottom:32 }}>
            With over <span style={{ color:theme.accent }}>5+ years</span> fighting the forces of bad UX, I bring justice to broken interfaces and deliver pixel-perfect precision with every keystroke.
          </p>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:32 }}>
            {[{label:"Projects Shipped",value:"47+"},{label:"Clients Served",value:"23+"},{label:"Lines of Code",value:"500K+"},{label:"Bugs Defeated",value:"∞"}].map(({label,value})=>(
              <div key={label} style={{ background:theme.bg,border:`1px solid ${theme.border}`,borderRadius:4,padding:"18px 20px" }}>
                <div style={{ color:theme.accent,fontSize:26,fontFamily:"'Cinzel',serif",fontWeight:700 }}>{value}</div>
                <div style={{ color:theme.muted,fontSize:11,fontFamily:"'JetBrains Mono',monospace",marginTop:4 }}>{label}</div>
              </div>
            ))}
          </div>
          <GitHubStats theme={theme} />
        </div>
      </div>
    </section>
  );
}

function SkillsSection({ theme }) {
  const skills = [
    {name:"React / Next.js",level:96,color:theme.secondary},{name:"Three.js / WebGL",level:89,color:theme.accent},
    {name:"TypeScript",level:92,color:"#3178c6"},{name:"Node.js / Express",level:88,color:"#68a063"},
    {name:"GLSL / Shaders",level:82,color:theme.danger},{name:"CSS / Animations",level:95,color:"#e34c26"},
    {name:"PostgreSQL / Redis",level:85,color:"#336791"},{name:"Docker / DevOps",level:80,color:"#2496ed"},
  ];
  const tools = ["VS Code","Figma","Git","AWS","Vercel","Blender","Webpack","Vitest","Playwright","Nx","Turborepo","Linear"];
  return (
    <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"80px 40px" }}>
      <div style={{ maxWidth:900,width:"100%" }}>
        <div style={{ textAlign:"center",marginBottom:64 }}>
          <GlitchText text="ARSENAL" size={44} theme={theme} />
          <p style={{ color:theme.muted,marginTop:16,fontFamily:"'JetBrains Mono',monospace",fontSize:12,letterSpacing:"0.1em" }}>weapons of mass construction</p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:64,marginBottom:60 }}>
          <div>
            <h3 style={{ fontFamily:"'Cinzel',serif",color:theme.accent,fontSize:14,marginBottom:28,letterSpacing:"0.15em" }}>CORE TECHNOLOGIES</h3>
            {skills.slice(0,4).map(s=><SkillBar key={s.name} {...s} theme={theme} />)}
          </div>
          <div>
            <h3 style={{ fontFamily:"'Cinzel',serif",color:theme.secondary,fontSize:14,marginBottom:28,letterSpacing:"0.15em" }}>SPECIALIZED SKILLS</h3>
            {skills.slice(4).map(s=><SkillBar key={s.name} {...s} theme={theme} />)}
          </div>
        </div>
        <div>
          <h3 style={{ fontFamily:"'Cinzel',serif",color:theme.muted,fontSize:12,marginBottom:20,letterSpacing:"0.2em",textAlign:"center" }}>TOOLS OF THE TRADE</h3>
          <div style={{ display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10 }}>
            {tools.map(t=>(
              <div key={t} onMouseEnter={e=>{e.target.style.color=theme.accent;e.target.style.borderColor=theme.accent;e.target.style.boxShadow=`0 0 15px ${theme.accentSoft}`;playHover();}} onMouseLeave={e=>{e.target.style.color=theme.muted;e.target.style.borderColor=theme.border;e.target.style.boxShadow="none";}}
                style={{ padding:"9px 18px",border:`1px solid ${theme.border}`,color:theme.muted,fontFamily:"'JetBrains Mono',monospace",fontSize:11,letterSpacing:"0.1em",transition:"all 0.3s",cursor:"default" }}>{t}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectsSection({ theme }) {
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const projects = [
    { title:"ARKHAM WEB ENGINE", desc:"Real-time WebGL 3D environment renderer with dynamic shadows, PBR materials, and physics.", longDesc:"A cutting-edge WebGL2 rendering engine built from scratch, featuring physically-based rendering, real-time shadows, post-processing effects, and a custom ECS architecture. Handles 100K+ geometry instances at 60fps with intelligent LOD management.", tags:["Three.js","WebGL2","GLSL","React","WASM"], color:THEMES.batman.accent, icon:"⚡", cat:"3D", stats:[{label:"RENDER FPS",value:"60+"},{label:"DRAW CALLS",value:"<200"},{label:"BUNDLE SIZE",value:"180kb"},{label:"STARS",value:"847"}] },
    { title:"GOTHAM ANALYTICS", desc:"Enterprise data visualization dashboard with animated D3 charts and real-time WebSocket feeds.", longDesc:"A full-scale business intelligence platform powering real-time analytics for 40+ enterprise clients. Features 50+ interactive chart types, live streaming data, AI-powered anomaly detection, and white-label theming support.", tags:["Next.js","D3.js","WebSocket","PostgreSQL","AI"], color:THEMES.nightwing.accent, icon:"📊", cat:"Full-Stack", stats:[{label:"ACTIVE USERS",value:"12K+"},{label:"DATA POINTS/S",value:"50K"},{label:"UPTIME",value:"99.97%"},{label:"CLIENTS",value:"43"}] },
    { title:"WAYNE INDUSTRIES CMS", desc:"Headless CMS with drag-and-drop interface builder, live preview, and zero-downtime deploys.", longDesc:"An enterprise-grade headless CMS with visual page builder, granular permission system, automated A/B testing, and multi-CDN asset delivery. Deployed across 8 regions with sub-100ms global response times.", tags:["TypeScript","Node.js","Docker","AWS","Redis"], color:"#c0392b", icon:"🏗️", cat:"Full-Stack", stats:[{label:"RESPONSE TIME",value:"<90ms"},{label:"REGIONS",value:"8"},{label:"CONTENT TYPES",value:"200+"},{label:"API CALLS/DAY",value:"5M"}] },
    { title:"NIGHTWING CHAT", desc:"E2E encrypted real-time chat with 3D avatar system, spatial audio, and WebRTC video.", longDesc:"Secure communications platform with end-to-end encryption, 3D customizable avatars, spatial audio rooms, screen sharing, and AI-powered meeting summaries. Used by 3 Fortune 500 security teams.", tags:["WebRTC","Socket.io","React","Signal Protocol","Three.js"], color:"#8e44ad", icon:"💬", cat:"Real-Time", stats:[{label:"CONCURRENT USERS",value:"50K"},{label:"MSG LATENCY",value:"<15ms"},{label:"ENCRYPTION",value:"E2E"},{label:"RETENTION",value:"94%"}] },
    { title:"SHADOW PROTOCOL AI", desc:"LLM-powered developer toolchain with code review AI and smart documentation generation.", longDesc:"An AI-native developer productivity suite integrating with every major IDE. Features automated PR reviews, intelligent code suggestions, doc generation, and a custom fine-tuned model trained on 2M+ code commits.", tags:["OpenAI","LangChain","FastAPI","React","Python"], color:THEMES.joker.accent, icon:"🤖", cat:"AI", stats:[{label:"REVIEWS DONE",value:"180K"},{label:"TIME SAVED",value:"4h/dev/wk"},{label:"ACCURACY",value:"94%"},{label:"INTEGRATIONS",value:"12"}] },
    { title:"BATMOBILE TRACKER", desc:"Full-stack GPS fleet management with interactive 3D map and predictive maintenance AI.", longDesc:"Enterprise fleet intelligence platform managing 10K+ vehicles across 6 continents. Real-time 3D map visualization built in Mapbox GL + Three.js, route optimization via ML, and predictive maintenance saving $2M/yr per fleet.", tags:["Mapbox GL","Three.js","React","GraphQL","Python","TensorFlow"], color:"#e67e22", icon:"🚗", cat:"3D", stats:[{label:"VEHICLES TRACKED",value:"12K+"},{label:"ROUTE SAVINGS",value:"23%"},{label:"UPTIME",value:"99.99%"},{label:"COUNTRIES",value:"18"}] },
  ];

  const cats = ["ALL", "3D", "Full-Stack", "Real-Time", "AI"];
  const filtered = filter === "ALL" ? projects : projects.filter(p => p.cat === filter);

  return (
    <>
      <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"80px 40px" }}>
        <div style={{ maxWidth:1100,width:"100%" }}>
          <div style={{ textAlign:"center",marginBottom:48 }}>
            <GlitchText text="OPERATIONS" size={44} theme={theme} />
            <p style={{ color:theme.muted,marginTop:16,fontFamily:"'JetBrains Mono',monospace",fontSize:12 }}>classified mission files · click to expand</p>
            <div style={{ display:"flex",justifyContent:"center",gap:8,marginTop:24 }}>
              {cats.map(c=>(
                <button key={c} onClick={()=>{setFilter(c);playClick();}}
                  style={{ background:filter===c?theme.accent:"transparent", color:filter===c?theme.bg:theme.muted, border:`1px solid ${filter===c?theme.accent:theme.border}`, padding:"7px 18px", fontFamily:"'JetBrains Mono',monospace", fontSize:11, letterSpacing:"0.1em", cursor:"pointer", transition:"all 0.3s" }}>{c}</button>
              ))}
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20 }}>
            {filtered.map(p=><ProjectCard key={p.title} project={p} theme={theme} onClick={setModal} />)}
          </div>
        </div>
      </section>
      {modal && <ProjectModal project={modal} onClose={()=>setModal(null)} theme={theme} />}
    </>
  );
}

function ContactSection({ theme }) {
  const [status, setStatus] = useState("idle");
  const [form, setForm] = useState({name:"",email:"",message:""});
  const inp = { width:"100%",background:theme.surface,border:`1px solid ${theme.border}`,color:theme.text,padding:"14px 16px",fontFamily:"'JetBrains Mono',monospace",fontSize:13,outline:"none",transition:"border-color 0.3s",boxSizing:"border-box" };
  return (
    <section style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"80px 40px" }}>
      <div style={{ maxWidth:680,width:"100%",textAlign:"center" }}>
        <GlitchText text="SIGNAL ME" size={44} theme={theme} />
        <p style={{ color:theme.muted,marginTop:16,marginBottom:48,fontFamily:"'JetBrains Mono',monospace",fontSize:12,letterSpacing:"0.1em" }}>activate the bat-signal · response within 24h</p>
        {status==="sent"?(
          <div style={{ padding:60,border:`1px solid ${theme.accent}`,color:theme.accent,fontFamily:"'Cinzel',serif",fontSize:20,letterSpacing:"0.1em",boxShadow:`0 0 40px ${theme.accentSoft}` }}>
            <BatLogo3D size={80} theme={theme} />
            <div style={{ marginTop:20 }}>SIGNAL RECEIVED</div>
            <div style={{ fontSize:13,color:theme.muted,marginTop:12,fontFamily:"'JetBrains Mono',monospace" }}>I'll be in touch from the Batcave.</div>
          </div>
        ):(
          <div style={{ display:"flex",flexDirection:"column",gap:14,textAlign:"left" }}>
            <input placeholder="YOUR NAME" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} style={inp} onFocus={e=>e.target.style.borderColor=theme.accent} onBlur={e=>e.target.style.borderColor=theme.border} />
            <input placeholder="YOUR EMAIL" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} style={inp} onFocus={e=>e.target.style.borderColor=theme.accent} onBlur={e=>e.target.style.borderColor=theme.border} />
            <textarea placeholder="YOUR MESSAGE" rows={6} value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} style={{...inp,resize:"none"}} onFocus={e=>e.target.style.borderColor=theme.accent} onBlur={e=>e.target.style.borderColor=theme.border} />
            <button onClick={()=>{setStatus("sending");playClick();setTimeout(()=>setStatus("sent"),2200);}}
              style={{ background:status==="sending"?"transparent":theme.accent, color:status==="sending"?theme.accent:theme.bg, border:`1px solid ${theme.accent}`, padding:"15px", fontFamily:"'Cinzel',serif", fontSize:13, letterSpacing:"0.2em", cursor:"pointer", transition:"all 0.3s", animation:status==="sending"?"pulse 0.6s ease-in-out infinite":"none", fontWeight:700 }}>
              {status==="sending"?"TRANSMITTING SIGNAL...":"⚡ ACTIVATE BAT-SIGNAL"}
            </button>
            <div style={{ display:"flex",justifyContent:"center",gap:28,marginTop:16 }}>
              {[{l:"GitHub",i:"⌨️"},{l:"LinkedIn",i:"💼"},{l:"Twitter/X",i:"🐦"},{l:"Dribbble",i:"🎨"}].map(({l,i})=>(
                <div key={l} onMouseEnter={e=>{e.target.style.color=theme.accent;playHover();}} onMouseLeave={e=>e.target.style.color=theme.muted}
                  style={{ color:theme.muted,fontFamily:"'JetBrains Mono',monospace",fontSize:11,cursor:"pointer",transition:"color 0.3s",letterSpacing:"0.1em" }}>{i} {l}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [themeKey, setThemeKey] = useState("batman");
  const [active, setActive] = useState("HOME");
  const [loading, setLoading] = useState(true);
  const [loadPct, setLoadPct] = useState(0);
  const [konami, setKonami] = useState(false);
  const [transitionIn, setTransitionIn] = useState(false);
  const theme = THEMES[themeKey];

  // Loading
  useEffect(() => {
    const t = setInterval(() => {
      setLoadPct(p => {
        if (p >= 100) { clearInterval(t); setTimeout(() => setLoading(false), 400); return 100; }
        return p + 3;
      });
    }, 40);
    return () => clearInterval(t);
  }, []);

  // Smooth section transitions
  const handleSetActive = useCallback((section) => {
    setTransitionIn(true);
    setTimeout(() => { setActive(section); setTransitionIn(false); }, 300);
  }, []);

  // Theme switch
  const handleThemeSwitch = useCallback((key) => {
    setTransitionIn(true);
    setTimeout(() => { setThemeKey(key); setTransitionIn(false); }, 200);
  }, []);

  // Konami code
  const konamiSeq = useRef([]);
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  useEffect(() => {
    const handler = (e) => {
      konamiSeq.current = [...konamiSeq.current, e.key].slice(-10);
      if (konamiSeq.current.join(",") === KONAMI.join(",")) {
        setKonami(true); playKonami();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Fix cursor follow for bat cursor ring
  useEffect(() => {
    const move = (e) => {
      const ring = document.getElementById("batcursor-ring");
      if (ring) ring.style.transform = `translate(${e.clientX - 18}px, ${e.clientY - 18}px)`;
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  const loadingMessages = ["BOOTING BATCAVE OS...","LOADING UTILITY BELT...","DECRYPTING MISSION FILES...","INITIALIZING SYSTEMS...","READY"];
  const msgIdx = Math.min(Math.floor(loadPct / 25), loadingMessages.length - 1);

  if (loading) {
    return (
      <div style={{ position:"fixed",inset:0,background:theme.bg,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",zIndex:99999 }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=JetBrains+Mono:wght@400;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');`}</style>
        <div style={{ animation:"batPulse 1s ease-in-out infinite" }}>
          <svg viewBox="0 0 200 120" fill={theme.accent} width="160" height="96">
            <path d="M100 10C60 10,20 35,5 55C20 45,40 42,55 48C45 55,38 65,38 75C48 68,60 65,70 68C75 72,78 80,80 88L100 78L120 88C122 80,125 72,130 68C140 65,152 68,162 75C162 65,155 55,145 48C160 42,180 45,195 55C180 35,140 10,100 10Z"/>
          </svg>
        </div>
        <div style={{ marginTop:40,width:260 }}>
          <div style={{ height:2,background:theme.surface,marginBottom:12 }}>
            <div style={{ height:"100%",background:theme.accent,width:`${loadPct}%`,transition:"width 0.1s linear",boxShadow:`0 0 10px ${theme.accent}` }} />
          </div>
          <div style={{ color:theme.muted,fontSize:11,fontFamily:"'JetBrains Mono',monospace",textAlign:"center",letterSpacing:"0.15em" }}>
            {loadingMessages[msgIdx]} {loadPct}%
          </div>
        </div>
      </div>
    );
  }

  const sections = { HOME:<HeroSection theme={theme} setActive={handleSetActive}/>, ABOUT:<AboutSection theme={theme}/>, SKILLS:<SkillsSection theme={theme}/>, PROJECTS:<ProjectsSection theme={theme}/>, CONTACT:<ContactSection theme={theme}/> };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=JetBrains+Mono:wght@400;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box;cursor:none!important;}
        body{background:${theme.bg};overflow-x:hidden;transition:background 0.5s ease;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:${theme.bg};}
        ::-webkit-scrollbar-thumb{background:${theme.accent}88;}
        input::placeholder,textarea::placeholder{color:${theme.muted};}
        @keyframes batPulse{0%,100%{filter:drop-shadow(0 0 20px ${theme.accentGlow})}50%{filter:drop-shadow(0 0 50px ${theme.accent})}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes scrollDot{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(10px);opacity:0}}
        @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.15);opacity:0.7}}
        @keyframes fadeInDown{from{opacity:0;transform:translateY(-30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeInUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeInLeft{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
        @keyframes shimmer{from{left:-100%}to{left:200%}}
        @keyframes modalIn{from{opacity:0;transform:scale(0.92) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes konamiIn{from{opacity:0;transform:scale(0.5)}to{opacity:1;transform:scale(1)}}
        @keyframes sectionTransition{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:768px){
          div[style*="grid-template-columns: 1fr 1fr"]{grid-template-columns:1fr!important;}
          div[style*="grid-template-columns: repeat(3"]{grid-template-columns:1fr!important;}
          nav{padding:14px 16px!important;}
          nav div:nth-child(2){display:none;}
        }
      `}</style>

      <BatSignalCursor theme={theme} />
      <GothamAtmosphere theme={theme} />
      <ParticleBg theme={theme} />

      {/* Vignette */}
      <div style={{ position:"fixed",inset:0,zIndex:2,pointerEvents:"none",background:"radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,0.65) 100%)" }} />
      {/* Scanlines */}
      <div style={{ position:"fixed",inset:0,zIndex:3,pointerEvents:"none",opacity:0.035,background:`repeating-linear-gradient(0deg,${theme.scanline} 0px,${theme.scanline} 1px,transparent 1px,transparent 3px)` }} />
      {/* Noise */}
      <div style={{ position:"fixed",inset:0,zIndex:3,pointerEvents:"none",opacity:0.025,backgroundImage:"url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48ZmlsdGVyIGlkPSJuIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iMC45IiBudW1PY3RhdmVzPSI0IiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbHRlcj0idXJsKCNuKSIgb3BhY2l0eT0iMSIvPjwvc3ZnPg==')" }} />

      {/* Section transition overlay */}
      <div style={{ position:"fixed",inset:0,zIndex:9,pointerEvents:"none",background:theme.bg,opacity:transitionIn?1:0,transition:"opacity 0.3s ease" }} />

      <Nav active={active} setActive={handleSetActive} theme={theme} themeKey={themeKey} onThemeSwitch={handleThemeSwitch} />

      <main style={{ position:"relative",zIndex:10,animation:"sectionTransition 0.5s ease" }}>
        {sections[active]}
      </main>

      <footer style={{ position:"relative",zIndex:10,borderTop:`1px solid ${theme.border}`,padding:"18px 40px",display:"flex",justifyContent:"space-between",alignItems:"center",background:`${theme.bg}cc` }}>
        <span style={{ color:theme.muted,fontSize:10,fontFamily:"'JetBrains Mono',monospace" }}>© 2024 BRUCE WAYNE · ALL RIGHTS RESERVED</span>
        <span style={{ color:theme.muted,fontSize:10,fontFamily:"'JetBrains Mono',monospace" }}>TRY: ↑↑↓↓←→←→BA</span>
        <span style={{ color:theme.muted,fontSize:10,fontFamily:"'JetBrains Mono',monospace" }}>BUILT IN GOTHAM · POWERED BY DARK MATTER</span>
      </footer>

      {konami && <KonamiEasterEgg theme={theme} onClose={()=>setKonami(false)} />}
    </>
  );
}
