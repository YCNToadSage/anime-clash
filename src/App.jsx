import { useState, useEffect, useRef, useCallback } from "react";

const PREBUILT_CHARACTERS = [
{
id: "goku",
name: "Son Goku",
title: "Defender of Earth",
series: "Dragon Ball",
color: "#FFD700",
aura: "#FF6B00",
hp: 100,
stamina: 100,
power: 92,
defense: 78,
speed: 88,
signature: "Kamehameha",
avatar: "G",
description: "The legendary Saiyan of Earth who pushes beyond all limits.",
abilities: ["Kamehameha", "Instant Transmission", "Ultra Instinct"],
},
{
id: "naruto",
name: "Naruto Uzumaki",
title: "The Seventh Hokage",
series: "Naruto",
color: "#FF6B00",
aura: "#FFD700",
hp: 100,
stamina: 100,
power: 88,
defense: 82,
speed: 85,
signature: "Rasenshuriken",
avatar: "N",
description: "The unpredictable ninja who never gives up on his nindo.",
abilities: ["Rasengan Barrage", "Tailed Beast Bomb", "Six Paths Sage Mode"],
},
{
id: "ichigo",
name: "Ichigo Kurosaki",
title: "Substitute Soul Reaper",
series: "Bleach",
color: "#00BFFF",
aura: "#8B00FF",
hp: 100,
stamina: 100,
power: 90,
defense: 75,
speed: 93,
signature: "Getsuga Tensho",
avatar: "I",
description: "A Soul Reaper with the power of both Hollow and Quincy.",
abilities: ["Getsuga Tensho", "Bankai: Tensa Zangetsu", "Final Getsuga"],
},
{
id: "saitama",
name: "Saitama",
title: "The One Punch Man",
series: "One Punch Man",
color: "#FFFF00",
aura: "#FF0000",
hp: 100,
stamina: 100,
power: 99,
defense: 99,
speed: 97,
signature: "Serious Punch",
avatar: "S",
description: "A hero who ended his own excitement by becoming too strong.",
abilities: ["Normal Punch", "Consecutive Normal Punches", "Serious Punch"],
},
{
id: "zoro",
name: "Roronoa Zoro",
title: "King of Hell",
series: "One Piece",
color: "#00FF88",
aura: "#006633",
hp: 100,
stamina: 100,
power: 87,
defense: 90,
speed: 80,
signature: "Asura: Ichibugin",
avatar: "Z",
description: "A swordsman who walks straight into hell without flinching.",
abilities: ["Onigiri", "Santoryu: Ashura", "King of Hell"],
},
{
id: "madara",
name: "Madara Uchiha",
title: "Ghost of the Uchiha",
series: "Naruto Shippuden",
color: "#FF0040",
aura: "#8B0000",
hp: 100,
stamina: 100,
power: 95,
defense: 88,
speed: 82,
signature: "Limbo: Border Jail",
avatar: "M",
description: "The shinobi who could control the nine tails, and take over the world with a mere gaze.",
abilities: ["Susanoo Barrage", "Limbo Clones", "Infinite Tsukuyomi"],
},
];

const BATTLE_MOVES = [
{ id: "push", label: "PUSH HARDER", icon: "zap", stamCost: 20, mult: 1.4, desc: "Surge your energy beyond limits" },
{ id: "hold", label: "HOLD CONTROL", icon: "shield", stamCost: 8, mult: 0.9, desc: "Steady pressure, conserve stamina" },
{ id: "charge", label: "CHARGE UP", icon: "refresh", stamCost: 0, mult: 0.7, desc: "Build power for next turn (+15 stam)" },
{ id: "technique", label: "SECRET TECHNIQUE", icon: "star", stamCost: 35, mult: 1.8, desc: "Unleash your signature move" },
{ id: "endure", label: "ENDURE", icon: "fist", stamCost: 5, mult: 1.0, desc: "Absorb the clash, hold your ground" },
];

const MOVE_ICONS = { zap: "lightning", shield: "shield", refresh: "refresh", star: "star", fist: "fist" };

const COMMENTARY = {
push: [
"The ground cracks beneath the pressure!",
"INCREDIBLE FORCE- the shockwave splits the sky!",
"They are pushing with everything they have!",
"The air itself is screaming!",
],
hold: [
"Steady… like a mountain unmoved.",
"Perfect control - not a single watt wasted.",
"The clash locks into a stalemate of iron will.",
"Eyes sharp, breath controlled.",
],
charge: [
"Energy floods into every cell…",
"The aura EXPANDS - drawing power from the atmosphere!",
"They are gathering something catastrophic.",
"Thats... Thats too much energy!",
],
technique: [
"SIGNATURE MOVE ACTIVATED- THE CROWD GOES SILENT!",
"THIS IS THEIR ULTIMATE- NOTHING HELD BACK!",
"THE SKY SPLITS- THE EARTH TREMBLES!",
"WITNESS THE PINNACLE OF THEIR POWER!!",
],
endure: [
"They absorb the hit- teeth clenched, feet dug in.",
"Impossibly, they stand their ground!",
"Sheer will. Nothing more. Nothing less.",
"The pain only sharpens their focus.",
],
};

function useAudio() {
const ctx = useRef(null);
const getCtx = () => {
if (!ctx.current) ctx.current = new (window.AudioContext || window.webkitAudioContext)();
return ctx.current;
};
const playTone = (freq, dur, type, vol) => {
type = type || "sine";
vol = vol || 0.3;
try {
const c = getCtx();
const osc = c.createOscillator();
const gain = c.createGain();
osc.connect(gain);
gain.connect(c.destination);
osc.frequency.setValueAtTime(freq, c.currentTime);
osc.type = type;
gain.gain.setValueAtTime(vol, c.currentTime);
gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
osc.start();
osc.stop(c.currentTime + dur);
} catch(e) {}
};
return {
clash: function() {
playTone(80, 0.3, "sawtooth", 0.4);
setTimeout(function() { playTone(160, 0.5, "square", 0.3); }, 100);
},
charge: function() {
playTone(200, 0.8, "sine", 0.2);
playTone(400, 0.8, "sine", 0.15);
},
win: function() {
[523, 659, 784, 1047].forEach(function(f, i) {
setTimeout(function() { playTone(f, 0.4, "sine", 0.3); }, i * 150);
});
},
hit: function() { playTone(120, 0.2, "sawtooth", 0.5); },
};
}

function ParticleCanvas({ active, color1, color2, intensity }) {
intensity = intensity || 1;
const canvasRef = useRef(null);
const animRef = useRef(null);
const particlesRef = useRef([]);

useEffect(function() {
const canvas = canvasRef.current;
if (!canvas) return;
const ctx = canvas.getContext("2d");
function resize() {
canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;
}
resize();
window.addEventListener("resize", resize);

```
function spawnParticle() {
  return {
    x: canvas.width / 2 + (Math.random() - 0.5) * 200,
    y: canvas.height / 2 + (Math.random() - 0.5) * 100,
    vx: (Math.random() - 0.5) * 8 * intensity,
    vy: (Math.random() - 0.5) * 8 * intensity - 2,
    life: 1,
    decay: 0.02 + Math.random() * 0.03,
    size: 2 + Math.random() * 6 * intensity,
    color: Math.random() > 0.5 ? color1 : color2,
  };
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (active) {
    for (var i = 0; i < 3 * intensity; i++) {
      particlesRef.current.push(spawnParticle());
    }
  }
  particlesRef.current = particlesRef.current.filter(function(p) { return p.life > 0; });
  particlesRef.current.forEach(function(p) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy -= 0.1;
    p.life -= p.decay;
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.shadowBlur = 15;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  animRef.current = requestAnimationFrame(loop);
}
loop();
return function() {
  cancelAnimationFrame(animRef.current);
  window.removeEventListener("resize", resize);
};
```

}, [active, color1, color2, intensity]);

return (
<canvas
ref={canvasRef}
style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
/>
);
}

function StatBar({ label, value, color, max }) {
max = max || 100;
return (
<div style={{ marginBottom: 8 }}>
<div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginBottom: 3, fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.1em" }}>
<span>{label}</span>
<span style={{ color: color }}>{value}</span>
</div>
<div style={{ height: 6, background: "#1a1a2e", borderRadius: 3, overflow: "hidden" }}>
<div style={{ height: "100%", width: ((value / max) * 100) + "%", background: "linear-gradient(90deg, " + color + "88, " + color + ")", borderRadius: 3, transition: "width 0.5s ease", boxShadow: "0 0 8px " + color }} />
</div>
</div>
);
}

function CharacterCard({ char, selected, onClick, compact }) {
const [hovered, setHovered] = useState(false);
return (
<div
onClick={function() { onClick(char); }}
onMouseEnter={function() { setHovered(true); }}
onMouseLeave={function() { setHovered(false); }}
style={{
cursor: "pointer",
border: "2px solid " + (selected ? char.color : hovered ? char.color + "66" : "#2a2a4a"),
borderRadius: 12,
padding: compact ? "12px" : "20px",
background: selected ? char.color + "15" : hovered ? char.color + "08" : "#0d0d1a",
transition: "all 0.2s ease",
transform: selected ? "scale(1.02)" : hovered ? "scale(1.01)" : "scale(1)",
boxShadow: selected ? "0 0 20px " + char.color + "44" : "none",
position: "relative",
overflow: "hidden",
}}
>
{selected && (
<div style={{ position: "absolute", top: 8, right: 8, width: 8, height: 8, background: char.color, borderRadius: "50%", boxShadow: "0 0 10px " + char.color }} />
)}
<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
<div style={{
width: compact ? 44 : 56,
height: compact ? 44 : 56,
borderRadius: "50%",
background: "radial-gradient(circle at 35% 35%, " + char.color + ", " + char.aura + ")",
display: "flex",
alignItems: "center",
justifyContent: "center",
fontSize: compact ? 18 : 22,
fontWeight: 900,
color: "#000",
fontFamily: "Black Han Sans, sans-serif",
boxShadow: "0 0 16px " + char.color + "88",
flexShrink: 0,
}}>{char.avatar}</div>
<div style={{ flex: 1, minWidth: 0 }}>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: compact ? 14 : 16, color: "#fff", letterSpacing: "0.05em" }}>{char.name}</div>
<div style={{ fontSize: 11, color: char.color, marginTop: 2, fontFamily: "Rajdhani, sans-serif" }}>{char.title}</div>
{!compact && <div style={{ fontSize: 10, color: "#666", marginTop: 2, fontFamily: "Rajdhani, sans-serif" }}>{char.series}</div>}
</div>
</div>
{!compact && (
<div style={{ marginTop: 12 }}>
<StatBar label="PWR" value={char.power} color={char.color} />
<StatBar label="DEF" value={char.defense} color={char.aura} />
<StatBar label="SPD" value={char.speed} color="#00FFCC" />
</div>
)}
</div>
);
}

function HPBar({ char, hp, isLeft }) {
const pct = Math.max(0, hp);
const hpColor = pct > 60 ? char.color : pct > 30 ? "#FFD700" : "#FF2244";
return (
<div style={{ flex: 1 }}>
<div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, justifyContent: isLeft ? "flex-start" : "flex-end" }}>
<div style={{
width: 36, height: 36, borderRadius: "50%",
background: "radial-gradient(circle at 35% 35%, " + char.color + ", " + char.aura + ")",
display: "flex", alignItems: "center", justifyContent: "center",
fontSize: 14, fontWeight: 900, color: "#000",
fontFamily: "Black Han Sans, sans-serif",
boxShadow: "0 0 12px " + char.color,
order: isLeft ? 0 : 2,
}}>{char.avatar}</div>
<div style={{ order: 1 }}>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 13, color: "#fff", textAlign: isLeft ? "left" : "right" }}>{char.name}</div>
<div style={{ fontFamily: "Rajdhani, sans-serif", fontSize: 11, color: hpColor }}>{Math.round(pct)} HP</div>
</div>
</div>
<div style={{ height: 10, background: "#0a0a1a", borderRadius: 5, overflow: "hidden", border: "1px solid " + char.color + "33" }}>
<div style={{
height: "100%",
width: pct + "%",
background: "linear-gradient(90deg, " + hpColor + "88, " + hpColor + ")",
borderRadius: 5,
transition: "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
boxShadow: "0 0 10px " + hpColor,
}} />
</div>
</div>
);
}

function HomePage({ onNavigate }) {
const [pulse, setPulse] = useState(false);
useEffect(function() {
const t = setInterval(function() { setPulse(function(p) { return !p; }); }, 1500);
return function() { clearInterval(t); };
}, []);

return (
<div style={{ minHeight: "100vh", background: "#050510", color: "#fff", fontFamily: "Rajdhani, sans-serif", overflow: "hidden" }}>
<div style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "20px" }}>
<div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />
<div style={{ position: "absolute", top: "20%", left: "10%", width: 300, height: 300, background: "radial-gradient(circle, rgba(255,100,0,0.12) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
<div style={{ position: "absolute", bottom: "20%", right: "10%", width: 400, height: 400, background: "radial-gradient(circle, rgba(0,150,255,0.12) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
<div style={{ position: "relative", zIndex: 1 }}>
<div style={{ fontSize: 13, letterSpacing: "0.4em", color: "#FF6B00", marginBottom: 20, fontWeight: 600, textTransform: "uppercase" }}>CLASH OF LEGENDS</div>
<h1 style={{
fontFamily: "Black Han Sans, sans-serif",
fontSize: "clamp(48px, 10vw, 110px)",
lineHeight: 0.9,
margin: "0 0 20px",
background: "linear-gradient(135deg, #fff 0%, #FFD700 40%, #FF6B00 70%, #FF0040 100%)",
WebkitBackgroundClip: "text",
WebkitTextFillColor: "transparent",
filter: pulse ? "drop-shadow(0 0 30px rgba(255,200,0,0.5))" : "drop-shadow(0 0 10px rgba(255,100,0,0.3))",
transition: "filter 1.5s ease",
letterSpacing: "-2px",
}}>
ANIME<br />BEAM<br />CLASH
</h1>
<p style={{ fontSize: "clamp(14px, 3vw, 20px)", color: "#aaa", maxWidth: 500, margin: "0 auto 40px", lineHeight: 1.6, letterSpacing: "0.05em" }}>
Pick your legend. Lock in your power. Battle through cinematic beam clashes with real stamina mechanics.
</p>
<div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
<button
onClick={function() { onNavigate("select"); }}
style={{ padding: "16px 40px", fontSize: 16, fontFamily: "Black Han Sans, sans-serif", background: "linear-gradient(135deg, #FF6B00, #FFD700)", border: "none", borderRadius: 8, color: "#000", cursor: "pointer", letterSpacing: "0.1em", boxShadow: "0 0 30px rgba(255,150,0,0.4)", transform: "skewX(-5deg)", transition: "all 0.2s" }}
onMouseEnter={function(e) { e.currentTarget.style.transform = "skewX(-5deg) scale(1.05)"; }}
onMouseLeave={function(e) { e.currentTarget.style.transform = "skewX(-5deg) scale(1)"; }}
>START BATTLE</button>
<button
onClick={function() { onNavigate("history"); }}
style={{ padding: "16px 40px", fontSize: 16, fontFamily: "Black Han Sans, sans-serif", background: "transparent", border: "2px solid #444", borderRadius: 8, color: "#fff", cursor: "pointer", letterSpacing: "0.1em", transform: "skewX(-5deg)", transition: "all 0.2s" }}
onMouseEnter={function(e) { e.currentTarget.style.borderColor = "#FF6B00"; e.currentTarget.style.color = "#FF6B00"; }}
onMouseLeave={function(e) { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.color = "#fff"; }}
>BATTLE LOG</button>
</div>
</div>
<div style={{ position: "relative", zIndex: 1, marginTop: 80, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, maxWidth: 900, width: "100%" }}>
{[
{ icon: "zap", title: "BEAM CLASHES", desc: "Real-time energy battles with push/hold/charge mechanics" },
{ icon: "drama", title: "ICONIC LEGENDS", desc: "6 prebuilt powerhouses or build your own custom fighter" },
{ icon: "chart", title: "STAMINA SYSTEM", desc: "Strategic resource management changes everything" },
{ icon: "share", title: "SHARE RESULTS", desc: "Export fight summaries for Twitter, Discord and more" },
].map(function(f) {
return (
<div key={f.title} style={{ background: "#0d0d1a", border: "1px solid #1a1a2e", borderRadius: 12, padding: "24px 20px", textAlign: "left", transition: "border-color 0.2s" }}
onMouseEnter={function(e) { e.currentTarget.style.borderColor = "#FF6B0066"; }}
onMouseLeave={function(e) { e.currentTarget.style.borderColor = "#1a1a2e"; }}
>
<div style={{ marginBottom: 10, fontSize: 24, color: "#FF6B00" }}>[{f.icon}]</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 14, color: "#FF6B00", letterSpacing: "0.1em", marginBottom: 6 }}>{f.title}</div>
<div style={{ fontSize: 13, color: "#777", lineHeight: 1.5 }}>{f.desc}</div>
</div>
);
})}
</div>
</div>
</div>
);
}

function SelectPage({ onStartBattle, onNavigate }) {
const [p1, setP1] = useState(null);
const [p2, setP2] = useState(null);
const [customMode, setCustomMode] = useState(null);
const [customName, setCustomName] = useState("");
const [customPower, setCustomPower] = useState(80);
const [tab, setTab] = useState("p1");

function handleCustomSubmit() {
if (!customName.trim()) return;
const custom = {
id: "custom_" + Date.now(),
name: customName.trim(),
title: "Custom Fighter",
series: "Original",
color: "#00FFCC",
aura: "#0088FF",
hp: 100,
stamina: 100,
power: customPower,
defense: Math.round(customPower * 0.8),
speed: Math.round(customPower * 0.85),
signature: "Custom Technique",
avatar: customName.trim()[0].toUpperCase(),
description: "A warrior of their own making.",
abilities: ["Custom Strike", "Power Surge", "Final Form"],
};
if (customMode === "p1") setP1(custom);
else setP2(custom);
setCustomMode(null);
setCustomName("");
setCustomPower(80);
setTab(customMode === "p1" ? "p2" : "p1");
}

const canStart = p1 && p2 && p1.id !== p2.id;

return (
<div style={{ minHeight: "100vh", background: "#050510", color: "#fff", padding: "20px" }}>
<div style={{ maxWidth: 1000, margin: "0 auto" }}>
<div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32, paddingTop: 10 }}>
<button onClick={function() { onNavigate("home"); }} style={{ background: "none", border: "1px solid #333", borderRadius: 6, color: "#888", padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>Back</button>
<h2 style={{ fontFamily: "Black Han Sans, sans-serif", margin: 0, fontSize: "clamp(22px, 5vw, 36px)", letterSpacing: "0.05em" }}>SELECT YOUR FIGHTERS</h2>
</div>
<div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 20, alignItems: "center", marginBottom: 32 }}>
<div style={{ background: p1 ? p1.color + "15" : "#0d0d1a", border: "2px solid " + (p1 ? p1.color : "#1a1a2e"), borderRadius: 12, padding: "16px", minHeight: 80, display: "flex", alignItems: "center", gap: 12 }}>
{p1 ? (
<>
<div style={{ width: 48, height: 48, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, " + p1.color + ", " + p1.aura + ")", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Black Han Sans, sans-serif", fontSize: 20, color: "#000", boxShadow: "0 0 16px " + p1.color }}>{p1.avatar}</div>
<div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 16 }}>{p1.name}</div>
<div style={{ fontSize: 11, color: p1.color }}>{p1.title}</div>
</div>
</>
) : (
<div style={{ color: "#444", fontFamily: "Rajdhani, sans-serif" }}>Player 1 - Choose a fighter</div>
)}
</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 28, color: "#FF0040", textShadow: "0 0 20px #FF004088" }}>VS</div>
<div style={{ background: p2 ? p2.color + "15" : "#0d0d1a", border: "2px solid " + (p2 ? p2.color : "#1a1a2e"), borderRadius: 12, padding: "16px", minHeight: 80, display: "flex", alignItems: "center", gap: 12 }}>
{p2 ? (
<>
<div style={{ width: 48, height: 48, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, " + p2.color + ", " + p2.aura + ")", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Black Han Sans, sans-serif", fontSize: 20, color: "#000", boxShadow: "0 0 16px " + p2.color }}>{p2.avatar}</div>
<div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 16 }}>{p2.name}</div>
<div style={{ fontSize: 11, color: p2.color }}>{p2.title}</div>
</div>
</>
) : (
<div style={{ color: "#444", fontFamily: "Rajdhani, sans-serif" }}>Player 2 - Choose a fighter</div>
)}
</div>
</div>
<div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
{["p1", "p2"].map(function(t) {
return (
<button key={t} onClick={function() { setTab(t); }} style={{ padding: "10px 24px", fontFamily: "Black Han Sans, sans-serif", fontSize: 14, background: tab === t ? (t === "p1" ? "#FF6B00" : "#00BFFF") : "#0d0d1a", border: "2px solid " + (tab === t ? (t === "p1" ? "#FF6B00" : "#00BFFF") : "#222"), borderRadius: 8, color: tab === t ? "#000" : "#666", cursor: "pointer", letterSpacing: "0.05em" }}>
{t === "p1" ? "PLAYER 1" : "PLAYER 2"}
</button>
);
})}
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 20 }}>
{PREBUILT_CHARACTERS.map(function(c) {
return (
<CharacterCard
key={c.id}
char={c}
selected={(tab === "p1" ? p1 : p2) && (tab === "p1" ? p1 : p2).id === c.id}
onClick={function(ch) {
if (tab === "p1") { setP1(ch); setTab("p2"); }
else setP2(ch);
}}
/>
);
})}
<div
onClick={function() { setCustomMode(tab); }}
style={{ cursor: "pointer", border: "2px dashed #333", borderRadius: 12, padding: "20px", background: "#0d0d1a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 140, gap: 8, transition: "border-color 0.2s" }}
onMouseEnter={function(e) { e.currentTarget.style.borderColor = "#00FFCC"; }}
onMouseLeave={function(e) { e.currentTarget.style.borderColor = "#333"; }}
>
<div style={{ fontSize: 28 }}>+</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 14, color: "#00FFCC" }}>CREATE CUSTOM</div>
<div style={{ fontSize: 12, color: "#555" }}>Build your own fighter</div>
</div>
</div>
{customMode && (
<div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
<div style={{ background: "#0d0d1a", border: "2px solid #00FFCC", borderRadius: 16, padding: 32, width: "100%", maxWidth: 400 }}>
<h3 style={{ fontFamily: "Black Han Sans, sans-serif", color: "#00FFCC", margin: "0 0 24px", fontSize: 22 }}>CREATE FIGHTER</h3>
<div style={{ marginBottom: 16 }}>
<label style={{ fontSize: 12, color: "#888", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>CHARACTER NAME</label>
<input value={customName} onChange={function(e) { setCustomName(e.target.value); }} placeholder="Enter name…" style={{ width: "100%", padding: "12px 14px", background: "#1a1a2e", border: "1px solid #333", borderRadius: 8, color: "#fff", fontSize: 15, fontFamily: "Rajdhani, sans-serif", boxSizing: "border-box" }} />
</div>
<div style={{ marginBottom: 24 }}>
<label style={{ fontSize: 12, color: "#888", letterSpacing: "0.1em", display: "block", marginBottom: 6 }}>POWER LEVEL: {customPower}</label>
<input type="range" min={50} max={99} value={customPower} onChange={function(e) { setCustomPower(Number(e.target.value)); }} style={{ width: "100%", accentColor: "#00FFCC" }} />
</div>
<div style={{ display: "flex", gap: 12 }}>
<button onClick={handleCustomSubmit} style={{ flex: 1, padding: "12px", background: "#00FFCC", border: "none", borderRadius: 8, color: "#000", fontFamily: "Black Han Sans, sans-serif", cursor: "pointer", fontSize: 15 }}>CREATE</button>
<button onClick={function() { setCustomMode(null); }} style={{ flex: 1, padding: "12px", background: "transparent", border: "1px solid #333", borderRadius: 8, color: "#888", fontFamily: "Rajdhani, sans-serif", cursor: "pointer" }}>Cancel</button>
</div>
</div>
</div>
)}
<div style={{ textAlign: "center", marginTop: 16 }}>
<button
onClick={function() { if (canStart) onStartBattle(p1, p2); }}
disabled={!canStart}
style={{ padding: "18px 60px", fontSize: 18, fontFamily: "Black Han Sans, sans-serif", background: canStart ? "linear-gradient(135deg, #FF0040, #FF6B00)" : "#1a1a2e", border: "none", borderRadius: 8, color: canStart ? "#fff" : "#444", cursor: canStart ? "pointer" : "not-allowed", letterSpacing: "0.15em", boxShadow: canStart ? "0 0 40px rgba(255,0,64,0.4)" : "none", transform: "skewX(-5deg)", transition: "all 0.3s" }}
>
{canStart ? "BEGIN CLASH" : "SELECT BOTH FIGHTERS"}
</button>
{p1 && p2 && p1.id === p2.id && <div style={{ color: "#FF0040", fontSize: 12, marginTop: 8 }}>Select different fighters!</div>}
</div>
</div>
</div>
);
}

function BattleArena({ p1Char, p2Char, onBattleEnd, onNavigate }) {
const audio = useAudio();

function initState() {
return {
turn: 1,
phase: "choose",
p1: { hp: 100, stamina: 100, mult: 1.0, lastMove: null, chargeBonus: 0 },
p2: { hp: 100, stamina: 100, mult: 1.0, lastMove: null, chargeBonus: 0 },
log: [],
clashing: false,
winner: null,
clashResult: null,
p1Move: null,
p2Move: null,
aiThinking: false,
};
}

const [state, setState] = useState(initState);
const [shakeTarget, setShakeTarget] = useState(null);
const [clashFlash, setClashFlash] = useState(false);
const [showVictory, setShowVictory] = useState(false);
const [particleActive, setParticleActive] = useState(false);

function applyMove(playerState, move) {
var hp = playerState.hp;
var stamina = playerState.stamina;
var mult = playerState.mult;
var chargeBonus = playerState.chargeBonus;
var newStam = Math.max(0, stamina - move.stamCost);
var newMult = move.mult;
var newChargeBonus = 0;

```
if (move.id === "charge") {
  newStam = Math.min(100, newStam + 15);
  newChargeBonus = 0.3;
  newMult = 0.7 + chargeBonus;
} else {
  newMult = move.mult + chargeBonus;
}

if (newStam < 20) newMult *= 0.75;

return { hp: hp, stamina: newStam, mult: newMult, lastMove: move.id, chargeBonus: newChargeBonus };
```

}

function selectAiMove(aiState, playerState) {
if (aiState.stamina < 25) return BATTLE_MOVES.find(function(m) { return m.id === "charge"; });
if (aiState.stamina > 70 && Math.random() > 0.6) return BATTLE_MOVES.find(function(m) { return m.id === "technique"; });
if (playerState.mult > 1.5) return BATTLE_MOVES.find(function(m) { return m.id === "hold"; });
return BATTLE_MOVES.find(function(m) { return m.id === (Math.random() > 0.4 ? "push" : "hold"); });
}

async function handleMoveSelect(move) {
if (state.phase !== "choose" || state.p1.stamina < move.stamCost) return;

```
setState(function(s) { return Object.assign({}, s, { p1Move: move, aiThinking: true }); });
await new Promise(function(r) { setTimeout(r, 800); });

setState(function(s) {
  var aiMove = selectAiMove(s.p2, s.p1);
  return Object.assign({}, s, { p2Move: aiMove, aiThinking: false, phase: "clash" });
});

await new Promise(function(r) { setTimeout(r, 400); });

var resolvedWinner = null;

setState(function(s) {
  var newP1 = applyMove(s.p1, s.p1Move);
  var newP2 = applyMove(s.p2, s.p2Move);

  var p1Advantage = (newP1.mult * p1Char.power) - (newP2.mult * p2Char.defense * 0.5);
  var p2Advantage = (newP2.mult * p2Char.power) - (newP1.mult * p1Char.defense * 0.5);

  var p2Dmg = Math.max(0, Math.round(p1Advantage * 0.18 + Math.random() * 5));
  var p1Dmg = Math.max(0, Math.round(p2Advantage * 0.18 + Math.random() * 5));

  newP1.hp = Math.max(0, s.p1.hp - p1Dmg);
  newP2.hp = Math.max(0, s.p2.hp - p2Dmg);

  var comments = COMMENTARY[s.p1Move.id] || ["The clash continues!"];
  var comm = comments[Math.floor(Math.random() * comments.length)];
  var newLog = s.log.concat([{ turn: s.turn, p1Move: s.p1Move.id, p2Move: s.p2Move.id, p1Dmg: p1Dmg, p2Dmg: p2Dmg, p1Hp: newP1.hp, p2Hp: newP2.hp, comm: comm }]);

  resolvedWinner = newP1.hp <= 0 ? "p2" : newP2.hp <= 0 ? "p1" : null;

  return Object.assign({}, s, { p1: newP1, p2: newP2, turn: s.turn + 1, log: newLog, phase: "result", winner: resolvedWinner, clashing: true });
});

setClashFlash(true);
setParticleActive(true);
audio.clash();
setTimeout(function() { setClashFlash(false); }, 300);
setTimeout(function() { setShakeTarget("p2"); }, 100);
setTimeout(function() { setShakeTarget(null); }, 400);
setTimeout(function() { setParticleActive(false); }, 1500);

await new Promise(function(r) { setTimeout(r, 1800); });

setState(function(s) {
  if (s.winner) { setShowVictory(true); audio.win(); return s; }
  return Object.assign({}, s, { phase: "choose", clashing: false, p1Move: null, p2Move: null, clashResult: null });
});
```

}

var lastLog = state.log[state.log.length - 1];

function handleTwitter() {
var winner = state.winner === "p1" ? p1Char.name : p2Char.name;
var loser = state.winner === "p1" ? p2Char.name : p1Char.name;
var text = encodeURIComponent(winner + " just DESTROYED " + loser + " in Anime Beam Clash! #AnimeBeamClash");
window.open("https://twitter.com/intent/tweet?text=" + text, "_blank");
}

function handleShare() {
var winner = state.winner === "p1" ? p1Char.name : p2Char.name;
var loser = state.winner === "p1" ? p2Char.name : p1Char.name;
var text = winner + " DEFEATED " + loser + " in " + (state.turn - 1) + " turns! Play Anime Beam Clash!";
if (navigator.share) navigator.share({ title: "Anime Beam Clash", text: text });
else navigator.clipboard.writeText(text).then(function() { alert("Copied to clipboard!"); });
}

return (
<div style={{ minHeight: "100vh", background: "#050510", color: "#fff", fontFamily: "Rajdhani, sans-serif", position: "relative", overflow: "hidden" }}>
{clashFlash && <div style={{ position: "fixed", inset: 0, background: "rgba(255,200,0,0.15)", zIndex: 50, pointerEvents: "none" }} />}
<div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(ellipse at 20% 50%, rgba(255,100,0,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 50%, rgba(0,150,255,0.06) 0%, transparent 50%)", pointerEvents: "none" }} />
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #1a1a2e" }}>
<button onClick={function() { onNavigate("select"); }} style={{ background: "none", border: "1px solid #333", borderRadius: 6, color: "#888", padding: "6px 12px", cursor: "pointer", fontSize: 12 }}>Quit</button>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 14, letterSpacing: "0.2em", color: "#FF6B00" }}>TURN {state.turn}</div>
<div style={{ fontSize: 12, color: "#555" }}>BEAM CLASH</div>
</div>
<div style={{ maxWidth: 800, margin: "0 auto", padding: "16px 16px 100px" }}>
<div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
<HPBar char={p1Char} hp={state.p1.hp} isLeft={true} />
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 20, color: "#FF0040", flexShrink: 0 }}>VS</div>
<HPBar char={p2Char} hp={state.p2.hp} isLeft={false} />
</div>
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
{[
{ char: p1Char, ps: state.p1, label: "YOUR STAMINA" },
{ char: p2Char, ps: state.p2, label: "ENEMY STAMINA" },
].map(function(item) {
return (
<div key={item.label}>
<div style={{ fontSize: 10, color: "#666", letterSpacing: "0.15em", marginBottom: 4 }}>{item.label}</div>
<div style={{ height: 8, background: "#1a1a2e", borderRadius: 4, overflow: "hidden" }}>
<div style={{ height: "100%", width: item.ps.stamina + "%", background: item.ps.stamina > 50 ? "linear-gradient(90deg, #00CC44, #00FF66)" : item.ps.stamina > 25 ? "linear-gradient(90deg, #FFD700, #FF9900)" : "linear-gradient(90deg, #FF0040, #FF4466)", transition: "width 0.5s ease" }} />
</div>
<div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 11, color: "#666" }}>
<span>{Math.round(item.ps.stamina)} STAM</span>
{item.ps.lastMove && <span style={{ color: item.char.color }}>x {item.ps.mult.toFixed(2)}</span>}
</div>
</div>
);
})}
</div>
<div style={{ position: "relative", height: 180, background: "#0a0a18", borderRadius: 16, border: "1px solid #1a1a2e", marginBottom: 20, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
<ParticleCanvas active={particleActive} color1={p1Char.color} color2={p2Char.color} intensity={state.phase === "clash" ? 2 : 1} />
<div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", padding: "0 40px", position: "relative", zIndex: 1 }}>
<div style={{ display: "flex", flexDirection: "column", alignItems: "center", animation: shakeTarget === "p1" ? "shake 0.3s ease" : "none" }}>
<div style={{ width: 64, height: 64, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, " + p1Char.color + ", " + p1Char.aura + ")", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Black Han Sans, sans-serif", fontSize: 26, color: "#000", boxShadow: "0 0 " + (state.clashing ? 40 : 16) + "px " + p1Char.color, transition: "box-shadow 0.3s" }}>{p1Char.avatar}</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 11, color: p1Char.color, marginTop: 6 }}>{p1Char.name.split(" ")[0]}</div>
{state.p1Move && <div style={{ fontSize: 10, color: "#888", marginTop: 2 }}>{state.p1Move.label}</div>}
</div>
<div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
{state.clashing ? (
<div style={{ textAlign: "center" }}>
<div style={{ fontSize: 32 }}>BOOM</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 12, color: "#FFD700", marginTop: 4, letterSpacing: "0.1em" }}>CLASHING!</div>
</div>
) : (
<div style={{ textAlign: "center" }}>
<div style={{ width: 60, height: 4, background: "linear-gradient(90deg, " + p1Char.color + ", " + p2Char.color + ")", borderRadius: 2, boxShadow: "0 0 10px " + p1Char.color }} />
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 10, color: "#444", marginTop: 4 }}>BEAM LOCK</div>
</div>
)}
</div>
<div style={{ display: "flex", flexDirection: "column", alignItems: "center", animation: shakeTarget === "p2" ? "shake 0.3s ease" : "none" }}>
<div style={{ width: 64, height: 64, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, " + p2Char.color + ", " + p2Char.aura + ")", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Black Han Sans, sans-serif", fontSize: 26, color: "#000", boxShadow: "0 0 " + (state.clashing ? 40 : 16) + "px " + p2Char.color, transition: "box-shadow 0.3s" }}>{p2Char.avatar}</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 11, color: p2Char.color, marginTop: 6 }}>{p2Char.name.split(" ")[0]}</div>
{state.p2Move && <div style={{ fontSize: 10, color: "#888", marginTop: 2 }}>{state.p2Move.label}</div>}
</div>
</div>
{lastLog && state.phase === "result" && (
<div style={{ position: "absolute", bottom: 8, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 16px", zIndex: 2 }}>
{lastLog.p1Dmg > 0 && <div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 13, color: "#FF4466" }}>-{lastLog.p1Dmg} HP</div>}
{lastLog.p2Dmg > 0 && <div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 13, color: "#FF4466" }}>-{lastLog.p2Dmg} HP</div>}
</div>
)}
</div>
<div style={{ background: "#0a0a18", border: "1px solid #1a1a2e", borderRadius: 10, padding: "12px 16px", marginBottom: 20, minHeight: 44, display: "flex", alignItems: "center" }}>
<div style={{ fontSize: 13, color: "#aaa", lineHeight: 1.5, fontStyle: "italic" }}>
{lastLog ? lastLog.comm : "The stage is set. LET THE CLASH BEGIN!"}
{state.aiThinking ? " - The enemy is planning their next move…" : ""}
</div>
</div>
{state.phase === "choose" && !state.winner && (
<div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 13, color: "#FF6B00", letterSpacing: "0.15em", marginBottom: 12 }}>YOUR MOVE:</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
{BATTLE_MOVES.map(function(move) {
var canUse = state.p1.stamina >= move.stamCost;
return (
<button key={move.id} onClick={function() { handleMoveSelect(move); }} disabled={!canUse}
style={{ padding: "12px 10px", background: canUse ? "#0d0d1a" : "#080810", border: "2px solid " + (canUse ? "#2a2a4a" : "#111"), borderRadius: 10, color: canUse ? "#fff" : "#333", cursor: canUse ? "pointer" : "not-allowed", textAlign: "left", transition: "all 0.15s" }}
onMouseEnter={function(e) { if (canUse) e.currentTarget.style.borderColor = "#FF6B00"; }}
onMouseLeave={function(e) { if (canUse) e.currentTarget.style.borderColor = "#2a2a4a"; }}
>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 11, letterSpacing: "0.05em", marginBottom: 3 }}>{move.label}</div>
<div style={{ fontSize: 10, color: "#666", lineHeight: 1.3 }}>{move.desc}</div>
<div style={{ marginTop: 6, fontSize: 10, color: move.stamCost === 0 ? "#00FF88" : "#FF6B00" }}>
{move.stamCost === 0 ? "+15 STAM" : "-" + move.stamCost + " STAM"} x{move.mult.toFixed(1)}
</div>
</button>
);
})}
</div>
</div>
)}
{state.aiThinking && (
<div style={{ textAlign: "center", padding: 20, fontFamily: "Black Han Sans, sans-serif", color: p2Char.color, letterSpacing: "0.1em", fontSize: 14 }}>
{p2Char.name.toUpperCase()} IS PREPARING…
</div>
)}
</div>
{showVictory && (
<div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
<div style={{ textAlign: "center", maxWidth: 480 }}>
<div style={{ fontSize: 60, marginBottom: 16 }}>VICTORY</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 14, letterSpacing: "0.3em", color: "#888", marginBottom: 8 }}>WINNER</div>
<h2 style={{ fontFamily: "Black Han Sans, sans-serif", margin: "0 0 8px", fontSize: "clamp(36px, 8vw, 60px)", color: (state.winner === "p1" ? p1Char : p2Char).color, textShadow: "0 0 40px " + (state.winner === "p1" ? p1Char : p2Char).color }}>
{(state.winner === "p1" ? p1Char : p2Char).name.toUpperCase()}
</h2>
<div style={{ fontSize: 14, color: "#888", marginBottom: 8 }}>
defeated {(state.winner === "p1" ? p2Char : p1Char).name}
</div>
<div style={{ fontSize: 13, color: "#666", marginBottom: 32 }}>
{state.turn - 1} turns
</div>
<div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 24 }}>
<button onClick={handleTwitter} style={{ padding: "12px 24px", background: "#1DA1F2", border: "none", borderRadius: 8, color: "#fff", fontFamily: "Black Han Sans, sans-serif", cursor: "pointer", fontSize: 13 }}>SHARE ON X</button>
<button onClick={handleShare} style={{ padding: "12px 24px", background: "#333", border: "none", borderRadius: 8, color: "#fff", fontFamily: "Black Han Sans, sans-serif", cursor: "pointer", fontSize: 13 }}>COPY RESULT</button>
</div>
<div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
<button onClick={function() { setShowVictory(false); setState(initState()); onNavigate("select"); }} style={{ padding: "12px 28px", background: "linear-gradient(135deg, #FF6B00, #FFD700)", border: "none", borderRadius: 8, color: "#000", fontFamily: "Black Han Sans, sans-serif", cursor: "pointer", fontSize: 14 }}>REMATCH</button>
<button onClick={function() { onBattleEnd({ winner: state.winner === "p1" ? p1Char : p2Char, loser: state.winner === "p1" ? p2Char : p1Char, turns: state.turn - 1, log: state.log }); onNavigate("history"); }} style={{ padding: "12px 28px", background: "transparent", border: "1px solid #444", borderRadius: 8, color: "#888", fontFamily: "Rajdhani, sans-serif", cursor: "pointer", fontSize: 14 }}>View Log</button>
</div>
</div>
</div>
)}
<style>{".shake { animation: shake 0.3s ease; } @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }"}</style>
</div>
);
}

function HistoryPage({ history, onNavigate }) {
if (history.length === 0) {
return (
<div style={{ minHeight: "100vh", background: "#050510", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Rajdhani, sans-serif" }}>
<div style={{ fontSize: 48, marginBottom: 16 }}>NO BATTLES YET</div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 22, marginBottom: 8 }}>NO BATTLES YET</div>
<div style={{ color: "#666", marginBottom: 32 }}>Start a clash to build your legacy</div>
<button onClick={function() { onNavigate("select"); }} style={{ padding: "12px 32px", background: "linear-gradient(135deg, #FF6B00, #FFD700)", border: "none", borderRadius: 8, color: "#000", fontFamily: "Black Han Sans, sans-serif", cursor: "pointer" }}>FIGHT NOW</button>
</div>
);
}
return (
<div style={{ minHeight: "100vh", background: "#050510", color: "#fff", padding: "20px", fontFamily: "Rajdhani, sans-serif" }}>
<div style={{ maxWidth: 700, margin: "0 auto" }}>
<div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
<button onClick={function() { onNavigate("home"); }} style={{ background: "none", border: "1px solid #333", borderRadius: 6, color: "#888", padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>Back</button>
<h2 style={{ fontFamily: "Black Han Sans, sans-serif", margin: 0, fontSize: 28 }}>BATTLE LOG</h2>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
{history.slice().reverse().map(function(b, i) {
return (
<div key={i} style={{ background: "#0d0d1a", border: "1px solid " + b.winner.color + "44", borderRadius: 12, padding: 20 }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
<div style={{ width: 44, height: 44, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, " + b.winner.color + ", " + b.winner.aura + ")", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Black Han Sans, sans-serif", fontSize: 18, color: "#000", boxShadow: "0 0 12px " + b.winner.color }}>{b.winner.avatar}</div>
<div>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 16, color: b.winner.color }}>{b.winner.name}</div>
<div style={{ fontSize: 11, color: "#888" }}>defeated {b.loser.name}</div>
</div>
</div>
<div style={{ textAlign: "right" }}>
<div style={{ fontFamily: "Black Han Sans, sans-serif", fontSize: 13, color: "#FFD700" }}>WINNER</div>
<div style={{ fontSize: 12, color: "#666" }}>{b.turns} turns</div>
</div>
</div>
</div>
);
})}
</div>
</div>
</div>
);
}

export default function App() {
const [page, setPage] = useState("home");
const [fighters, setFighters] = useState({ p1: null, p2: null });
const [history, setHistory] = useState([]);

function navigate(p) { setPage(p); }

function startBattle(p1, p2) {
setFighters({ p1: p1, p2: p2 });
setPage("battle");
}

function handleBattleEnd(result) {
setHistory(function(h) { return h.concat([result]); });
}

return (
<div>
<link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet" />
{page === "home" && <HomePage onNavigate={navigate} />}
{page === "select" && <SelectPage onStartBattle={startBattle} onNavigate={navigate} />}
{page === "battle" && fighters.p1 && fighters.p2 && (
<BattleArena p1Char={fighters.p1} p2Char={fighters.p2} onBattleEnd={handleBattleEnd} onNavigate={navigate} />
)}
{page === "history" && <HistoryPage history={history} onNavigate={navigate} />}
</div>
);
}
