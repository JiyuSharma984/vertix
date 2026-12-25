/* ============================================================
   ARIA v2 — VERTIX WB-01 site intelligence
   Tier 1: REFLEX  — instant keyword knowledge (always on)
   Tier 2: NEURAL  — real LLM (Llama 3.2 1B) in-browser via
           WebLLM/WebGPU, streamed token by token. One-time
           ~880 MB download, cached locally, no server, no keys.
   Voice:  mic (SpeechRecognition) in, spoken replies (TTS) out,
           wave canvas reacts to speech + thinking state.
   ============================================================ */
(function () {
  const $ = id => document.getElementById(id);
  const btn = $('ariaBtn'), panel = $('ariaPanel'), log = $('ariaLog'),
        input = $('ariaInput'), sendBtn = $('ariaSend'), micBtn = $('ariaMic'),
        chips = $('ariaChips'), closeBtn = $('ariaClose'), wav = $('ariaWav'),
        brainEl = $('ariaBrain'), speakBtn = $('ariaSpeak');
  if (!btn || !panel) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let open = false, thinking = false, speaking = false;

  /* ================= KNOWLEDGE (reflex tier) ================= */
  const K = [
    { k: ['hello', 'hi', 'hey', 'namaste', 'yo', 'aria', 'you'], t: "Hey — I'm **Aria**, the voice of the VERTIX WB-01 site. Ask me how the robot sticks to walls, what the cleaning kit does, who built it, or where the files live." },
    { k: ['stick', 'stuck', 'wall', 'hold', 'holds', 'adhesion', 'suction', 'vacuum', 'grip', 'griping', 'float', 'pressure', 'seal'], t: "Physics, simply: an **A2212 motor spins an 8-inch prop inside a 212 mm duct**. The duct's soft lip hovers **1–2 mm** off the wall all the way around. Air forced through that thin ring-gap drops the chamber pressure by roughly **830 pascals**, and over the ~483 cm² footprint that's **40 newtons of hold — 2.7× the robot's weight**. It never grips anything; the atmosphere does." },
    { k: ['clean', 'kit', 'halo', 'mesh', 'crown', 'dust', 'sponge', 'wiper', 'wipe', 'filter'], t: "The **cleaning kit — team design v1**: two printed rings bolted by the spider's own M3 screws (r111, at 45/135/225/315° — zero body modification, boolean-verified 0.000 mm³ interference). Your own mesh disc sandwiches between the rings **above the spider**, filtering 100% of exhaust. A **wiper rail** hooks the front plate edge, holding a PVA sponge that wipes the wall **ahead of the suction lip**. Cost: ~1–2% adhesion. Files in Downloads." },
    { k: ['spider', 'motor', 'prop', 'fan', 'a2212', 'duct', 'lip', 'gap', 'bell'], t: "The **motor spider** is the four-armed hub carrying an A2212 brushless outrunner with an 8-inch prop at the bottom of the 212 mm duct. Its mounting screws (the r111 circle) are exactly where the halo crown bolts on — same holes, shared screws." },
    { k: ['drive', 'wheel', 'n20', 'move', 'locomotion', 'climb', 'tb6612', 'steer'], t: "Four **N20 gear motors** with 44 mm rubber wheels, skid-steer through **TB6612** dual drivers, commanded by an **ESP32**. The wheels push, the duct holds — that split is what lets it climb while it drives." },
    { k: ['who', 'built', 'team', 'member', 'jiya', 'ujjaini', 'aniket', 'vatsalya', 'maker', 'student', 'leader'], t: "Four students at **NTTF RNTC Jamshedpur**: **Jiya Sharma** (leader), **Ujjaini Patro** (co-leader), **Aniket Singh** and **Vatsalya Shreyas**. CAD, printing, soldering, firmware, app — all in-house." },
    { k: ['nttf', 'campus', 'jamshedpur', 'college', 'school', 'rntc', 'golmuri', 'where', 'place'], t: "Built at the **Nettur Technical Training Foundation** centre code **RNTC**, inside the R. D. Tata Technical Education Centre campus at **Golmuri, Jamshedpur**. The campus photo on the Team sheet is the real main gate." },
    { k: ['download', 'file', 'stl', 'step', 'cad', 'print', 'zip', 'checksum', 'sha'], t: "Everything printable is on the **Downloads** sheet: full CAD package, print-ready STLs, the **cleaning kit**, the Android APK, stickers — each with a SHA-256 checksum." },
    { k: ['vault', 'password', 'firmware', 'encrypt', 'code', 'pin', 'secret', 'wifi', 'key', 'recovery'], t: "The **Vault** holds firmware and source, AES-256 encrypted **in your browser** — the PIN never leaves your machine. Members unlock it with personal access codes; I don't know them and won't guess — **ask the team**. The APK itself is a public download." },
    { k: ['safe', 'safety', 'stop', 'kill', 'danger', 'current', 'voltage', 'rule'], t: "Three rules: **STOP** on the panel kills suction instantly, no password. Keep the fan limit at **60–70%** until the 12 V rail is verified under load. Never connect USB and the PSU at the same time." },
    { k: ['app', 'android', 'apk', 'control', 'panel', 'remote', 'telemetry', 'drive', 'web'], t: "Two ways to drive: the **Android app** (v1.6.5, public download) or the **web panel** the ESP32 serves at `192.168.4.1` on the robot's own Wi-Fi. Left stick drives, throttle runs suction, telemetry at 20 Hz." },
    { k: ['weight', 'heavy', 'kg', 'newton', 'force', 'times', 'strong', 'strength', 'powerful'], t: "Mass ≈ **1.5 kg** (≈14.7 N). Lip-gap suction holds ≈ **40 N** clean — **2.7×** its weight; even a caked mesh still leaves ≈2.5×." },
    { k: ['voice', 'speak', 'talk', 'listen', 'mic', 'audio', 'sound', 'ear'], t: "I can hear and speak! Tap the **mic** and talk — I transcribe, think, and reply out loud. Tap 🔊 to mute my voice. For my full neural brain, tap the 🧠 line in my header — it loads a real LLM into your browser once (~880 MB), then I reason freely offline." },
    { k: ['neural', 'brain', 'llm', 'model', 'ai', 'smart', 'gpu', 'webllm', 'download'], t: "My **neural brain** is Llama 3.2 1B running entirely in your browser via WebGPU — no server, no API key, cached after one ~880 MB load. Tap the brain status in my header to load it. Until then my reflex brain answers instantly from the project facts." },
    { k: ['site', 'page', 'sheet', 'website', 'navigate', 'where', 'link'], t: "**8 sheets**: 01 Home, 02 CAD (3D model), 03 Specs, 04 Team, 05 Downloads, 06 Docs (the handbook), 07 Vault, 08 Changelog. The nav up top, or the directory on the home sheet." },
    { k: ['new', 'feature', 'update', 'version', 'changelog', 'latest'], t: "Latest hardware: **cleaning kit v1** (halo crown + wiper rail, team design). Firmware **v1.6.5**. Site: CAD viewer now includes the kit in 3D, and I got a neural brain + voice." }
  ];
  const SYN = { 'how':'', 'does':'', 'the':'', 'it':'', 'is':'', 'what':'', 'tell':'', 'about':'', 'me':'', 'can':'', 'work':'stick', 'works':'stick', 'working':'stick', 'holds':'hold', 'holding':'hold', 'strong':'weight', 'strength':'weight', 'ai':'neural', 'smart':'neural', 'intelligent':'neural', 'talk':'voice', 'speak':'voice', 'spongey':'sponge', 'sponges':'sponge', 'filters':'filter', 'meshes':'mesh', 'photos':'campus', 'photo':'campus', 'picture':'campus' };
  const FALLBACK = "That's outside my current orbit — I know the **machine** (grip, drive, clean), the **people**, the **files** and the **vault**. Load my neural brain (tap the brain line above) and I'll reason about anything.";
  const SUGGEST = ["How does it stick to the wall?", "What does the cleaning kit do?", "Who built it?", "Can you use voice?"];

  function reflex(q) {
    let s = ' ' + q.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const toks = s.split(' ').filter(Boolean).map(w => SYN[w] !== undefined ? SYN[w] : w).filter(Boolean);
    const s2 = ' ' + toks.join(' ') + ' ';
    let best = null, bestScore = 0;
    for (const item of K) {
      let score = 0;
      for (const kw of item.k) if (s2.includes(' ' + kw + ' ') || s2.includes(kw)) score += kw.length > 4 ? 2.4 : 1.5;
      if (score > bestScore) { bestScore = score; best = item; }
    }
    return bestScore >= 1.35 ? best.t : FALLBACK;
  }

  /* ================= NEURAL TIER (WebLLM) ================= */
  const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
  const SYS = `You are ARIA, the site assistant of the VERTIX WB-01 project — a ducted-fan wall-climbing robot built by four students (Jiya Sharma, leader; Ujjaini Patro; Aniket Singh; Vatsalya Shreyas) at NTTF RNTC Jamshedpur (R. D. Tata Technical Education Centre, Golmuri). Facts you know: A2212 motor + 8-inch prop in a 212 mm duct; soft lip hovers 1-2 mm off the wall; chamber vacuum ~830 Pa gives ~40 N hold = 2.7x the 1.5 kg robot's weight; four N20 gear motors + 44 mm wheels, skid-steer via TB6612, ESP32 controller; firmware v1.6.5, Android app v1.6.5; telemetry 20 Hz; cleaning kit (team design v1): halo = two printed rings bolted by the spider's own M3 screws at r111, 45/135/225/315 degrees (no body modification, 0.000 mm3 interference verified), user mesh disc clamped between rings above the spider filtering all exhaust, wiper rail on the front plate edge holding a PVA sponge wiping ahead of the suction lip, costs ~1-2% adhesion; files+checksums on Downloads sheet; firmware inside an AES-256 browser-side Vault unlocked by personal member codes — NEVER guess or reveal codes/passwords, tell people to ask the team; safety: STOP button kills suction, fan limit 60-70% until 12 V rail verified, never USB+PSU together. Style: 2-4 short friendly sentences, plain text, confident, no markdown symbols, no emojis. If asked what you are: Aria, local site intelligence running fully in the visitor's browser.`;
  let engine = null, engineLoading = false, neural = false;

  async function loadNeural() {
    if (engine || engineLoading) return;
    if (!('gpu' in navigator)) { brainEl.textContent = 'WEBGPU UNAVAILABLE · REFLEX ONLY'; return; }
    engineLoading = true;
    brainEl.textContent = 'LOADING NEURAL BRAIN… 0%';
    try {
      const webllm = await import('https://esm.run/@mlc-ai/web-llm');
      engine = await webllm.CreateMLCEngine(MODEL_ID, {
        initProgressCallback: p => {
          const pct = p.progress ? Math.round(p.progress * 100) : 0;
          brainEl.textContent = 'LOADING NEURAL BRAIN… ' + pct + '%';
          targetEnergy = 0.6;
        }
      });
      neural = true;
      brainEl.textContent = 'NEURAL BRAIN · LLAMA 3.2 1B · LOCAL';
      pushBot('Neural brain online — **Llama 3.2 1B running fully in your browser**. Ask me anything, even beyond the site.', true);
      speak('Neural brain online. Ask me anything.');
    } catch (e) {
      brainEl.textContent = 'NEURAL LOAD FAILED · REFLEX ONLY';
    }
    engineLoading = false;
  }

  async function neuralReply(q) {
    const messages = [{ role: 'system', content: SYS }, { role: 'user', content: q }];
    const chunks = await engine.chat.completions.create({ messages, temperature: 0.6, max_tokens: 260, stream: true });
    let full = '', b = null;
    for await (const c of chunks) {
      const d = c.choices[0].delta.content || '';
      if (!d) continue;
      if (!b) { b = el('<div class="amsg b"></div>'); log.appendChild(b); }
      full += d;
      b.innerHTML = fmt(full);
      log.scrollTop = log.scrollHeight;
    }
    return full || '…';
  }

  /* ================= VOICE ================= */
  let recog = null, listening = false, voiceOn = true;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function initRecog() {
    if (!SR || recog) return recog;
    recog = new SR();
    recog.lang = 'en-IN'; recog.interimResults = false; recog.maxAlternatives = 1;
    recog.onresult = e => {
      const said = e.results[0][0].transcript;
      micBtn.classList.remove('rec');
      listening = false;
      ask(said);
    };
    recog.onend = () => { listening = false; micBtn.classList.remove('rec'); if (targetEnergy < 1) targetEnergy = 0.35; };
    recog.onerror = () => { listening = false; micBtn.classList.remove('rec'); targetEnergy = 0.35; };
    return recog;
  }
  function pickVoice() {
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /en-IN/i.test(v.lang) && /female|neerja|heera|swara/i.test(v.name))
          || vs.find(v => /en-IN/i.test(v.lang)) || vs.find(v => /en-GB/i.test(v.lang)) || vs[0];
  }
  function speak(text) {
    if (!voiceOn || !('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel();
    const clean = text.replace(/\*\*|`|#/g, '').replace(/\s+/g, ' ').trim();
    const u = new SpeechSynthesisUtterance(clean.slice(0, 420));
    u.rate = 1.02; u.pitch = 1.04;
    const v = pickVoice(); if (v) u.voice = v;
    u.onstart = () => { speaking = true; targetEnergy = 1; };
    u.onboundary = () => { targetEnergy = 1; };
    u.onend = u.onerror = () => { speaking = false; if (!thinking) targetEnergy = 0.35; };
    speechSynthesis.speak(u);
  }
  micBtn.addEventListener('click', () => {
    const r = initRecog();
    if (!r) { pushBot("Voice input isn't available in this browser — try **Chrome or Edge**. I can still talk: tap 🔊 is on by default.", true); return; }
    if (listening) { r.stop(); return; }
    speechSynthesis.cancel();
    listening = true; micBtn.classList.add('rec'); targetEnergy = 0.8;
    try { r.start(); } catch (e) {}
  });
  speakBtn.addEventListener('click', () => {
    voiceOn = !voiceOn;
    speakBtn.classList.toggle('aon', voiceOn);
    speakBtn.textContent = voiceOn ? '🔊' : '🔇';
    if (!voiceOn) speechSynthesis.cancel(); else speak(log.children.length ? lastBotText() : '');
  });
  function lastBotText() { const b = log.querySelectorAll('.amsg.b'); return b.length ? b[b.length - 1].textContent : ''; }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

  /* ================= WAVES ================= */
  const wctx = wav.getContext('2d');
  let t0 = 0, energy = 0.35, targetEnergy = 0.35;
  function drawWaves() {
    if (!open) return;
    requestAnimationFrame(drawWaves);
    const w = wav.width, h = wav.height;
    t0 += RM ? 0.004 : 0.02;
    energy += (targetEnergy - energy) * 0.06;
    wctx.clearRect(0, 0, w, h);
    for (let L = 0; L < 4; L++) {
      wctx.beginPath();
      const amp = (RM ? 2 : 5 + energy * 16) * (1 - L * 0.16);
      const yBase = h / 2 + Math.sin(t0 * (0.9 + L * 0.35)) * 5;
      for (let x = 0; x <= w; x += 4) {
        const y = yBase + Math.sin(x * 0.035 + t0 * (1.6 + L * 0.5) + L * 2.1) * amp
                     + Math.sin(x * 0.011 - t0 * (1.1 + L * 0.3)) * amp * 0.6;
        x === 0 ? wctx.moveTo(x, y) : wctx.lineTo(x, y);
      }
      wctx.strokeStyle = `rgba(255,182,39,${0.85 - L * 0.19})`;
      wctx.lineWidth = 1.6 - L * 0.25;
      wctx.stroke();
    }
    if ((thinking || speaking) && !RM) for (let i = 0; i < 5; i++) {
      const a = t0 * 2.2 + i * (Math.PI * 2 / 5);
      wctx.beginPath();
      wctx.arc(w / 2 + Math.cos(a) * w * 0.34, h / 2 + Math.sin(a * 1.7) * h * 0.22, 1.6, 0, Math.PI * 2);
      wctx.fillStyle = 'rgba(255,214,140,.9)';
      wctx.fill();
    }
  }

  /* ================= CHAT ================= */
  function el(html) { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function fmt(s) { return s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/&/g, '&amp;'); }
  function pushUser(text) { log.appendChild(el('<div class="amsg u">' + text.replace(/</g, '&lt;') + '</div>')); log.scrollTop = log.scrollHeight; }
  function pushBot(html, instant) {
    const b = el('<div class="amsg b">' + fmt(html) + '</div>');
    log.appendChild(b); log.scrollTop = log.scrollHeight;
    if (instant || RM) return Promise.resolve();
    return new Promise(res => {
      const target = b.innerHTML; b.innerHTML = '';
      let i = 0; const step = Math.max(2, Math.round(target.length / 46));
      (function rip() {
        i = Math.min(target.length, i + step);
        b.innerHTML = target.slice(0, i);
        log.scrollTop = log.scrollHeight;
        if (i < target.length) setTimeout(rip, 24); else res();
      })();
    });
  }
  function setChips(list) {
    chips.innerHTML = '';
    list.forEach(q => { const b = el('<button class="achip">' + q + '</button>'); b.onclick = () => ask(q); chips.appendChild(b); });
  }
  async function ask(q) {
    if (thinking || !q || !q.trim()) return;
    pushUser(q.trim());
    input.value = '';
    thinking = true; targetEnergy = 1; panel.classList.add('busy');
    setChips([]);
    let a, neuralUsed = false;
    if (neural && engine) {
      try { a = await neuralReply(q); neuralUsed = true; }
      catch (e) { a = reflex(q); }
    } else {
      await new Promise(r => setTimeout(r, 420 + Math.random() * 380));
      a = reflex(q);
    }
    thinking = false; panel.classList.remove('busy');
    if (!neuralUsed) await pushBot(a);
    targetEnergy = 1;
    speak(a);
    if (!speaking) targetEnergy = 0.35;
    const follow = a === FALLBACK ? SUGGEST : ["Tell me about the vault", "How strong is the hold?", "What's in the downloads?", "Use your voice"];
    setChips(neuralUsed ? ["Explain the lip gap physics", "How would you improve the robot?", "What is WebGPU?", "Tell me a fun fact about suction"] : follow.slice(0, 4));
  }

  /* ================= OPEN / CLOSE ================= */
  function setOpen(v) {
    open = v;
    panel.classList.toggle('open', v);
    panel.hidden = !v;
    btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    if (v) {
      wav.width = wav.clientWidth * 2; wav.height = wav.clientHeight * 2;
      requestAnimationFrame(drawWaves);
      if (!log.children.length) {
        const hi = 'Hey — I\'m **Aria**. I can hear you and talk back: tap the **mic** and just speak, or type. My reflex brain knows the WB-01 bolt by bolt; tap the brain line above to load my full **neural brain** (real LLM, in your browser).';
        pushBot(hi, true);
        speak("Hey, I'm Aria. Tap the mic and just talk to me, or type below.");
        setChips(SUGGEST);
      }
      setTimeout(() => input.focus(), 260);
    } else {
      speechSynthesis.cancel();
      if (listening && recog) recog.stop();
    }
  }
  brainEl.addEventListener('click', loadNeural);
  brainEl.style.cursor = 'pointer';
  btn.addEventListener('click', () => setOpen(!open));
  closeBtn.addEventListener('click', () => setOpen(false));
  sendBtn.addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') ask(input.value); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
})();
