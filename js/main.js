"use strict";

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initHeroCanvas();
  initDisasterScenarios();
  initArchitectureDiagram();
  initVideoGallery();
  const simApi = initSimulationAndDashboard();
  initGalleryLightbox();
  initEditableProjectInfo();
  initContactForm();

  // Keep simulation reference accessible if needed for resize/visibility
  window.addEventListener("resize", () => simApi.resize());
});

/* -------------------------------------------------------------------------- */
/* 1. Sticky Navigation & Mobile Drawer                                       */
/* -------------------------------------------------------------------------- */
function initNavigation() {
  const toggleBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const drawerLinks = Array.from(document.querySelectorAll("#mobile-drawer a, #mobile-drawer button"));

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!isOpen));
      drawer.hidden = isOpen;
    });

    drawerLinks.forEach((link) => {
      link.addEventListener("click", () => {
        toggleBtn.setAttribute("aria-expanded", "false");
        drawer.hidden = true;
      });
    });
  }

  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Ambient Tactical Canvas                                            */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  const nodes = Array.from({ length: 24 }, (_, idx) => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00035,
    vy: (Math.random() - 0.5) * 0.00035,
    r: idx % 5 === 0 ? 2.5 : 1.5,
  }));

  function resize() {
    width = canvas.width = canvas.offsetWidth || window.innerWidth;
    height = canvas.height = canvas.offsetHeight || 640;
  }
  resize();
  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (!reducedMotion) {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
      }
      const px = n.x * width;
      const py = n.y * height;

      for (let j = i + 1; j < nodes.length; j += 1) {
        const m = nodes[j];
        const mx = m.x * width;
        const my = m.y * height;
        const dist = Math.hypot(px - mx, py - my);
        if (dist < 170) {
          ctx.strokeStyle = `rgba(255, 32, 32, ${(1 - dist / 170) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }

      ctx.fillStyle = n.r > 2 ? "rgba(255, 32, 32, 0.7)" : "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.arc(px, py, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  }
  draw();
}

/* -------------------------------------------------------------------------- */
/* 3. About Section Disaster Scenarios                                        */
/* -------------------------------------------------------------------------- */
function initDisasterScenarios() {
  const scenarios = {
    floods: {
      title: "Flash Floods & Submerged Zones",
      desc: "Submerged roads block ground vehicles and power grids shut down. The tethered Mother Drone hovers safely above floodwaters while Sub-Drones scan rooftops, locate stranded civilians, and relay GPS SOS coordinates directly to boat rescue teams.",
      threat: "Grid Collapse & Isolated Rooftops",
      role: "Thermal Sweep & Wi-Fi/LoRa SOS Pickup",
      alt: "80m–120m Persistent Relay",
    },
    earthquakes: {
      title: "Urban Earthquakes & Structural Collapse",
      desc: "Collapsed structures sever underground fiber and crush cellular masts. Sub-Drones weave between damaged blocks to detect distress signals and survivor movement, transmitting precise coordinates through the Mother Drone back to command.",
      threat: "Severed Fiber & Blocked Access Corridors",
      role: "Low-Altitude Canyon Mapping & SOS Lock",
      alt: "90m–130m Clear Line-of-Sight",
    },
    cyclones: {
      title: "Cyclones & Coastal Blackouts",
      desc: "High winds topple communication towers across coastal belts. Once the storm eye passes, CHAKRA RESQ deploys within minutes from a mobile Ground Station, using continuous tether power to sustain multi-hour search coordination.",
      threat: "Widespread Tower Destruction",
      role: "Rapid Perimeter Mesh & Damage Survey",
      alt: "70m–110m High-Stability Hover",
    },
    landslides: {
      title: "Mountain Landslides & Cut-Off Valleys",
      desc: "Steep terrain blocks radio line-of-sight to isolated valleys. Positioning the tethered Mother Drone vertically above the ridge creates a skyward relay bridge for Sub-Drones scanning debris fields below.",
      threat: "Terrain Radio Shadow & Blocked Highways",
      role: "Valley Floor Recon & Beacon Relay",
      alt: "100m–150m Ridge-Top Relay",
    },
  };

  const tabs = Array.from(document.querySelectorAll(".scenario-tab"));
  const titleEl = document.getElementById("scenario-title");
  const descEl = document.getElementById("scenario-desc");
  const threatEl = document.getElementById("scenario-threat");
  const roleEl = document.getElementById("scenario-role");
  const altEl = document.getElementById("scenario-alt");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.scenario;
      const item = scenarios[key];
      if (!item) return;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });

      titleEl.textContent = item.title;
      descEl.textContent = item.desc;
      threatEl.textContent = item.threat;
      roleEl.textContent = item.role;
      altEl.textContent = item.alt;
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 4. Interactive Architecture Diagram                                        */
/* -------------------------------------------------------------------------- */
function initArchitectureDiagram() {
  const buttons = Array.from(document.querySelectorAll(".arch-btn"));
  const tetherLine = document.getElementById("link-tether");
  const w1 = document.getElementById("link-w1");
  const w2 = document.getElementById("link-w2");
  const w3 = document.getElementById("link-w3");
  const particlesLayer = document.getElementById("arch-particles");
  const flowTitle = document.getElementById("arch-flow-title");
  const flowDesc = document.getElementById("arch-flow-desc");

  if (!tetherLine || !particlesLayer) return;

  const flowInfo = {
    all: {
      title: "All Network Flows Active",
      desc: "Continuous HVDC power and bidirectional data travel through the physical wired tether between the Ground Station and Mother Drone, while the Mother Drone manages wireless command and SOS collection across all Sub-Drones.",
    },
    power: {
      title: "Power Flow: Ground Station → Wired Tether → Mother Drone",
      desc: "Only the Mother Drone receives continuous high-voltage DC power through the physical armored tether cable, eliminating battery flight-time limits without powering Sub-Drones over wires.",
    },
    command: {
      title: "Command Flow: Ground Station → Mother Drone → Sub-Drones",
      desc: "Operator directives travel up the wired fiber tether to the Mother Drone, which broadcasts synchronized sector waypoints wirelessly to each Sub-Drone.",
    },
    data: {
      title: "Data Flow: Sub-Drones → Mother Drone → Ground Station",
      desc: "Sub-Drones stream telemetry, battery levels, and terrain scan summaries wirelessly to the Mother Drone, which aggregates and relays everything down the wired tether.",
    },
    sos: {
      title: "SOS Communication Flow: Sub-Drone Beacon → Mother Drone → Ground Station",
      desc: "When a Sub-Drone captures a survivor distress signal, it tags GPS coordinates and transmits a high-priority SOS packet wirelessly to the Mother Drone and straight down the tether to rescue control.",
    },
  };

  let activeFlow = "all";
  const wirelessPaths = [w1, w2, w3];

  const particles = [
    { path: tetherLine, t: 0.1, speed: 0.009, roles: ["all", "power"], reverse: false, color: "#FFFFFF" },
    { path: tetherLine, t: 0.55, speed: 0.009, roles: ["all", "power", "command"], reverse: false, color: "#FF2020" },
    { path: tetherLine, t: 0.35, speed: 0.01, roles: ["all", "data", "sos"], reverse: true, color: "#FF2020" },
    { path: w1, t: 0.2, speed: 0.008, roles: ["all", "command"], reverse: false, color: "#FFFFFF" },
    { path: w2, t: 0.5, speed: 0.01, roles: ["all", "command"], reverse: false, color: "#FFFFFF" },
    { path: w3, t: 0.8, speed: 0.008, roles: ["all", "command"], reverse: false, color: "#FFFFFF" },
    { path: w1, t: 0.7, speed: 0.008, roles: ["all", "data"], reverse: true, color: "#FF2020" },
    { path: w2, t: 0.3, speed: 0.012, roles: ["all", "data", "sos"], reverse: true, color: "#FF2020" },
    { path: w3, t: 0.4, speed: 0.008, roles: ["all", "data"], reverse: true, color: "#FF2020" },
  ];

  const svgNS = "http://www.w3.org/2000/svg";
  const circles = particles.map((p) => {
    const c = document.createElementNS(svgNS, "circle");
    c.setAttribute("r", "4.8");
    c.setAttribute("fill", p.color);
    c.setAttribute("filter", "url(#archGlow)");
    particlesLayer.appendChild(c);
    return c;
  });

  function updateLinkStyles() {
    const tetherOpacity = "1";
    tetherLine.setAttribute("stroke-opacity", tetherOpacity);

    wirelessPaths.forEach((wp, idx) => {
      if (activeFlow === "power") {
        wp.setAttribute("stroke-opacity", "0.18");
        wp.setAttribute("stroke-width", "1.5");
      } else if (activeFlow === "sos") {
        wp.setAttribute("stroke-opacity", idx === 1 ? "1" : "0.2");
        wp.setAttribute("stroke-width", idx === 1 ? "3.2" : "1.5");
      } else {
        wp.setAttribute("stroke-opacity", "0.9");
        wp.setAttribute("stroke-width", "2.4");
      }
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFlow = btn.dataset.flow || "all";
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      const meta = flowInfo[activeFlow] || flowInfo.all;
      flowTitle.textContent = meta.title;
      flowDesc.textContent = meta.desc;
      updateLinkStyles();
    });
  });

  updateLinkStyles();

  function tick() {
    particles.forEach((p, idx) => {
      const el = circles[idx];
      const visible = p.roles.includes(activeFlow);
      el.style.display = visible ? "block" : "none";
      if (!visible) return;

      p.t = p.reverse ? p.t - p.speed : p.t + p.speed;
      if (p.t > 1) p.t = 0;
      if (p.t < 0) p.t = 1;

      const totalLen = p.path.getTotalLength();
      const pt = p.path.getPointAtLength(p.t * totalLen);
      el.setAttribute("cx", pt.x.toFixed(1));
      el.setAttribute("cy", pt.y.toFixed(1));
      el.setAttribute("r", activeFlow === "sos" ? "6" : "4.5");
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* -------------------------------------------------------------------------- */
/* 5. 5-Video Popup Modal (Pure Players Only)                                 */
/* -------------------------------------------------------------------------- */
function initVideoGallery() {
  const modal = document.getElementById("video-modal");
  const backdrop = document.getElementById("video-modal-backdrop");
  const closeBtn = document.getElementById("video-modal-close");
  const triggers = Array.from(document.querySelectorAll("[data-open-videos]"));

  if (!modal) return;
  const videos = Array.from(modal.querySelectorAll("video"));

  function openModal() {
    modal.hidden = false;
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    videos.forEach((v) => {
      if (!v.paused) v.pause();
    });
  }

  triggers.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) backdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 6 & 7. Interactive Drone Network Simulation + Synced Mission Dashboard     */
/* -------------------------------------------------------------------------- */
function initSimulationAndDashboard() {
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const runPill = document.getElementById("sim-run-pill");
  const netPill = document.getElementById("sim-net-pill");
  const countPill = document.getElementById("sim-count-pill");
  const navStatusPill = document.getElementById("nav-status-pill");
  const navStatusLabel = document.getElementById("nav-status-label");
  const sosBanner = document.getElementById("sim-sos-banner");
  const sosDetails = document.getElementById("sim-sos-details");
  const logList = document.getElementById("sim-log-list");
  const inspMother = document.getElementById("insp-mother");
  const inspGround = document.getElementById("insp-ground");
  const inspGps = document.getElementById("insp-gps");

  // Dashboard elements
  const dashMotherStatus = document.getElementById("dash-mother-status");
  const dashMotherSub = document.getElementById("dash-mother-sub");
  const dashMotherDot = document.getElementById("dash-mother-dot");
  const dashDroneCount = document.getElementById("dash-drone-count");
  const dashSignalPct = document.getElementById("dash-signal-pct");
  const dashSignalBar = document.getElementById("dash-signal-bar");
  const dashSignalQuality = document.getElementById("dash-signal-quality");
  const dashBatteryPct = document.getElementById("dash-battery-pct");
  const dashMissionsCount = document.getElementById("dash-missions-count");
  const dashSosCount = document.getElementById("dash-sos-count");
  const dashSosSub = document.getElementById("dash-sos-sub");
  const dashSosDot = document.getElementById("dash-sos-dot");
  const dashSosCard = document.getElementById("dash-sos-card");

  const state = {
    running: true,
    networkOnline: true,
    nextId: 6,
    subDrones: [],
    packets: [],
    sosAlerts: 0,
    activeSos: null, // { droneId, gps, stage, timer }
    tickCount: 0,
  };

  function makeSubDrone(index, total) {
    const angle = (index / Math.max(total, 1)) * Math.PI * 2;
    const radius = index % 2 === 0 ? 155 : 195;
    return {
      id: `SR-0${index + 1}`.replace("SR-010", "SR-10").replace("SR-011", "SR-11").replace("SR-012", "SR-12"),
      angle,
      baseRadius: radius,
      speed: (index % 2 === 0 ? 1 : -1) * (0.0055 + (index % 3) * 0.0014),
      battery: 82 + ((index * 7) % 16),
      x: 0,
      y: 0,
      sos: false,
    };
  }

  function formatDroneId(num) {
    return `SR-${String(num).padStart(2, "0")}`;
  }

  function resetDrones() {
    state.subDrones = [];
    for (let i = 0; i < 5; i += 1) {
      const d = makeSubDrone(i, 5);
      d.id = formatDroneId(i + 1);
      state.subDrones.push(d);
    }
    state.nextId = 6;
    state.packets = [];
    state.sosAlerts = 0;
    state.activeSos = null;
    state.networkOnline = true;
    state.running = true;
    sosBanner.hidden = true;
    inspGps.textContent = "Standby — No active SOS";
    logList.innerHTML = "";
    addLog("Simulation initialized with Mother Drone + 5 Sub-Drones.");
    syncUI();
  }

  function addLog(message, isSos = false) {
    const li = document.createElement("li");
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    li.textContent = `[${ts}] ${message}`;
    if (isSos) li.classList.add("log-sos");
    logList.prepend(li);
    while (logList.children.length > 14) {
      logList.removeChild(logList.lastChild);
    }
  }

  function syncUI() {
    runPill.textContent = `SIMULATION: ${state.running ? "RUNNING" : "PAUSED"}`;
    netPill.textContent = `NETWORK: ${state.networkOnline ? "CONNECTED" : "OFFLINE"}`;
    netPill.classList.toggle("is-alert", !state.networkOnline);
    countPill.textContent = `SUB-DRONES: ${state.subDrones.length}`;

    if (navStatusLabel && navStatusPill) {
      navStatusLabel.textContent = state.networkOnline ? "DEMO MESH ONLINE" : "DEMO MESH OFFLINE";
      const dot = navStatusPill.querySelector(".status-dot");
      if (dot) dot.classList.toggle("active", state.networkOnline);
    }

    inspMother.textContent = state.networkOnline ? "CONNECTED (TETHERED)" : "LINK INTERRUPTED";
    inspGround.textContent = state.networkOnline ? "400V DC + 1Gbps FIBER" : "POWER ONLY / RX STANDBY";

    // Dashboard updates
    dashMotherStatus.textContent = state.networkOnline ? "CONNECTED" : "OFFLINE";
    dashMotherSub.textContent = state.networkOnline
      ? "Physical tether locked · 104m altitude"
      : "Wireless relay paused — awaiting network restore";
    dashMotherDot.classList.toggle("online", state.networkOnline);

    dashDroneCount.textContent = String(state.subDrones.length);
    dashMissionsCount.textContent = String(Math.max(1, Math.ceil(state.subDrones.length / 2)));

    const signal = state.networkOnline ? Math.min(99, 91 + (state.tickCount % 7)) : 0;
    dashSignalPct.textContent = String(signal);
    dashSignalBar.style.width = `${signal}%`;
    dashSignalQuality.textContent = state.networkOnline ? "OPTIMAL" : "NO LINK";

    const avgBatt = state.subDrones.length
      ? Math.round(state.subDrones.reduce((sum, d) => sum + d.battery, 0) / state.subDrones.length)
      : 100;
    dashBatteryPct.textContent = String(avgBatt);

    dashSosCount.textContent = String(state.sosAlerts);
    dashSosCard.classList.toggle("has-alert", Boolean(state.activeSos));
    dashSosDot.classList.toggle("active", Boolean(state.activeSos));
    dashSosSub.textContent = state.activeSos
      ? `Active beacon from ${state.activeSos.droneId} (${state.activeSos.gps})`
      : state.sosAlerts > 0
      ? `${state.sosAlerts} simulated alert(s) logged`
      : "No active distress beacon";
  }

  function triggerEmergencySignal(targetDrone = null) {
    if (!state.subDrones.length) {
      addLog("Cannot send SOS: add at least one Sub-Drone first.", true);
      return;
    }
    if (!state.networkOnline) {
      state.networkOnline = true;
      addLog("Network automatically restored to relay emergency SOS.", true);
    }
    if (!state.running) {
      state.running = true;
    }

    state.subDrones.forEach((d) => {
      d.sos = false;
    });

    const chosen = targetDrone || state.subDrones[Math.floor(Math.random() * state.subDrones.length)];
    chosen.sos = true;

    const lat = (28.601 + Math.random() * 0.035).toFixed(4);
    const lon = (77.195 + Math.random() * 0.035).toFixed(4);
    const gps = `${lat}° N, ${lon}° E`;

    state.sosAlerts += 1;
    state.activeSos = {
      droneId: chosen.id,
      gps,
      t: 0,
      phase: "toMother",
    };

    sosBanner.hidden = false;
    sosDetails.textContent = `${chosen.id} @ ${gps} → Mother Drone → Ground Station`;
    inspGps.textContent = `${chosen.id} (${gps})`;
    addLog(`SOS ALERT from ${chosen.id} at ${gps} — Relaying to Ground Station!`, true);
    syncUI();
  }

  function resize() {
    // Keep internal coordinate system crisp at 840x520
    canvas.width = 840;
    canvas.height = 520;
  }

  // Controls
  document.getElementById("btn-sim-start").addEventListener("click", () => {
    state.running = true;
    addLog("Simulation started.");
    syncUI();
  });

  document.getElementById("btn-sim-stop").addEventListener("click", () => {
    state.running = false;
    addLog("Simulation paused.");
    syncUI();
  });

  document.getElementById("btn-sim-reset").addEventListener("click", resetDrones);

  document.getElementById("btn-add-drone").addEventListener("click", () => {
    if (state.subDrones.length >= 12) {
      addLog("Maximum simulated swarm limit (12 Sub-Drones) reached.");
      return;
    }
    const idx = state.subDrones.length;
    const d = makeSubDrone(idx, idx + 1);
    d.id = formatDroneId(state.nextId);
    state.nextId += 1;
    state.subDrones.push(d);
    addLog(`Added ${d.id} to wireless mesh.`);
    syncUI();
  });

  document.getElementById("btn-remove-drone").addEventListener("click", () => {
    if (state.subDrones.length <= 1) {
      addLog("At least 1 Sub-Drone must remain active in the sector.");
      return;
    }
    const removed = state.subDrones.pop();
    if (state.activeSos && state.activeSos.droneId === removed.id) {
      state.activeSos = null;
      sosBanner.hidden = true;
    }
    addLog(`Removed ${removed.id} from mesh.`);
    syncUI();
  });

  document.getElementById("btn-send-sos").addEventListener("click", () => triggerEmergencySignal());

  document.getElementById("btn-toggle-network").addEventListener("click", () => {
    state.networkOnline = !state.networkOnline;
    addLog(`Wireless network status toggled: ${state.networkOnline ? "ONLINE" : "OFFLINE"}.`);
    syncUI();
  });

  // Click a Sub-Drone on the canvas to send SOS from that unit
  canvas.addEventListener("click", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (ev.clientX - rect.left) * scaleX;
    const clickY = (ev.clientY - rect.top) * scaleY;

    const hit = state.subDrones.find((d) => Math.hypot(d.x - clickX, d.y - clickY) < 26);
    if (hit) {
      triggerEmergencySignal(hit);
    }
  });

  function spawnDataPacket() {
    if (!state.networkOnline || !state.subDrones.length) return;
    const d = state.subDrones[Math.floor(Math.random() * state.subDrones.length)];
    state.packets.push({
      fromDrone: d,
      progress: 0,
      direction: Math.random() > 0.45 ? "in" : "out",
    });
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = 208;
    const gcsX = cx;
    const gcsY = h - 54;

    ctx.clearRect(0, 0, w, h);

    // Subtle radar rings
    ctx.strokeStyle = "rgba(255, 32, 32, 0.12)";
    ctx.lineWidth = 1;
    [95, 155, 215].forEach((rad) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Update Sub-Drones positions
    state.subDrones.forEach((d, idx) => {
      if (state.running) {
        d.angle += d.speed;
      }
      const wobble = Math.sin(state.tickCount * 0.04 + idx) * 8;
      d.x = cx + Math.cos(d.angle) * (d.baseRadius + wobble);
      d.y = cy + Math.sin(d.angle) * (d.baseRadius * 0.68 + wobble * 0.5);
    });

    // Wireless links (Mother Drone <-> Sub-Drones)
    state.subDrones.forEach((d) => {
      ctx.save();
      ctx.setLineDash([7, 6]);
      if (state.networkOnline && state.running) {
        ctx.lineDashOffset = -(state.tickCount * 0.8);
      }
      if (d.sos) {
        ctx.strokeStyle = "rgba(255, 32, 32, 0.95)";
        ctx.lineWidth = 2.6;
      } else {
        ctx.strokeStyle = state.networkOnline
          ? "rgba(255, 32, 32, 0.45)"
          : "rgba(179, 179, 179, 0.15)";
        ctx.lineWidth = 1.5;
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
      ctx.restore();
    });

    // Physical Wired Tether (Ground Station <-> Mother Drone)
    ctx.save();
    ctx.strokeStyle = "rgba(139, 0, 0, 0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(gcsX, gcsY - 22);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();

    ctx.strokeStyle = "#FF2020";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(gcsX, gcsY - 22);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();

    // Tether power pulse dot going up
    const tetherPhase = (state.tickCount * 0.02) % 1;
    const pulseY = gcsY - 22 - (gcsY - 22 - (cy + 20)) * tetherPhase;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, pulseY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Label distinguishing Physical Tether
    ctx.fillStyle = "#FF2020";
    ctx.font = "600 10px 'JetBrains Mono', monospace";
    ctx.fillText("WIRED TETHER (POWER + DATA)", cx + 14, (cy + gcsY) / 2);

    // Move & Draw Normal Data Packets
    if (state.running && state.networkOnline && state.tickCount % 22 === 0) {
      spawnDataPacket();
    }
    state.packets = state.packets.filter((pkt) => {
      if (state.running) pkt.progress += 0.025;
      if (pkt.progress >= 1) return false;
      const t = pkt.direction === "in" ? pkt.progress : 1 - pkt.progress;
      const px = pkt.fromDrone.x + (cx - pkt.fromDrone.x) * t;
      const py = pkt.fromDrone.y + (cy - pkt.fromDrone.y) * t;
      ctx.fillStyle = pkt.direction === "in" ? "#FF2020" : "#FFFFFF";
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });

    // Active SOS Packet Traveling Sub-Drone -> Mother Drone -> Ground Station
    if (state.activeSos) {
      const sosDrone = state.subDrones.find((d) => d.id === state.activeSos.droneId);
      if (sosDrone) {
        if (state.running) {
          state.activeSos.t += 0.018;
          if (state.activeSos.t >= 1) {
            state.activeSos.t = 0;
            state.activeSos.phase = state.activeSos.phase === "toMother" ? "toGround" : "toMother";
          }
        }
        let sx;
        let sy;
        if (state.activeSos.phase === "toMother") {
          sx = sosDrone.x + (cx - sosDrone.x) * state.activeSos.t;
          sy = sosDrone.y + (cy - sosDrone.y) * state.activeSos.t;
        } else {
          sx = cx;
          sy = cy + 20 + (gcsY - 22 - (cy + 20)) * state.activeSos.t;
        }
        ctx.fillStyle = "#FF2020";
        ctx.beginPath();
        ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Sub-Drones
    state.subDrones.forEach((d) => {
      if (d.sos) {
        const pulseR = 20 + Math.sin(state.tickCount * 0.2) * 7;
        ctx.strokeStyle = "rgba(255, 32, 32, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#0e1016";
      ctx.strokeStyle = d.sos ? "#FF2020" : state.networkOnline ? "#FF2020" : "#6b7280";
      ctx.lineWidth = d.sos ? 2.5 : 1.6;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = d.sos ? "#FF2020" : state.networkOnline ? "#FFFFFF" : "#6b7280";
      ctx.beginPath();
      ctx.arc(d.x, d.y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = d.sos ? "#FF2020" : "#FFFFFF";
      ctx.font = "600 10.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(d.sos ? `${d.id} [SOS]` : d.id, d.x, d.y - 20);
    });

    // Draw Mother Drone (Center)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#101218";
    ctx.strokeStyle = state.networkOnline ? "#FF2020" : "#8B0000";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(28, -8);
    ctx.lineTo(28, 12);
    ctx.lineTo(0, 24);
    ctx.lineTo(-28, 12);
    ctx.lineTo(-28, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.networkOnline ? "#FF2020" : "#6b7280";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 11px 'Orbitron', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MOTHER DRONE", 0, -34);
    ctx.restore();

    // Draw Ground Station (Bottom)
    ctx.save();
    ctx.translate(gcsX, gcsY);
    ctx.fillStyle = "#0e1015";
    ctx.strokeStyle = "#FF2020";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-92, -22, 184, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FF2020";
    ctx.beginPath();
    ctx.arc(-62, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 11px 'Orbitron', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GROUND STATION", 10, 4);
    ctx.restore();

    if (state.running) {
      state.tickCount += 1;
      if (state.tickCount % 45 === 0) {
        syncUI();
      }
    }

    requestAnimationFrame(render);
  }

  resetDrones();
  resize();
  requestAnimationFrame(render);

  return { resize };
}

/* -------------------------------------------------------------------------- */
/* 8. Concept Gallery Lightbox                                                */
/* -------------------------------------------------------------------------- */
function initGalleryLightbox() {
  const lightbox = document.getElementById("lightbox");
  const backdrop = document.getElementById("lightbox-backdrop");
  const closeBtn = document.getElementById("lightbox-close");
  const imgEl = document.getElementById("lightbox-img");
  const titleEl = document.getElementById("lightbox-title");
  const descEl = document.getElementById("lightbox-desc");
  const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));

  if (!lightbox || !imgEl) return;

  function openLightbox(trigger) {
    imgEl.src = trigger.dataset.img || "";
    imgEl.alt = trigger.dataset.title || "CHAKRA RESQ Concept Image";
    titleEl.textContent = trigger.dataset.title || "";
    descEl.textContent = trigger.dataset.caption || "";
    lightbox.hidden = false;
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    imgEl.src = "";
  }

  triggers.forEach((btn) => btn.addEventListener("click", () => openLightbox(btn)));
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (backdrop) backdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 9. Editable Team / Project Info (LocalStorage Persistence)                 */
/* -------------------------------------------------------------------------- */
function initEditableProjectInfo() {
  const STORAGE_KEY = "chakra_resq_project_info_v1";
  const fields = Array.from(document.querySelectorAll("[data-field]"));
  const editBtn = document.getElementById("btn-edit-project");
  const saveBtn = document.getElementById("btn-save-project");
  const resetBtn = document.getElementById("btn-reset-project");
  const feedback = document.getElementById("project-save-feedback");

  if (!fields.length || !editBtn) return;

  const defaults = {};
  fields.forEach((el) => {
    defaults[el.dataset.field] = el.textContent.trim();
  });

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      fields.forEach((el) => {
        const key = el.dataset.field;
        if (typeof data[key] === "string" && data[key].trim()) {
          el.textContent = data[key];
        }
      });
    } catch {
      // Ignore storage read errors in restricted contexts
    }
  }

  function setEditing(editing) {
    fields.forEach((el) => {
      el.setAttribute("contenteditable", String(editing));
    });
    editBtn.hidden = editing;
    saveBtn.hidden = !editing;
    resetBtn.hidden = !editing;
    if (editing) {
      fields[0].focus();
      feedback.textContent = "Edit mode enabled — click any text card above to customize.";
    }
  }

  editBtn.addEventListener("click", () => setEditing(true));

  saveBtn.addEventListener("click", () => {
    const payload = {};
    fields.forEach((el) => {
      payload[el.dataset.field] = el.textContent.trim();
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      feedback.textContent = "Project information saved locally in your browser.";
    } catch {
      feedback.textContent = "Updated in current view (localStorage unavailable).";
    }
    setEditing(false);
  });

  resetBtn.addEventListener("click", () => {
    fields.forEach((el) => {
      el.textContent = defaults[el.dataset.field];
    });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    feedback.textContent = "Restored default project presentation details.";
    setEditing(false);
  });

  loadSaved();
}

/* -------------------------------------------------------------------------- */
/* 10. Contact Form Validation & Demo Submission                              */
/* -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectInput = document.getElementById("contact-subject");
  const messageInput = document.getElementById("contact-message");

  const errName = document.getElementById("err-name");
  const errEmail = document.getElementById("err-email");
  const errSubject = document.getElementById("err-subject");
  const errMessage = document.getElementById("err-message");
  const successBox = document.getElementById("contact-success");
  const successText = document.getElementById("contact-success-text");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const subjectVal = subjectInput.value.trim();
    const msgVal = messageInput.value.trim();

    errName.textContent = "";
    errEmail.textContent = "";
    errSubject.textContent = "";
    errMessage.textContent = "";
    successBox.hidden = true;

    if (nameVal.length < 2) {
      errName.textContent = "Please enter your name (at least 2 characters).";
      valid = false;
    }
    if (!emailRegex.test(emailVal)) {
      errEmail.textContent = "Please enter a valid email address.";
      valid = false;
    }
    if (subjectVal.length < 3) {
      errSubject.textContent = "Please enter a subject.";
      valid = false;
    }
    if (msgVal.length < 10) {
      errMessage.textContent = "Please write a message of at least 10 characters.";
      valid = false;
    }

    if (!valid) return;

    successText.textContent = `Demo Mode: Thank you, ${nameVal} (${emailVal}). Your inquiry "${subjectVal}" was validated and recorded locally — no backend server is configured.`;
    successBox.hidden = false;
    form.reset();
  });
}
