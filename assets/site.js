/* Correo y WhatsApp pendientes de confirmación. REDSEG_WA: solo dígitos, con indicativo. */
const REDSEG_MAIL = "comercial@redseg.com";
const REDSEG_WA = "";
const WA_HREF = REDSEG_WA ? "https://wa.me/" + REDSEG_WA : "https://wa.me/";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
const desktopQuery = matchMedia("(min-width: 900px)");

document.querySelectorAll("[data-wa]").forEach((el) => {
  el.href = WA_HREF;
  el.target = "_blank";
  el.rel = "noopener";
});

const serum = document.getElementById("seruma-link");
if (serum) {
  serum.addEventListener("click", (event) => {
    if (serum.getAttribute("href") === "#") event.preventDefault();
  });
}

const navBtn = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav-panel");
if (navBtn && nav) {
  navBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    navBtn.setAttribute("aria-expanded", open ? "true" : "false");
    navBtn.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("nav-open");
      navBtn.setAttribute("aria-expanded", "false");
      navBtn.querySelector(".sr-only").textContent = "Abrir menú";
    });
  });
}

const heroPin = document.getElementById("heroPin");
const heroMedia = document.getElementById("heroMedia");
const heroCopy = document.getElementById("heroCopy");
const heroShade = document.getElementById("heroShade");
const video = document.getElementById("hero-video");
const declLines = [...document.querySelectorAll(".decl-line")];
const steps = [...document.querySelectorAll(".how-steps .step")];
const howVisual = document.getElementById("howVisual");
const route = document.getElementById("routeLine");
const always = document.getElementById("siempre");

let videoStarted = false;
let ticking = false;

function motionOn() {
  return desktopQuery.matches && !reduceQuery.matches;
}

function progressOf(el) {
  const range = el.offsetHeight - window.innerHeight;
  if (range <= 0) return 0;
  return clamp(-el.getBoundingClientRect().top / range, 0, 1);
}

function lineOpacity(p, i, n) {
  const slice = 1 / n;
  const center = (i + 0.5) * slice;
  const reach = slice * 1.02;
  let op = clamp(1 - Math.abs(p - center) / reach, 0, 1);
  if (i === 0 && p <= center) op = 1;
  if (i === n - 1 && p >= center) op = 1;
  return op;
}

function paintHero() {
  const hero = document.getElementById("hero");
  const p = progressOf(hero);
  const scale = 1 + p * 0.4;
  heroMedia.style.transform = "translate3d(0,-22%,0) scale(" + scale.toFixed(4) + ")";
  const fade = clamp(1 - p / 0.7, 0, 1);
  heroCopy.style.opacity = fade.toFixed(3);
  heroCopy.style.transform = "translate3d(0," + (-72 * p).toFixed(2) + "px,0)";
  if (heroShade) heroShade.style.opacity = fade.toFixed(3);
}

function paintDecl() {
  const decl = document.getElementById("declaraciones");
  const p = progressOf(decl);
  declLines.forEach((line, i) => {
    const n = declLines.length;
    const center = (i + 0.5) / n;
    const op = lineOpacity(p, i, n);
    line.style.opacity = op.toFixed(3);
    line.style.transform = "translate3d(0," + ((center - p) * 42).toFixed(2) + "px,0)";
  });
}

function paintHow() {
  const how = document.getElementById("como");
  const p = progressOf(how);
  const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
  steps.forEach((step, idx) => step.classList.toggle("is-on", idx === i));
  if (howVisual) howVisual.dataset.step = String(i);
  if (route) route.style.strokeDashoffset = String(1 - p);
}

function paint() {
  if (!motionOn()) return;
  paintHero();
  paintDecl();
  paintHow();
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    paint();
  });
}

function clearMotionStyles() {
  heroMedia.style.transform = "";
  heroCopy.style.opacity = "";
  heroCopy.style.transform = "";
  if (heroShade) heroShade.style.opacity = "";
  declLines.forEach((line) => {
    line.style.opacity = "";
    line.style.transform = "";
  });
  if (route) route.style.strokeDashoffset = "";
  heroPin.classList.remove("video-ready");
}

function loadVideo() {
  if (videoStarted || !video) return;
  videoStarted = true;
  video.addEventListener("loadeddata", () => {
    heroPin.classList.add("video-ready");
    const kick = video.play();
    const settle = () => video.pause();
    if (kick && typeof kick.then === "function") kick.then(settle).catch(settle);
    else settle();
  }, { once: true });
  video.addEventListener("error", () => heroPin.classList.remove("video-ready"));
  fetch("assets/hero-scrub.mp4")
    .then((res) => {
      if (!res.ok) throw new Error("video");
      return res.blob();
    })
    .then((blob) => {
      video.src = URL.createObjectURL(blob);
      video.load();
    })
    .catch(() => heroPin.classList.remove("video-ready"));
}

function syncMode() {
  const on = motionOn();
  document.documentElement.classList.toggle("is-motion", on);
  if (!on) clearMotionStyles();
  else {
    loadVideo();
    paint();
  }
}

desktopQuery.addEventListener("change", syncMode);
reduceQuery.addEventListener("change", syncMode);
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", syncMode);

if (!reduceQuery.matches) {
  const fadeIn = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-in");
    });
  }, { threshold: 0.45 });
  declLines.forEach((line) => fadeIn.observe(line));
  if (always) fadeIn.observe(always);
} else if (always) {
  always.classList.add("is-in");
}

document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
    card.style.setProperty("--my", (event.clientY - rect.top) + "px");
  });
});

function fieldError(form, name, message) {
  const input = form.elements[name];
  if (!input) return;
  input.setAttribute("aria-invalid", "true");
  const note = document.createElement("span");
  note.className = "form-error";
  note.textContent = message;
  input.closest("label").append(note);
}

function clearErrors(form) {
  form.querySelectorAll("label .form-error").forEach((el) => el.remove());
  const box = form.querySelector("[role='alert']");
  if (box) {
    box.hidden = true;
    box.textContent = "";
  }
  [...form.elements].forEach((el) => el.removeAttribute("aria-invalid"));
}

function readForm(form) {
  clearErrors(form);
  const box = form.querySelector("[role='alert']");
  const nombre = form.nombre.value.trim();
  const telefono = form.telefono.value.trim();
  const correo = form.correo.value.trim();
  let ok = true;
  if (nombre.length < 3) { fieldError(form, "nombre", "Escriba el nombre."); ok = false; }
  if (telefono.length < 7) { fieldError(form, "telefono", "Escriba un teléfono."); ok = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { fieldError(form, "correo", "Escriba un correo válido."); ok = false; }
  if (form.curso && form.curso.value.trim().length < 4) { fieldError(form, "curso", "Escriba la escuela y el curso."); ok = false; }
  if (form.sitio && !form.sitio.value) { fieldError(form, "sitio", "Seleccione el sitio."); ok = false; }
  if (!form.datos.checked) { fieldError(form, "datos", "Debe aceptar el uso de los datos."); ok = false; }
  if (!ok && box) {
    box.hidden = false;
    box.textContent = "Revise los campos marcados.";
  } else if (box) box.hidden = true;
  return ok ? { nombre, telefono, correo } : null;
}

function sendMail(subject, lines) {
  const body = lines.join("\n");
  window.location.href = "mailto:" + REDSEG_MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

const job = document.getElementById("postulacion");
if (job) {
  job.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = readForm(job);
    if (!data) return;
    sendMail("Postulación REDSEG", [
      "Nombre: " + data.nombre,
      "Teléfono: " + data.telefono,
      "Correo: " + data.correo,
      "Curso: " + job.curso.value.trim(),
      "Uso de datos: aceptado"
    ]);
  });
}

syncMode();

(function quoteWizard() {
  const root = document.getElementById("cotizador");
  if (!root) return;
  const stage = document.getElementById("quoterStage");
  const countEl = document.getElementById("quoterCount");
  const fill = document.getElementById("quoterFill");
  const bar = document.getElementById("quoterBar");
  const STORE = "redseg-cotizador";
  const yesNo = [
    { id: "si", label: "Sí" },
    { id: "no", label: "No" }
  ];
  const counts = [
    { id: "1", label: "1" },
    { id: "2", label: "2" },
    { id: "3+", label: "3 o más" }
  ];

  function svg(body) {
    return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  }
  const I = {
    conjunto: svg('<path d="M6 28V14l6-4 6 4v14"/><path d="M18 28V10l6-4 6 4v18"/><path d="M10 18h2M10 22h2M22 16h2M22 20h2"/>'),
    edificio: svg('<path d="M8 28V6h16v22"/><path d="M12 10h2M16 10h2M20 10h2M12 14h2M16 14h2M20 14h2M12 18h2M16 18h2M14 28v-5h4v5"/>'),
    comercio: svg('<path d="M6 14h20l-2 14H8L6 14z"/><path d="M10 14V8h12v6"/>'),
    bodega: svg('<path d="M4 14 16 6l12 8v14H4V14z"/><path d="M13 28v-8h6v8"/>'),
    obra: svg('<path d="M8 28V12l8-6 8 6v16"/><path d="M8 16h16M12 28v-6h8v6"/>'),
    escolta: svg('<circle cx="8" cy="24" r="2.2"/><circle cx="24" cy="8" r="2.2"/><path d="M10 22c4-2 6-8 12-12"/>'),
    otro: svg('<path d="M16 6v20M6 16h20"/>'),
    clock: svg('<circle cx="16" cy="16" r="10"/><path d="M16 10v6l4 2"/>'),
    cam: svg('<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M19 14.5 27 11v10l-8-3.5"/>'),
    dog: svg('<circle cx="10" cy="13" r="2"/><circle cx="16" cy="10" r="2"/><circle cx="22" cy="13" r="2"/><ellipse cx="16" cy="20" rx="6" ry="4"/>'),
    check: svg('<circle cx="16" cy="16" r="10"/><path d="M11 16.5 14.5 20 21 12"/>'),
    user: svg('<circle cx="16" cy="11" r="4"/><path d="M7 26c1.4-5 4.4-7.5 9-7.5s7.6 2.5 9 7.5"/>'),
    no: svg('<circle cx="16" cy="16" r="10"/><path d="M12 12l8 8M20 12l-8 8"/>'),
    car: svg('<path d="M6 19h20l-2-6H8L6 19z"/><path d="M8 19v3M24 19v3"/><circle cx="11" cy="19" r="1.4"/><circle cx="21" cy="19" r="1.4"/>'),
    radio: svg('<path d="M8 22c2.2-3.2 4.4-5 8-5s5.8 1.8 8 5"/><path d="M11 18.2c1.2-1.6 2.6-2.5 5-2.5s3.8.9 5 2.5"/><circle cx="16" cy="23.2" r="1.3"/>'),
    eye: svg('<path d="M4 16s4.5-7 12-7 12 7 12 7-4.5 7-12 7S4 16 4 16z"/><circle cx="16" cy="16" r="2.4"/>')
  };
  yesNo[0].icon = I.check;
  yesNo[1].icon = I.no;

  function opt(id, label, icon) { return { id: id, label: label, icon: icon || "" }; }

  function branch(tipo) {
    if (tipo === "conjunto") {
      return [
        { id: "porterias", ask: "¿Cuántas porterías o accesos?", kind: "single", options: counts },
        { id: "torres", ask: "¿Cuántas torres o casas?", kind: "single", options: [
          opt("1-10", "1 a 10"), opt("11-30", "11 a 30"), opt("31-80", "31 a 80"), opt("80+", "Más de 80")
        ] },
        { id: "estrato", ask: "¿En qué estrato está?", kind: "single", options: [
          opt("1-3", "Estrato 1 a 3"), opt("4-6", "Estrato 4 a 6")
        ] },
        { id: "camarasHoy", ask: "¿Tiene cámaras hoy?", kind: "single", options: yesNo }
      ];
    }
    if (tipo === "edificio") {
      return [
        { id: "pisos", ask: "¿Cuántos pisos?", kind: "single", options: [
          opt("1-5", "1 a 5"), opt("6-12", "6 a 12"), opt("13+", "13 o más")
        ] },
        { id: "accesosEd", ask: "¿Cuántos accesos?", kind: "single", options: counts },
        { id: "visitantes", ask: "¿Control de acceso de visitantes?", kind: "single", options: yesNo }
      ];
    }
    if (tipo === "comercio") {
      return [
        { id: "comercioTipo", ask: "¿Qué tipo de comercio?", kind: "single", options: [
          opt("tienda", "Tienda", I.comercio), opt("restaurante", "Restaurante"), opt("banco", "Banco o joyería"), opt("otro", "Otro")
        ] },
        { id: "comercioHora", ask: "¿Horario de atención o 24 horas?", kind: "single", options: [
          opt("atencion", "Horario de atención", I.clock), opt("24", "24 horas", I.clock)
        ] }
      ];
    }
    if (tipo === "bodega") {
      return [
        { id: "bodegaTam", ask: "¿De qué tamaño aproximado?", kind: "single", options: [
          opt("pequena", "Pequeña"), opt("mediana", "Mediana"), opt("grande", "Grande")
        ] },
        { id: "rondas", ask: "¿Necesita rondas en el perímetro?", kind: "single", options: yesNo },
        { id: "caninoBodega", ask: "¿Le interesa apoyo canino?", kind: "single", options: [opt("si", "Sí", I.dog), opt("no", "No")] }
      ];
    }
    if (tipo === "obra") {
      return [
        { id: "obraTiempo", ask: "¿Duración aproximada?", kind: "single", options: [
          opt("menos", "Menos de 6 meses"), opt("mas", "Más de 6 meses")
        ] },
        { id: "obraTurno", ask: "¿Cuidado de noche, de día o 24 horas?", kind: "single", options: [
          opt("obra-noche", "De noche", I.clock), opt("obra-dia", "De día", I.clock), opt("obra-24", "24 horas", I.clock)
        ] }
      ];
    }
    if (tipo === "escolta") {
      return [
        { id: "escQue", ask: "¿Qué se protege?", kind: "single", options: [
          opt("personas", "Personas", I.user), opt("mercancia", "Mercancía"), opt("vehiculo", "Vehículo")
        ] },
        { id: "escFrec", ask: "¿Con qué frecuencia?", kind: "single", options: [
          opt("una", "Una vez"), opt("semanal", "Semanal"), opt("permanente", "Permanente")
        ] },
        { id: "ruta", ask: "¿De qué ciudad a qué ciudad?", kind: "ruta" }
      ];
    }
    if (tipo === "otro") return [{ id: "otroTexto", ask: "Cuéntenos en breve", kind: "texto" }];
    return [];
  }

  function horarioPart() {
    return {
      id: "horario",
      ask: "¿En qué horario?",
      kind: "single",
      options: [
        opt("24", "24 horas", I.clock),
        opt("noche", "Solo de noche (12 h)", I.clock),
        opt("dia", "Solo de día (12 h)", I.clock),
        opt("nose", "No sé, que me asesoren")
      ]
    };
  }
  function extrasPart(tipo) {
    const options = tipo === "escolta"
      ? [
        opt("apoyo", "Vehículo de apoyo", I.car),
        opt("central", "Comunicación con la central", I.radio),
        opt("extra", "Supervisión extra", I.eye),
        opt("nada", "Nada más", I.no)
      ]
      : [
        opt("camaras", "Cámaras y alarmas", I.cam),
        opt("acceso", "Control de acceso"),
        opt("canino", "Apoyo canino", I.dog),
        opt("extra", "Supervisión extra", I.eye),
        opt("nada", "Nada más", I.no)
      ];
    return { id: "extras", ask: "¿Algo más?", kind: "multi", options: options };
  }
  function buildFlow(a) {
    const steps = [{
      id: "tipo",
      ask: "¿Qué quiere cuidar?",
      kind: "single",
      options: [
        opt("conjunto", "Conjunto residencial", I.conjunto),
        opt("edificio", "Edificio u oficinas", I.edificio),
        opt("comercio", "Comercio o local", I.comercio),
        opt("bodega", "Bodega o industria", I.bodega),
        opt("obra", "Obra en construcción", I.obra),
        opt("escolta", "Escolta o traslado", I.escolta),
        opt("otro", "Otro", I.otro)
      ]
    }];
    if (!a.tipo) return steps;
    const cobertura = a.tipo === "escolta" ? [extrasPart(a.tipo)] : [horarioPart(), extrasPart(a.tipo)];
    steps.push(
      { id: "detalle", ask: "Cuéntenos el sitio", kind: "group", parts: branch(a.tipo) },
      { id: "cobertura", ask: a.tipo === "escolta" ? "¿Algo más?" : "¿En qué horario?", kind: "group", parts: cobertura },
      {
        id: "contexto",
        ask: "¿Cuándo lo necesita?",
        kind: "group",
        parts: [
          {
            id: "cuando",
            ask: "¿Cuándo lo necesita?",
            kind: "single",
            options: [
              opt("ya", "De inmediato"),
              opt("mes", "Este mes"),
              opt("comparando", "Estoy comparando opciones")
            ]
          },
          {
            id: "empresa",
            ask: "¿Hoy tiene empresa de vigilancia?",
            kind: "single",
            options: [
              opt("cambiar", "Sí, quiero cambiar"),
              opt("no", "No")
            ]
          },
          { id: "donde", ask: "¿Dónde?", kind: "lugar" }
        ]
      },
      { id: "datos", ask: "Datos de contacto", kind: "datos" }
    );
    return steps;
  }

  const labels = {};
  function remember(list) {
    (list || []).forEach((item) => { labels[item.id] = item.label; });
  }

  let answers = {};
  let index = 0;
  let booted = false;

  const PRIVATE = ["nombre", "telefono", "correo", "ciudad", "barrio", "origen", "destino", "otroTexto", "datos"];
  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === "object") {
        answers = data.answers || {};
        index = Number(data.index) || 0;
      }
    } catch (err) { answers = {}; index = 0; }
    PRIVATE.forEach((key) => { delete answers[key]; });
    if (Array.isArray(answers.extras)) {
      const allowed = answers.tipo === "escolta"
        ? ["apoyo", "central", "extra", "nada"]
        : ["camaras", "acceso", "canino", "extra", "nada"];
      answers.extras = answers.extras.filter((id) => allowed.indexOf(id) !== -1);
    }
    if (!answers.tipo) index = 0;
    else if (index > 4) index = 4;
  }
  function save() {
    const kept = {};
    Object.keys(answers).forEach((key) => {
      if (PRIVATE.indexOf(key) === -1) kept[key] = answers[key];
    });
    try { localStorage.setItem(STORE, JSON.stringify({ answers: kept, index: index })); } catch (err) {}
  }
  function wipe() {
    answers = {};
    index = 0;
    try { localStorage.removeItem(STORE); } catch (err) {}
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }
  function labelOf(id) { return labels[id] || id || ""; }
  function joinEs(items) {
    const list = items.filter(Boolean);
    if (list.length <= 1) return list[0] || "";
    if (list.length === 2) return list[0] + " y " + list[1];
    return list.slice(0, -1).join(", ") + " y " + list[list.length - 1];
  }
  function horarioLabel(a) {
    if (a.tipo === "escolta") return "Según la ruta";
    return labelOf(a.horario) || "Por confirmar";
  }
  function countPhrase(id, one, many) {
    if (id === "1") return "1 " + one;
    if (id === "2") return "2 " + many;
    if (id === "3+") return "3 o más " + many;
    return labelOf(id);
  }
  function posts(count, horario) {
    const one = count === "1";
    const n = one ? "1 puesto" : count === "2" ? "2 puestos" : "3 o más puestos";
    const turno = one ? "cubierto" : "cubiertos";
    if (horario === "24") return n + " de 24 horas, " + turno + " en turnos de 12 horas";
    if (horario === "noche") return n + " de 12 horas, solo de noche";
    if (horario === "dia") return n + " de 12 horas, solo de día";
    return n + ", horario por confirmar";
  }
  function cover(extras) {
    const list = extras || [];
    if (!list.length || list.indexOf("nada") !== -1) return "con supervisión";
    const parts = [list.indexOf("extra") !== -1 ? "supervisión extra" : "supervisión"];
    if (list.indexOf("camaras") !== -1) parts.push("medios tecnológicos");
    if (list.indexOf("acceso") !== -1) parts.push("control de acceso");
    if (list.indexOf("canino") !== -1) parts.push("apoyo canino");
    if (list.indexOf("apoyo") !== -1) parts.push("vehículo de apoyo");
    if (list.indexOf("central") !== -1) parts.push("comunicación con la central");
    return "con " + joinEs(parts);
  }
  function detailOf(a) {
    if (a.tipo === "conjunto") return [countPhrase(a.porterias, "portería", "porterías"), labelOf(a.torres) + " torres o casas", labelOf(a.estrato), a.camarasHoy === "si" ? "tiene cámaras" : "sin cámaras hoy"].join(" · ");
    if (a.tipo === "edificio") return [labelOf(a.pisos) + " pisos", countPhrase(a.accesosEd, "acceso", "accesos"), a.visitantes === "si" ? "con control de visitantes" : "sin control de visitantes"].join(" · ");
    if (a.tipo === "comercio") return [labelOf(a.comercioTipo), labelOf(a.comercioHora)].join(" · ");
    if (a.tipo === "bodega") return ["tamaño " + labelOf(a.bodegaTam).toLowerCase(), a.rondas === "si" ? "rondas en el perímetro" : "sin rondas", a.caninoBodega === "si" ? "interés en apoyo canino" : "sin apoyo canino"].join(" · ");
    if (a.tipo === "obra") return [labelOf(a.obraTiempo).toLowerCase(), labelOf(a.obraTurno).toLowerCase()].join(" · ");
    if (a.tipo === "escolta") return [labelOf(a.escQue), labelOf(a.escFrec).toLowerCase(), (a.origen || "") + " a " + (a.destino || "")].join(" · ");
    return a.otroTexto || "";
  }
  function extrasLabel(a) {
    const list = a.extras || [];
    if (!list.length || list.indexOf("nada") !== -1) return "Nada más";
    return list.map(labelOf).join(", ");
  }
  function scheme(a) {
    const tipo = labelOf(a.tipo);
    let cuerpo = "";
    if (a.tipo === "conjunto") cuerpo = posts(a.porterias, a.horario) + ", " + cover(a.extras);
    else if (a.tipo === "edificio") cuerpo = posts(a.accesosEd, a.horario) + ", " + cover(a.extras);
    else if (a.tipo === "comercio" || a.tipo === "otro") cuerpo = posts("1", a.horario) + ", " + cover(a.extras);
    else if (a.tipo === "bodega") {
      const bits = [posts("1", a.horario) + ", en el acceso"];
      if (a.rondas === "si") bits.push("rondas en el perímetro");
      if (a.caninoBodega === "si" || (a.extras || []).indexOf("canino") !== -1) bits.push("apoyo canino");
      cuerpo = bits.join(", ") + ", " + cover((a.extras || []).filter((id) => id !== "canino"));
    } else if (a.tipo === "obra") {
      cuerpo = posts("1", a.horario) + ", en la obra, " + cover(a.extras);
    } else if (a.tipo === "escolta") {
      cuerpo = "escolta de " + labelOf(a.escQue).toLowerCase() + ", con frecuencia " + labelOf(a.escFrec).toLowerCase() + ", de " + (a.origen || "") + " a " + (a.destino || "") + ", " + cover(a.extras);
    }
    const lead = [tipo, detailOf(a), a.tipo === "escolta" ? "" : horarioLabel(a)].filter(Boolean).join(" · ");
    return lead + ". Esquema sugerido: " + cuerpo + ". Un asesor confirma el esquema y la cotización después de visitar el sitio.";
  }
  function priority(a) {
    if (a.cuando === "ya" || a.empresa === "cambiar") return "[PRIORIDAD ALTA]";
    if (a.cuando === "mes") return "[PRIORIDAD MEDIA]";
    return "[PRIORIDAD NORMAL]";
  }
  function message(a) {
    const ciudad = [a.ciudad, a.barrio].filter(Boolean).join(", ");
    const linea = [
      "Tipo: " + labelOf(a.tipo),
      "Detalle: " + detailOf(a),
      "Horario: " + horarioLabel(a),
      "Adicionales: " + extrasLabel(a),
      "Urgencia: " + labelOf(a.cuando),
      "Empresa actual: " + (a.empresa === "cambiar" ? "Sí, quiere cambiar" : "No"),
      "Ciudad: " + ciudad
    ].join(" | ");
    let quien = "Nombre: " + (a.nombre || "") + " | Cargo: " + labelOf(a.cargo) + " | Tel: " + (a.telefono || "");
    if (a.correo) quien += " | Correo: " + a.correo;
    return priority(a) + "\nHola REDSEG, quiero una cotización.\n" + linea + "\n" + quien;
  }
  function waHref(text) {
    const base = REDSEG_WA ? "https://wa.me/" + REDSEG_WA : "https://wa.me/";
    return base + "?text=" + encodeURIComponent(text);
  }

  function field(name, title, type, value, extra) {
    return '<label>' + esc(title) + '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '"' + (extra || "") + "></label>";
  }

  function paintOptions(step) {
    const many = step.options.length >= 4 ? " cols-2" : "";
    const chosen = step.kind === "multi" ? (answers.extras || []) : [answers[step.id]];
    const html = step.options.map((item) => {
      const on = chosen.indexOf(item.id) !== -1;
      const mark = item.icon || '<span class="q-mark">' + esc(item.label.slice(0, 2)) + "</span>";
      const aria = 'aria-pressed="' + (on ? "true" : "false") + '"';
      return '<button type="button" class="q-opt' + (on ? " is-on" : "") + '" data-field="' + esc(step.id) + '" data-option="' + esc(item.id) + '" ' + aria + ">" + mark + "<span>" + esc(item.label) + "</span></button>";
    }).join("");
    return '<div class="q-options' + many + '" role="group" aria-label="' + esc(step.ask) + '">' + html + "</div>";
  }

  function ready(step) {
    if (!step) return false;
    if (step.kind === "group") return step.parts.every(ready);
    if (step.kind === "single") return !!answers[step.id];
    if (step.kind === "multi") return (answers.extras || []).length > 0;
    if (step.kind === "texto") return (answers.otroTexto || "").trim().length >= 3;
    if (step.kind === "ruta") return (answers.origen || "").trim().length >= 2 && (answers.destino || "").trim().length >= 2;
    if (step.kind === "lugar") return (answers.ciudad || "").trim().length >= 2 && (answers.barrio || "").trim().length >= 2;
    if (step.kind === "datos") {
      const mailOk = !answers.correo || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.correo);
      return (answers.nombre || "").trim().length >= 3 && !!answers.cargo && (answers.telefono || "").trim().length >= 7 && mailOk && !!answers.datos;
    }
    return false;
  }

  function paintPart(part, hideAsk) {
    let html = '<div class="q-block">';
    if (!hideAsk) html += "<h4>" + esc(part.ask) + "</h4>";
    if (part.kind === "single" || part.kind === "multi") html += paintOptions(part);
    if (part.kind === "texto") {
      html += '<div class="q-fields"><label>Describa el sitio<textarea id="q-otro" rows="3" maxlength="160">' + esc(answers.otroTexto || "") + "</textarea></label></div>";
    }
    if (part.kind === "ruta") {
      html += '<div class="q-fields">' + field("origen", "Ciudad de origen", "text", answers.origen || "", ' id="q-origen" autocomplete="address-level2"') +
        field("destino", "Ciudad de destino", "text", answers.destino || "", ' id="q-destino" autocomplete="address-level2"') + "</div>";
    }
    if (part.kind === "lugar") {
      html += '<div class="q-fields">' + field("ciudad", "Ciudad", "text", answers.ciudad || "", ' id="q-ciudad" autocomplete="address-level2"') +
        field("barrio", "Barrio o sector", "text", answers.barrio || "", ' id="q-barrio"') + "</div>";
    }
    if (part.kind === "multi") html += '<p class="q-note">Puede elegir más de una. «Nada más» va sola.</p>';
    return html + "</div>";
  }

  function render(focusIt) {
    const flow = buildFlow(answers);
    flow.forEach((step) => {
      remember(step.options);
      (step.parts || []).forEach((part) => remember(part.options));
    });
    remember([
      opt("conjunto", "Conjunto residencial"), opt("edificio", "Edificio u oficinas"), opt("comercio", "Comercio o local"),
      opt("bodega", "Bodega o industria"), opt("obra", "Obra en construcción"), opt("escolta", "Escolta o traslado"), opt("otro", "Otro"),
      opt("ya", "De inmediato"), opt("mes", "Este mes"), opt("comparando", "Estoy comparando opciones"),
      opt("cambiar", "Sí, quiero cambiar"), opt("apoyo", "Vehículo de apoyo"), opt("central", "Comunicación con la central"),
      opt("administrador", "Administrador"), opt("gerente", "Gerente"),
      opt("dueno", "Dueño"), opt("cargo-otro", "Otro"), opt("24", "24 horas"), opt("noche", "Solo de noche (12 h)"),
      opt("dia", "Solo de día (12 h)"), opt("nose", "No sé, que me asesoren"), opt("1", "1"), opt("2", "2"), opt("3+", "3 o más")
    ]);
    const final = index >= flow.length;
    const step = final ? null : flow[Math.max(0, Math.min(index, flow.length - 1))];
    const total = 5;
    const current = final ? total : Math.min(total, index + 1);
    countEl.textContent = final ? "Listo" : "Paso " + current + " de " + total;
    fill.style.width = (final ? 100 : Math.round((current / total) * 100)) + "%";
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(current));
    bar.setAttribute("aria-valuetext", countEl.textContent);

    let body = "";
    if (final) {
      const text = message(answers);
      body = '<h3 id="q-title" tabindex="-1">Tu esquema sugerido</h3><p class="q-summary">' + esc(scheme(answers)) + "</p>" +
        '<div class="q-actions"><a class="btn" id="q-wa" data-send target="_blank" rel="noopener" href="' + esc(waHref(text)) + '">Enviar por WhatsApp</a>' +
        '<a class="btn q-back" id="q-mail" data-send href="' + esc("mailto:" + REDSEG_MAIL + "?subject=" + encodeURIComponent("Cotización REDSEG") + "&body=" + encodeURIComponent(text)) + '">Enviar por correo</a></div>' +
        '<p class="q-note">[CONFIRMAR número de REDSEG]. El correo de destino sigue en confirmación: ' + esc(REDSEG_MAIL) + ".</p>" +
        '<div class="q-nav"><button type="button" class="btn q-back" data-back>Atrás</button></div>';
    } else {
      body = '<h3 id="q-title" tabindex="-1">' + esc(step.ask) + "</h3>";
      if (step.kind === "group") {
        step.parts.forEach((part, at) => { body += paintPart(part, at === 0 && part.ask === step.ask); });
      }
      if (step.kind === "single" || step.kind === "multi") body += paintOptions(step);
      if (step.kind === "datos") {
        const cargos = [opt("administrador", "Administrador", I.user), opt("gerente", "Gerente", I.user), opt("dueno", "Dueño", I.user), opt("cargo-otro", "Otro", I.otro)];
        remember(cargos);
        body += '<p class="q-note">Cargo</p>' + paintOptions({ id: "cargo", ask: "Cargo", kind: "single", options: cargos });
        body += '<div class="q-fields">' +
          field("nombre", "Nombre", "text", answers.nombre || "", ' id="q-nombre" autocomplete="name"') +
          field("telefono", "Teléfono", "tel", answers.telefono || "", ' id="q-telefono" autocomplete="tel"') +
          field("correo", "Correo (opcional)", "email", answers.correo || "", ' id="q-correo" autocomplete="email"') +
          "</div>" +
          '<label class="q-check"><input type="checkbox" id="q-datos"' + (answers.datos ? " checked" : "") + '><span>Acepto el tratamiento de estos datos para esta cotización, según la Ley 1581 de 2012.</span></label>';
      }
      if (step.kind === "multi") body += '<p class="q-note">Puede elegir más de una. «Nada más» va sola.</p>';
      body += '<p class="q-error" id="q-error" hidden></p>';
      body += '<div class="q-nav">' + (index > 0 ? '<button type="button" class="btn q-back" data-back>Atrás</button>' : "") +
        '<button type="button" class="btn" data-next>Continuar</button></div>';
    }
    stage.innerHTML = '<div class="q-screen">' + body + "</div>";
    save();
    bind(step, final);
    if (focusIt && booted) {
      const title = document.getElementById("q-title");
      if (title) title.focus({ preventScroll: true });
      const header = 52;
      const h2 = document.querySelector("#contacto h2");
      const card = document.querySelector(".q-screen");
      const h2Doc = h2.getBoundingClientRect().top + window.scrollY;
      const cardBottom = card.getBoundingClientRect().bottom + window.scrollY;
      const titleTop = h2Doc - header;
      const fitsWithTitle = cardBottom - titleTop <= window.innerHeight - 8;
      const quoterTop = document.getElementById("cotizador").getBoundingClientRect().top + window.scrollY - header;
      const top = Math.max(0, fitsWithTitle ? titleTop : quoterTop);
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      try { window.scrollTo({ top: top, left: 0, behavior: "instant" }); }
      catch (err) { window.scrollTo(0, top); }
      root.scrollTop = top;
      root.style.scrollBehavior = previous;
    }
    booted = true;
  }

  function showError(text) {
    const box = document.getElementById("q-error");
    if (!box) return;
    box.hidden = !text;
    box.textContent = text || "";
  }

  function bind(step, final) {
    const back = stage.querySelector("[data-back]");
    if (back) back.addEventListener("click", () => { index = Math.max(0, index - 1); render(true); });
    stage.querySelectorAll("[data-send]").forEach((link) => {
      link.addEventListener("click", () => wipe());
    });
    if (final) return;
    stage.querySelectorAll("[data-option]").forEach((button) => {
      button.addEventListener("click", () => {
        const field = button.getAttribute("data-field");
        choose(field, button.getAttribute("data-option"), field === "extras" ? "multi" : "single");
      });
    });
    stage.querySelectorAll(".q-options").forEach((group) => {
      group.addEventListener("keydown", (event) => {
        const items = [...group.querySelectorAll("[data-option]")];
        const at = items.indexOf(document.activeElement);
        if (at < 0) return;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          items[(at + 1) % items.length].focus();
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          items[(at - 1 + items.length) % items.length].focus();
        }
      });
    });
    const next = stage.querySelector("[data-next]");
    if (next) next.addEventListener("click", () => advance(step));
    const map = {
      "q-otro": "otroTexto", "q-origen": "origen", "q-destino": "destino",
      "q-ciudad": "ciudad", "q-barrio": "barrio", "q-nombre": "nombre",
      "q-telefono": "telefono", "q-correo": "correo"
    };
    Object.keys(map).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("input", () => { answers[map[id]] = input.value; save(); });
    });
    const datos = document.getElementById("q-datos");
    if (datos) datos.addEventListener("change", () => { answers.datos = datos.checked; save(); });
  }

  function choose(field, id, kind) {
    if (kind === "multi") {
      let list = (answers.extras || []).slice();
      if (id === "nada") list = list.indexOf("nada") === -1 ? ["nada"] : [];
      else {
        list = list.filter((item) => item !== "nada");
        const at = list.indexOf(id);
        if (at === -1) list.push(id); else list.splice(at, 1);
      }
      answers.extras = list;
      save();
      render(false);
      const again = stage.querySelector('[data-option="' + CSS.escape(id) + '"]');
      if (again) again.focus();
      return;
    }
    if (field === "tipo" && answers.tipo !== id) {
      ["porterias", "torres", "estrato", "camarasHoy", "pisos", "accesosEd", "visitantes", "comercioTipo", "comercioHora", "bodegaTam", "rondas", "caninoBodega", "obraTiempo", "obraTurno", "escQue", "escFrec", "origen", "destino", "otroTexto", "horario", "extras"].forEach((key) => { delete answers[key]; });
    }
    answers[field] = id;
    save();
    if (field === "tipo") {
      index += 1;
      render(true);
      return;
    }
    render(false);
    const again = stage.querySelector('[data-option="' + CSS.escape(id) + '"]');
    if (again) again.focus();
  }

  function advance(step) {
    if (step.kind === "datos") {
      const mail = (answers.correo || "").trim();
      answers.correo = mail;
      if ((answers.nombre || "").trim().length < 3) return showError("Escriba el nombre.");
      if (!answers.cargo) return showError("Elija el cargo.");
      if ((answers.telefono || "").trim().length < 7) return showError("Escriba un teléfono.");
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return showError("Escriba un correo válido o déjelo vacío.");
      if (!answers.datos) return showError("Debe aceptar el tratamiento de los datos.");
    } else if (!ready(step)) {
      const part = step.kind === "group" ? (step.parts.find((item) => !ready(item)) || step) : step;
      const ask = part.kind === "ruta" || part.kind === "lugar" || part.kind === "texto"
        ? "Complete los campos para continuar."
        : (part.ask && step.kind === "group" ? "Falta responder: " + part.ask : "Elija una respuesta para continuar.");
      return showError(ask);
    }
    index += 1;
    render(true);
  }

  load();
  render(false);
  document.querySelectorAll("[data-quote]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      index = 0;
      save();
      render(true);
    });
  });
})();
