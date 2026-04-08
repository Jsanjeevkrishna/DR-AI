import React, { useRef, useMemo, useState, useCallback } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, Html, Center } from '@react-three/drei';

const BODY_ZONES = [
  { zone: 'head',          minY: 0.85, maxY: 1.00, label: '🧠 Head' },
  { zone: 'chest',         minY: 0.70, maxY: 0.85, label: '🫁 Chest' },
  { zone: 'stomach',       minY: 0.55, maxY: 0.70, label: '🫃 Stomach' },
  { zone: 'abdomen',       minY: 0.42, maxY: 0.55, label: '🔵 Abdomen' },
  { zone: 'private_parts', minY: 0.30, maxY: 0.42, label: '🔒 Pelvic' },
  { zone: 'legs',          minY: 0.00, maxY: 0.30, label: '🦵 Legs' },
];

const MARKER_COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#8b5cf6','#ec4899','#14b8a6'];

/* ── Glass Sphere — tighter fit around model ── */
function GlassSphere() {
  const R = 1.85; // Tight sphere matching model bounds
  return (
    <group>
      <mesh>
        <sphereGeometry args={[R, 64, 64]} />
        <meshPhysicalMaterial color="#10b981" transparent opacity={0.05} roughness={0} metalness={0.1} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[R + 0.02, 16, 16]} />
        <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.20} />
      </mesh>
      {/* Equator ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R + 0.02, 0.010, 8, 120]} />
        <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={2} transparent opacity={0.75} />
      </mesh>
      {/* Vertical ring */}
      <mesh>
        <torusGeometry args={[R + 0.02, 0.006, 8, 120]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.2} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/* ── Particle ring — matches sphere radius ── */
function ParticleRing() {
  const ref = useRef();
  const R = 1.88;
  const COUNT = 70;
  const positions = useMemo(() => {
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const angle = (i / COUNT) * Math.PI * 2;
      const r = R + (Math.random() - 0.5) * 0.06;
      arr[i * 3]     = Math.cos(angle) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 0.25;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, []);
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.45; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#34d399" size={0.035} transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

/* ── Auto rotate when idle ── */
function AutoRotate({ active, children }) {
  const ref = useRef();
  useFrame((_, delta) => { if (ref.current && !active) ref.current.rotation.y += delta * 0.15; });
  return <group ref={ref}>{children}</group>;
}

/* ── Ripple pulse on click ── */
function RipplePulse({ position, color, onDone }) {
  const outerRef = useRef();
  const innerRef = useRef();
  const elapsed  = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const t = Math.min(elapsed.current / 1.4, 1);
    if (outerRef.current) { outerRef.current.scale.setScalar(1 + t * 3.5); outerRef.current.material.opacity = (1 - t) * 0.9; }
    if (innerRef.current) { innerRef.current.scale.setScalar(1 + t * 1.8); innerRef.current.material.opacity = (1 - t) * 0.5; }
    if (t >= 1) onDone();
  });
  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh ref={outerRef}><torusGeometry args={[0.09, 0.012, 8, 48]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} transparent opacity={0.9} depthWrite={false} /></mesh>
      <mesh ref={innerRef}><torusGeometry args={[0.09, 0.007, 8, 48]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} transparent opacity={0.5} depthWrite={false} /></mesh>
    </group>
  );
}

/* ── Pulsing ring on persistent marker ── */
function PulsingRing({ color }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      const t = (Math.sin(state.clock.elapsedTime * 2.5) + 1) / 2;
      ref.current.scale.setScalar(1 + t * 0.7);
      ref.current.material.opacity = 0.4 - t * 0.3;
    }
  });
  return <mesh ref={ref}><torusGeometry args={[0.08, 0.006, 8, 32]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} transparent opacity={0.4} depthWrite={false} /></mesh>;
}

/* ── Persistent tracked marker ── */
function TrackMarker({ point, color, label, index }) {
  return (
    <group position={[point.x, point.y, point.z]}>
      <mesh><sphereGeometry args={[0.05, 16, 16]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} /></mesh>
      <PulsingRing color={color} />
      <Html distanceFactor={7} position={[0, 0.18, 0]} center>
        <div style={{ background: `rgba(0,0,0,0.8)`, border: `1px solid ${color}`, color, padding: '2px 8px', borderRadius: 8, fontWeight: 700, fontSize: '0.7rem', boxShadow: `0 0 8px ${color}55`, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
          {index + 1}. {label}
        </div>
      </Html>
    </group>
  );
}

/* ── Human Model ── */
function GenderModel({ gender, onModelClick }) {
  const modelPath = gender === 'male' ? '/models/male.glb' : '/models/female.glb';
  const { scene } = useGLTF(modelPath);
  const groupRef  = useRef();
  const baseScale = gender === 'male' ? 120.0 : 2.0;

  const handleClick = (e) => {
    e.stopPropagation();
    if (!groupRef.current) return;
    const box = new THREE.Box3().setFromObject(groupRef.current);
    const modelHeight  = box.max.y - box.min.y;
    const modelCenterX = (box.min.x + box.max.x) / 2;
    const modelWidth   = box.max.x - box.min.x;
    if (modelHeight === 0) return;
    const normalizedY = (e.point.y - box.min.y) / modelHeight;
    const normalizedX = Math.abs(e.point.x - modelCenterX) / (modelWidth / 2);
    let part = 'chest';
    for (const z of BODY_ZONES) { if (normalizedY >= z.minY && normalizedY < z.maxY) { part = z.zone; break; } }
    if (normalizedX > 0.80 && normalizedY >= 0.30 && normalizedY <= 0.78) part = 'hands';
    if (e.point.z < -0.05 && normalizedY >= 0.25 && normalizedY <= 0.85) part = 'spine';
    onModelClick(e.point, part);
  };

  return (
    <Center position={[0, 0.2, 0]}>
      <group ref={groupRef} scale={baseScale}>
        <primitive object={scene} onClick={handleClick}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'crosshair'; }}
          onPointerOut={() => { document.body.style.cursor = 'auto'; }} />
      </group>
    </Center>
  );
}

/* ══════════ MAIN EXPORT ══════════ */
export default function HumanBodyMap({ gender, onBodyPartSelect, onMultiDiagnosis, diagnosisImageUrl }) {
  const [trackedPoints, setTrackedPoints] = useState([]);
  const [ripples,       setRipples]       = useState([]);
  const [zoneLabel,     setZoneLabel]     = useState(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [analyzing,     setAnalyzing]     = useState(false);
  const [multiResult,   setMultiResult]   = useState(null);
  const nextId = useRef(0);

  const handleModelClick = useCallback((point, part) => {
    const id    = nextId.current++;
    const color = MARKER_COLORS[trackedPoints.length % MARKER_COLORS.length];
    const zone  = BODY_ZONES.find(z => z.zone === part) || { label: '📍 ' + part };
    setZoneLabel(zone.label);
    // Prevent duplicate part additions
    if (!trackedPoints.find(tp => tp.part === part)) {
      setTrackedPoints(prev => [...prev, { id, point, part, color, label: zone.label }]);
    }
    setRipples(prev => [...prev, { id, point, color }]);
    onBodyPartSelect(part);
    setMultiResult(null); // clear old result on new click
  }, [trackedPoints, onBodyPartSelect]);

  const removeRipple = useCallback((id) => setRipples(prev => prev.filter(r => r.id !== id)), []);

  const clearAll = () => { setTrackedPoints([]); setRipples([]); setZoneLabel(null); setMultiResult(null); };

  const analyzeAll = async () => {
    if (trackedPoints.length < 2 || analyzing) return;
    setAnalyzing(true);
    try {
      const parts = trackedPoints.map(tp => tp.part);
      const res = await fetch('http://localhost:5000/api/analyze-multi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bodyParts: parts, gender }),
      });
      const data = await res.json();
      setMultiResult(data);
      if (onMultiDiagnosis) onMultiDiagnosis(data);
    } catch (err) {
      console.error('Multi-analyze failed:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column' }}>

      {/* ── 3D Canvas ── */}
      <div
        style={{ flex: 1, position: 'relative', minHeight: 0 }}
        onPointerDown={() => setIsInteracting(true)}
        onPointerUp={() => setIsInteracting(false)}
      >
        <Canvas camera={{ position: [0, 0.8, 8.5], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={1.1} />
          <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#34d399" />
          <pointLight position={[0, 3, 0]} intensity={0.5} color="#10b981" distance={7} />
          <Environment preset="city" />

          <GlassSphere />
          <ParticleRing />

          <React.Suspense fallback={null}>
            <AutoRotate active={isInteracting}>
              <GenderModel gender={gender} onModelClick={handleModelClick} />
            </AutoRotate>
          </React.Suspense>

          {ripples.map(r => <RipplePulse key={r.id} position={r.point} color={r.color} onDone={() => removeRipple(r.id)} />)}
          {trackedPoints.map((tp, i) => <TrackMarker key={tp.id} point={tp.point} color={tp.color} label={tp.label} index={i} />)}

          <OrbitControls makeDefault enableZoom={true} enablePan={false} minDistance={3.5} maxDistance={12} minPolarAngle={Math.PI / 6} maxPolarAngle={Math.PI / 1.3} rotateSpeed={0.6} zoomSpeed={0.7} />
        </Canvas>

        {/* Zone badge */}
        {zoneLabel && (
          <div style={{ position:'absolute', top:12, left:'50%', transform:'translateX(-50%)', background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.4)', color:'#34d399', padding:'4px 16px', borderRadius:20, fontSize:'0.82rem', fontWeight:600, backdropFilter:'blur(8px)', pointerEvents:'none', whiteSpace:'nowrap' }}>
            Pinned: {zoneLabel}
          </div>
        )}

        {/* ── Smart Symptom Panel (top-right) ── */}
        {trackedPoints.length > 0 && (
          <div style={{ position:'absolute', top:12, right:12, background:'rgba(6,18,32,0.90)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:14, padding:'10px 14px', minWidth:190, backdropFilter:'blur(12px)', zIndex:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
              <span style={{ fontSize:'0.72rem', color:'#34d399', fontWeight:700 }}>🩹 PAIN AREAS ({trackedPoints.length})</span>
              <button onClick={clearAll} style={{ background:'rgba(239,68,68,0.2)', border:'1px solid rgba(239,68,68,0.4)', color:'#ef4444', fontSize:'0.65rem', padding:'1px 7px', borderRadius:8, cursor:'pointer', fontWeight:600 }}>Clear</button>
            </div>

            {trackedPoints.map((tp, i) => (
              <div key={tp.id} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:5 }}>
                <span style={{ width:9, height:9, borderRadius:'50%', background:tp.color, display:'inline-block', boxShadow:`0 0 5px ${tp.color}`, flexShrink:0 }} />
                <span style={{ fontSize:'0.75rem', color:'#f0fdf4' }}>{tp.label}</span>
              </div>
            ))}

            {/* Analyze button — only show if 2+ parts marked */}
            {trackedPoints.length >= 2 && !multiResult && (
              <button
                onClick={analyzeAll}
                disabled={analyzing}
                style={{
                  marginTop:10, width:'100%', padding:'7px 0',
                  background: analyzing ? 'rgba(16,185,129,0.2)' : 'linear-gradient(135deg,#10b981,#059669)',
                  border:'none', borderRadius:10, color:'#fff', fontWeight:700,
                  fontSize:'0.78rem', cursor: analyzing ? 'wait' : 'pointer',
                  boxShadow:'0 0 12px rgba(16,185,129,0.4)', transition:'all 0.2s',
                }}
              >
                {analyzing ? '⏳ Analyzing...' : '🔬 Diagnose All Symptoms'}
              </button>
            )}

            {/* Combined result */}
            {multiResult && (
              <div style={{ marginTop:10, borderTop:'1px solid rgba(16,185,129,0.2)', paddingTop:10 }}>
                <div style={{ fontSize:'0.7rem', color:'#34d399', fontWeight:700, marginBottom:4 }}>🧬 COMBINED DIAGNOSIS</div>
                <div style={{ fontSize:'0.82rem', color:'#fbbf24', fontWeight:700, marginBottom:4 }}>{multiResult.condition}</div>
                <div style={{ width:'100%', height:5, background:'rgba(0,0,0,0.3)', borderRadius:3, marginBottom:5 }}>
                  <div style={{ width:`${multiResult.probability * 100}%`, height:'100%', background:'linear-gradient(90deg,#10b981,#34d399)', borderRadius:3 }} />
                </div>
                <div style={{ fontSize:'0.7rem', color:'#94a3b8', lineHeight:1.45 }}>{multiResult.explanation}</div>
                <div style={{ marginTop:6, fontSize:'0.68rem', color:'#f59e0b', fontStyle:'italic' }}>⚕️ {multiResult.recommendation}</div>
              </div>
            )}
          </div>
        )}

        {/* Hint */}
        <div style={{ position:'absolute', bottom:10, left:0, right:0, textAlign:'center', pointerEvents:'none' }}>
          <span style={{ background:'rgba(0,0,0,0.5)', padding:'3px 12px', borderRadius:10, fontSize:'0.72rem', color:'#94a3b8' }}>
            🖱 Mark all pain areas → click Diagnose • Drag to rotate
          </span>
        </div>
      </div>

      {/* Image removed from here — lives in left panel only */}
    </div>
  );
}
