import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';

/* ═══════════════════════════════════════════════════════════
   SIDE RAYS — inline WebGL (React Bits port, no ogl needed)
   Light cascading from top-right corner
═══════════════════════════════════════════════════════════ */
function SideRays({
  speed = 2.0,
  rayColor1 = '#3b6fd4',
  rayColor2 = '#6ab0ff',
  intensity = 1.8,
  spread = 1.8,
  origin = 'top-right',
  tilt = 0,
  saturation = 1.4,
  blend = 0.6,
  falloff = 1.5,
  opacity = 1.0,
}) {
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const hexToRgb = h => {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
      return m ? [parseInt(m[1],16)/255, parseInt(m[2],16)/255, parseInt(m[3],16)/255] : [1,1,1];
    };

    const vert = `attribute vec2 position; void main(){gl_Position=vec4(position,0.,1.);}`;
    const frag = `
precision highp float;
uniform float iTime,iSpeed,iIntensity,iSpread,iFlipX,iFlipY,iTilt,iSaturation,iBlend,iFalloff,iOpacity;
uniform vec2 iResolution;
uniform vec3 iRayColor1,iRayColor2;

float rayStrength(vec2 src,vec2 refDir,vec2 coord,float sA,float sB,float spd){
  vec2 d=coord-src;
  float c=dot(normalize(d),refDir);
  return clamp((.45+.15*sin(c*sA+iTime*spd))+(.3+.2*cos(-c*sB+iTime*spd)),0.,1.)
        *clamp((iResolution.x-length(d))/iResolution.x,.5,1.);
}

void main(){
  vec2 fc=gl_FragCoord.xy;
  if(iFlipX>.5) fc.x=iResolution.x-fc.x;
  if(iFlipY>.5) fc.y=iResolution.y-fc.y;
  vec2 coord=vec2(fc.x,iResolution.y-fc.y);
  vec2 src=vec2(iResolution.x*1.1,-0.5*iResolution.y);
  float rad=iTilt*3.14159/180.;
  float cs=cos(rad),sn=sin(rad);
  vec2 rel=coord-src;
  vec2 tc=vec2(rel.x*cs-rel.y*sn,rel.x*sn+rel.y*cs)+src;
  float hs=iSpread*.275;
  vec2 d1=normalize(vec2(cos(.7854+hs),sin(.7854+hs)));
  vec2 d2=normalize(vec2(cos(.7854-hs),sin(.7854-hs)));
  vec4 r1=vec4(iRayColor1,1.)*rayStrength(src,d1,tc,36.22,21.11,iSpeed);
  vec4 r2=vec4(iRayColor2,1.)*rayStrength(src,d2,tc,22.40,18.02,iSpeed*.2);
  vec4 col=r1*(1.-iBlend)*.9+r2*iBlend*.9;
  float dist=length(fc.xy-vec2(src.x,iResolution.y-src.y))/iResolution.y;
  float bright=iIntensity*.4/pow(max(dist,.001),iFalloff);
  col.rgb*=bright;
  float gray=dot(col.rgb,vec3(.299,.587,.114));
  col.rgb=mix(vec3(gray),col.rgb,iSaturation);
  col.a=max(col.r,max(col.g,col.b))*iOpacity;
  gl_FragColor=col;
}`;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog); gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const u = n => gl.getUniformLocation(prog, n);
    const locs = {
      iTime:u('iTime'), iRes:u('iResolution'), iSpeed:u('iSpeed'),
      iC1:u('iRayColor1'), iC2:u('iRayColor2'), iInt:u('iIntensity'),
      iSpr:u('iSpread'), iFlX:u('iFlipX'), iFlY:u('iFlipY'),
      iTlt:u('iTilt'), iSat:u('iSaturation'), iBlend:u('iBlend'),
      iFall:u('iFalloff'), iOp:u('iOpacity'),
    };

    const [c1, c2] = [hexToRgb(rayColor1), hexToRgb(rayColor2)];
    const flipX = (origin==='top-left'||origin==='bottom-left') ? 1 : 0;
    const flipY = (origin==='bottom-left'||origin==='bottom-right') ? 1 : 0;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      const w = container.clientWidth * dpr;
      const h = container.clientHeight * dpr;
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(locs.iRes, w, h);
    };
    window.addEventListener('resize', resize);
    resize();

    gl.uniform1f(locs.iSpeed, speed);
    gl.uniform3fv(locs.iC1, c1);
    gl.uniform3fv(locs.iC2, c2);
    gl.uniform1f(locs.iInt, intensity);
    gl.uniform1f(locs.iSpr, spread);
    gl.uniform1f(locs.iFlX, flipX);
    gl.uniform1f(locs.iFlY, flipY);
    gl.uniform1f(locs.iTlt, tilt);
    gl.uniform1f(locs.iSat, saturation);
    gl.uniform1f(locs.iBlend, blend);
    gl.uniform1f(locs.iFall, falloff);
    gl.uniform1f(locs.iOp, opacity);

    const frame = t => {
      gl.uniform1f(locs.iTime, t * 0.001);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch(e) {}
      canvas.remove();
    };
  }, []);

  return <div ref={containerRef} style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:3 }} />;
}

/* ═══════════════════════════════════════════════════════════
   COUNT UP
═══════════════════════════════════════════════════════════ */
function CountUp({ end, duration = 1400, suffix = '' }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (end === 0) return;
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * end));
      if (p < 1) requestAnimationFrame(step);
    };
    const t = setTimeout(() => requestAnimationFrame(step), 600);
    return () => clearTimeout(t);
  }, [end, duration]);
  return <>{val}{suffix}</>;
}

/* ═══════════════════════════════════════════════════════════
   MODULE CARD — photo bg, tilt on hover
═══════════════════════════════════════════════════════════ */
function ModuleCard({ to, accent, photo, index, label, sublabel, desc, delay }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const onMove = useCallback(e => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setTilt({
      x: ((e.clientX - r.left) / r.width  - 0.5) * 10,
      y: ((e.clientY - r.top)  / r.height - 0.5) * -10,
    });
  }, []);

  return (
    <Link
      to={to}
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTilt({ x:0, y:0 }); }}
      style={{
        textDecoration: 'none',
        display: 'block',
        borderRadius: '16px',
        overflow: 'hidden',
        position: 'relative',
        cursor: 'pointer',
        opacity: visible ? 1 : 0,
        transform: visible
          ? `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) translateY(${hovered ? -6 : 0}px)`
          : 'translateY(24px)',
        transition: hovered
          ? 'transform 0.2s ease, box-shadow 0.2s ease, opacity 0s'
          : `opacity 0.55s ease ${delay}ms, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}ms, box-shadow 0.3s ease`,
        boxShadow: hovered
          ? `0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px ${accent}60`
          : '0 4px 24px rgba(0,0,0,0.4)',
        willChange: 'transform',
        aspectRatio: '4/5',
      }}
    >
      {/* Photo */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `url(${photo})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        filter: `brightness(${hovered ? 0.45 : 0.3})`,
        transform: `scale(${hovered ? 1.08 : 1.03})`,
        transition: 'transform 0.65s cubic-bezier(0.22,1,0.36,1), filter 0.4s ease',
      }} />

      {/* Gradient */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(170deg, transparent 30%, rgba(4,8,18,0.96) 100%)`,
      }} />

      {/* Accent line top */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: accent,
        opacity: hovered ? 1 : 0.45,
        transition: 'opacity 0.3s',
      }} />

      {/* Content */}
      <div style={{ position:'relative', height:'100%', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'22px 22px 24px' }}>
        {/* Top row */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <span style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: '11px', fontWeight: 500,
            letterSpacing: '0.1em',
            color: accent,
            background: `${accent}18`,
            border: `1px solid ${accent}40`,
            padding: '3px 9px', borderRadius: '5px',
          }}>
            {String(index).padStart(2,'0')}
          </span>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            border: `1px solid ${accent}50`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${accent}12`,
            transform: hovered ? 'translate(2px,-2px)' : 'none',
            transition: 'transform 0.25s ease, opacity 0.25s',
            opacity: hovered ? 1 : 0.5,
          }}>
            <svg width="12" height="12" fill="none" stroke={accent} strokeWidth="2">
              <path d="M2 10L10 2M10 2H5M10 2v5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        {/* Bottom text */}
        <div>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: '10px', letterSpacing: '0.1em',
            color: accent, textTransform: 'uppercase',
            marginBottom: '6px', opacity: 0.9,
          }}>
            {sublabel}
          </div>
          <h3 style={{
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            fontSize: '17px', fontWeight: 700,
            color: '#fff', margin: '0 0 8px 0',
            lineHeight: 1.2, letterSpacing: '-0.02em',
          }}>
            {label}
          </h3>
          <p style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '12px', color: 'rgba(255,255,255,0.48)',
            margin: 0, lineHeight: 1.6,
          }}>
            {desc}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════════
   KPI CARD
═══════════════════════════════════════════════════════════ */
function KpiCard({ dot, num, label, delay }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      flex: 1, minWidth: 0,
      padding: '18px 20px',
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '14px',
      opacity: vis ? 1 : 0,
      transform: vis ? 'none' : 'translateY(10px)',
      transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
        <div style={{ width:7, height:7, borderRadius:'50%', background: dot, flexShrink:0 }} />
        <span style={{
          fontFamily:"'DM Mono',monospace", fontSize:'10px',
          letterSpacing:'0.1em', color:'rgba(255,255,255,0.38)',
          textTransform:'uppercase',
        }}>{label}</span>
      </div>
      <div style={{
        fontFamily:"'Space Grotesk',sans-serif",
        fontSize:'28px', fontWeight:700, color:'#fff', lineHeight:1,
      }}>
        <CountUp end={num} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MODULES DATA
═══════════════════════════════════════════════════════════ */
const MODULES = [
  {
    to: '/responsable/supervision',
    accent: '#3B82F6',
    photo: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80',
    label: 'Supervision Helpdesk',
    sublabel: 'Temps réel',
    desc: 'Tickets, Smart Dispatch et suivi des interventions.',
  },
  {
    to: '/responsable/parc',
    accent: '#10B981',
    photo: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?w=600&q=80',
    label: 'Parc Informatique',
    sublabel: 'Inventaire',
    desc: 'Serveurs, routeurs, climatiseurs — état du matériel.',
  },
  {
    to: '/responsable/preventif',
    accent: '#F59E0B',
    photo: 'https://images.unsplash.com/photo-1581092583537-20d51b4b4f1b?w=600&q=80',
    label: 'Maintenance Préventive',
    sublabel: 'Planification',
    desc: 'Planifiez les opérations pour anticiper les pannes.',
  },
  {
    to: '/responsable/rapports',
    accent: '#A78BFA',
    photo: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&q=80',
    label: 'Rapports & Validations',
    sublabel: 'Clôture',
    desc: 'Lisez et approuvez les rapports soumis par les techniciens.',
  },
];

const KPIS = [
  { dot:'#3B82F6', num:0, label:'Tickets ouverts' },
  { dot:'#10B981', num:0, label:'Équipements actifs' },
  { dot:'#F59E0B', num:0, label:'Interventions ce mois' },
  { dot:'#A78BFA', num:0, label:'Rapports en attente' },
];

/* ═══════════════════════════════════════════════════════════
   PAGE ROOT
═══════════════════════════════════════════════════════════ */
export default function WelcomeResponsable() {
  const userName = localStorage.getItem('user_name') || 'Responsable';
  const userRole = localStorage.getItem('user_role') || 'Supervision';
  const firstName = userName.split(' ')[0];

  const now = new Date();
  const h = now.getHours();
  const greeting = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const dateStr = now.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=Inter:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

        .rp-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: #06090f;
          color: #fff;
          font-family: 'Inter', system-ui, sans-serif;
          overflow-x: hidden;
        }

        /* ── Nav ── */
        .rp-nav-wrap {
          position: relative;
          z-index: 20;
          background: rgba(6,9,15,0.75);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        /* ── Hero ── */
        .rp-hero {
          position: relative;
          overflow: hidden;
          padding: 68px 56px 52px;
          min-height: 380px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }
        .rp-hero-photo {
          position: absolute;
          inset: 0;
          background-image: url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1800&q=80');
          background-size: cover;
          background-position: center 45%;
          filter: brightness(0.18) saturate(0.6);
        }
        .rp-hero-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(6,9,15,0.3) 0%, rgba(6,9,15,0) 40%, rgba(6,9,15,1) 100%);
        }
        .rp-hero-content {
          position: relative;
          z-index: 10;
          max-width: 1160px;
          width: 100%;
        }
        .rp-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.15em;
          color: rgba(255,255,255,0.35);
          text-transform: uppercase;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rp-eyebrow::before {
          content: '';
          display: inline-block;
          width: 28px; height: 1px;
          background: rgba(255,255,255,0.22);
        }
        .rp-headline {
          font-family: 'Space Grotesk', system-ui, sans-serif;
          font-size: clamp(48px, 7.5vw, 96px);
          font-weight: 700;
          line-height: 0.95;
          letter-spacing: -0.04em;
          color: #fff;
          margin-bottom: 20px;
        }
        .rp-headline-name {
          color: #3B82F6;
          display: block;
        }
        .rp-date {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: rgba(255,255,255,0.35);
          letter-spacing: 0.04em;
        }

        /* ── Body ── */
        .rp-body {
          max-width: 1160px;
          width: 100%;
          margin: 0 auto;
          padding: 0 56px 64px;
        }

        /* ── KPI row ── */
        .rp-kpi-row {
          display: flex;
          gap: 14px;
          padding: 32px 0 40px;
          border-top: 1px solid rgba(255,255,255,0.07);
        }

        /* ── Section label ── */
        .rp-section-label {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.14em;
          color: rgba(255,255,255,0.28);
          text-transform: uppercase;
          margin-bottom: 18px;
        }

        /* ── Cards grid ── */
        .rp-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        @media (max-width: 1080px) { .rp-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) {
          .rp-grid { grid-template-columns: 1fr; }
          .rp-hero { padding: 52px 24px 40px; }
          .rp-body { padding: 0 24px 48px; }
          .rp-kpi-row { flex-wrap: wrap; }
        }
      `}</style>

      <div className="rp-root">
        {/* Nav */}
        <div className="rp-nav-wrap">
          <NavBar
            utilisateur={userName} role={userRole} homeLink="/responsable"
            liens={[
              { nom:'Accueil',           path:'/responsable' },
              { nom:'Supervision',        path:'/responsable/supervision' },
              { nom:'Parc Informatique',  path:'/responsable/parc' },
              { nom:'Préventif',          path:'/responsable/preventif' },
              { nom:'Rapports',           path:'/responsable/rapports' },
            ]}
          />
        </div>

        {/* ── Hero ── */}
        <div className="rp-hero">
          <div className="rp-hero-photo" />
          <div className="rp-hero-vignette" />

          {/* SideRays — top-right light cascade */}
          <SideRays
            speed={2.0}
            rayColor1="#1d4ed8"
            rayColor2="#60a5fa"
            intensity={2.2}
            spread={2.0}
            origin="top-right"
            tilt={0}
            saturation={1.6}
            blend={0.65}
            falloff={1.5}
            opacity={0.85}
          />

          <div className="rp-hero-content">
            <p className="rp-eyebrow">{userRole} · Portail Maintenance</p>
            <h1 className="rp-headline">
              {greeting},
              <span className="rp-headline-name">{firstName}.</span>
            </h1>
            <p className="rp-date">{dateStr}</p>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="rp-body">
          {/* KPIs */}
          <div className="rp-kpi-row">
            {KPIS.map((k, i) => (
              <KpiCard key={k.label} {...k} delay={200 + i * 80} />
            ))}
          </div>

          {/* Cards */}
          <p className="rp-section-label">Modules disponibles</p>
          <div className="rp-grid">
            {MODULES.map((m, i) => (
              <ModuleCard key={m.to} {...m} index={i+1} delay={400 + i * 90} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}