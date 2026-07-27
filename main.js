/* =============================================================================
   ByC Refacciones — main.js
   Patrón IIFE clásico (sin módulos ES): funciona en file://, FTP y Hostinger.
   Cada init está envuelto en safe(): si uno falla, el resto sigue vivo.
   ========================================================================== */

(function () {
  "use strict";

  var data = window.__BYC__ || {};

  /* --------------------------------------------------------------- helpers */
  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isDesktop = function () { return window.innerWidth >= 960; };

  /* =========================================================== 1. SPLASH */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;
    var hidden = false;
    function hide() {
      if (hidden) return;
      hidden = true;
      splash.classList.add("is-out");
      document.documentElement.classList.add("splash-done");
    }
    if (document.readyState === "complete") setTimeout(hide, 1500);
    else window.addEventListener("load", function () { setTimeout(hide, 1300); });
    setTimeout(hide, 4000); // red de seguridad JS (el CSS tiene otra a 4.5s)
  }

  /* ============================================================== 2. NAV */
  function initNav() {
    var nav = $("[data-nav]");
    var burger = $("[data-burger]");
    var links = $(".nav-links");
    if (!nav) return;

    function onScroll() {
      nav.classList.toggle("is-stuck", window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (burger && links) {
      burger.addEventListener("click", function () {
        var open = links.classList.toggle("is-open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        document.body.style.overflow = open ? "hidden" : "";
      });
      links.addEventListener("click", function (e) {
        if (!e.target.closest("a")) return;
        links.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    }
  }

  /* ================================================== 3. SCROLL SUAVE */
  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var offset = 70;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - offset,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ==================================================== 4. REVEALS
     revealOnce(): muestra elementos al entrar en pantalla.
     Triple red de seguridad, en este orden:
       1. IntersectionObserver (lo normal).
       2. Si el observer no reporta nada en 1,5 s, se pasa a escuchar el scroll
          (hay navegadores y vistas previas donde el observer no dispara nunca).
       3. A los 8 s se muestra sin condiciones todo lo que siga oculto.
     Así es imposible que un texto quede invisible. */
  function revealOnce(items, cls, onShow) {
    if (!items.length) return;

    var pending = items.slice();
    var ioFired = false;

    function show(el) {
      el.classList.add(cls);
      var i = pending.indexOf(el);
      if (i > -1) pending.splice(i, 1);
      if (onShow) { try { onShow(el); } catch (e) { /* noop */ } }
    }

    function sweep(margin) {
      pending.slice().forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * margin && r.bottom > -window.innerHeight * 0.5) show(el);
      });
    }

    if (typeof IntersectionObserver !== "undefined") {
      var io = new IntersectionObserver(function (entries) {
        ioFired = true;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          show(entry.target);
          io.unobserve(entry.target);
        });
      }, { threshold: 0.02, rootMargin: "0px 0px -2% 0px" });
      items.forEach(function (el) { io.observe(el); });
    }

    // Red 2 — fallback por scroll si el observer no dio señales
    setTimeout(function () {
      if (ioFired || !pending.length) return;
      var ticking = false;
      function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          sweep(0.94);
          if (!pending.length) {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
          }
        });
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      onScroll();
    }, 1500);

    // Red 3 — a los 8 s, todo visible pase lo que pase
    setTimeout(function () {
      pending.slice().forEach(show);
    }, 8000);

    sweep(1);
  }

  function initReveals() {
    revealOnce($$(".reveal"), "is-visible");
  }

  /* ============================================== 5. SPLIT TEXT (palabras) */
  function escHTML(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function splitWords(el) {
    if (el.dataset.splitDone) return $$(".split-word", el);
    el.dataset.splitDone = "1";
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));

    var counter = { n: 0 };
    function wrap(text) {
      return text.split(/(\s+)/).map(function (w) {
        if (/^\s*$/.test(w)) return w;
        var i = counter.n++;
        return '<span class="split-word" style="--wi:' + i + '" aria-hidden="true">' + escHTML(w) + "</span>";
      }).join("");
    }

    function walk(node) {
      return Array.prototype.map.call(node.childNodes, function (child) {
        if (child.nodeType === 3) return wrap(child.textContent);
        if (child.nodeName === "BR") return "<br>";
        if (child.nodeType === 1) {
          var tag = child.tagName.toLowerCase();
          var cls = child.className ? ' class="' + escHTML(child.className) + '"' : "";
          return "<" + tag + cls + ">" + walk(child) + "</" + tag + ">";
        }
        return "";
      }).join("");
    }

    el.innerHTML = walk(el);
    return $$(".split-word", el);
  }

  function initSplitText() {
    var targets = $$("[data-split]");
    if (!targets.length) return;

    targets.forEach(function (el) {
      el.classList.remove("reveal"); // defensa extra (el CSS ya lo neutraliza)
      splitWords(el);
    });

    // Al entrar en pantalla se anima palabra por palabra; pasado el tiempo de
    // la animación se fija el estado final por si el navegador no la ejecutó.
    revealOnce(targets, "is-split-in", function (el) {
      var n = $$(".split-word", el).length;
      setTimeout(function () { el.classList.add("is-split-done"); }, n * 42 + 1600);
    });

    // Última defensa global: a los 9 s ninguna palabra puede seguir oculta
    setTimeout(function () {
      document.body.classList.add("no-js-fallback");
    }, 9000);
  }

  /* ================================== 6. ICONOS LINE-ART QUE SE TRAZAN */
  function initDrawIcons() {
    var svgs = $$("[data-draw]");
    if (!svgs.length) return;

    svgs.forEach(function (svg) {
      var shapes = $$("path, circle, rect", svg);
      shapes.forEach(function (shape, i) {
        var len = 600;
        try {
          if (typeof shape.getTotalLength === "function") len = Math.ceil(shape.getTotalLength()) || 600;
          else if (shape.tagName === "rect") {
            len = Math.ceil((parseFloat(shape.getAttribute("width")) + parseFloat(shape.getAttribute("height"))) * 2) || 600;
          }
        } catch (e) { /* jsdom / navegadores viejos */ }
        shape.style.setProperty("--len", len);
        shape.style.setProperty("--di", i);
      });
    });

    revealOnce(svgs, "is-drawn");
  }

  /* ========================================== 7. CURSOR PERSONALIZADO */
  function initCursor() {
    if (!fineHover) return;
    var cursor = $("[data-cursor]");
    if (!cursor) return;
    var ring = $(".cursor-ring", cursor);
    var label = $(".cursor-label", cursor);

    var mx = 0, my = 0, rx = 0, ry = 0, first = false, raf = 0;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!first) {
        first = true; rx = mx; ry = my;
        cursor.classList.add("is-ready");
      }
      if (!raf) raf = requestAnimationFrame(loop);
    });

    function loop() {
      raf = 0;
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      label.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      if (Math.abs(mx - rx) > 0.4 || Math.abs(my - ry) > 0.4) raf = requestAnimationFrame(loop);
    }

    var SEL = "a, button, [data-cursor-label], .svc-card, .lane figure, .resena";
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest(SEL);
      if (!t) return;
      var txt = t.getAttribute("data-cursor-label") ||
        (t.closest("[data-cursor-label]") && t.closest("[data-cursor-label]").getAttribute("data-cursor-label")) || "";
      cursor.classList.add("is-active");
      label.textContent = txt;
    });
    document.addEventListener("mouseout", function (e) {
      var t = e.target.closest(SEL);
      if (!t) return;
      if (t.contains(e.relatedTarget)) return;
      cursor.classList.remove("is-active");
      label.textContent = "";
    });
  }

  /* ========================================= 8. FORMULARIO → WHATSAPP */
  function initForm() {
    var form = $("[data-form]");
    if (!form) return;
    var status = $("[data-form-status]", form);
    var wa = (data.brand && data.brand.whatsapp) || "5490000000000";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var fd = new FormData(form);
      var nombre = (fd.get("nombre") || "").toString().trim();
      var tel = (fd.get("telefono") || "").toString().trim();
      var tipo = (fd.get("tipo") || "").toString().trim();
      var sup = (fd.get("superficie") || "").toString().trim();
      var msg = (fd.get("mensaje") || "").toString().trim();

      var lineas = [
        "Hola ByC Refacciones, quiero pedir un presupuesto.",
        "",
        "Nombre: " + nombre,
        "Teléfono: " + tel,
        "Tipo de reforma: " + tipo
      ];
      if (sup) lineas.push("Superficie aprox.: " + sup + " m²");
      if (msg) lineas.push("", "Mensaje: " + msg);

      var url = "https://wa.me/" + wa + "?text=" + encodeURIComponent(lineas.join("\n"));

      if (status) status.textContent = "Abriendo WhatsApp con tu consulta…";
      window.open(url, "_blank", "noopener");
      setTimeout(function () {
        if (status) status.textContent = "Si no se abrió WhatsApp, escribinos al 011 0000-0000.";
      }, 2500);
    });
  }

  /* ======================================= 9. SERVICIOS: SCROLL HORIZONTAL */
  function updateSvcProgress(index, total) {
    var cur = $("[data-svc-current]");
    var bar = $("[data-svc-bar]");
    var n = Math.min(Math.max(index + 1, 1), total);
    if (cur) cur.textContent = n < 10 ? "0" + n : String(n);
    if (bar) bar.style.width = (n / total * 100) + "%";
  }

  function initServicesFallbackProgress() {
    var viewport = $("[data-svc-viewport]");
    var track = $("[data-svc-track]");
    if (!viewport || !track) return;
    var cards = $$(".svc-card", track);
    if (!cards.length) return;

    viewport.addEventListener("scroll", function () {
      var max = track.scrollWidth - viewport.clientWidth;
      var p = max > 0 ? viewport.scrollLeft / max : 0;
      updateSvcProgress(Math.round(p * (cards.length - 1)), cards.length);
    }, { passive: true });
  }

  function initServicesPinned() {
    var section = $("[data-svc-section]");
    var viewport = $("[data-svc-viewport]");
    var track = $("[data-svc-track]");
    if (!section || !viewport || !track) return;
    if (!window.gsap || !window.ScrollTrigger) return;

    var cards = $$(".svc-card", track);
    if (!cards.length) return;

    var getDistance = function () {
      return Math.max(0, track.scrollWidth - window.innerWidth + 40);
    };

    function build() {
      section.classList.add("is-pinned");
      return gsap.to(track, {
        x: function () { return -getDistance(); },
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: function () { return "+=" + (getDistance() + window.innerHeight * 0.4); },
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: function (self) {
            updateSvcProgress(Math.round(self.progress * (cards.length - 1)), cards.length);
          }
        }
      });
    }

    // gsap.matchMedia arma y desarma el pin al cruzar el breakpoint (o al
    // redimensionar la ventana), así el modo escritorio nunca queda sin activar.
    if (typeof gsap.matchMedia === "function") {
      gsap.matchMedia().add("(min-width: 960px)", function () {
        var tween = build();
        return function () {
          section.classList.remove("is-pinned");
          gsap.set(track, { clearProps: "transform" });
          if (tween) tween.kill();
        };
      });
    } else if (isDesktop()) {
      build();
    }
  }

  /* ================================== 10. PARALLAX SUAVE DEL HERO */
  function initHeroParallax() {
    var img = $("[data-parallax]");
    if (!img || !window.gsap || !window.ScrollTrigger) return;
    gsap.to(img, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  }

  /* =================================== 11. GALERÍA: duplicar carriles */
  function initLanes() {
    $$(".lane-track").forEach(function (track) {
      if (track.dataset.duped) return;
      track.dataset.duped = "1";
      track.innerHTML = track.innerHTML + track.innerHTML;
    });
  }

  /* ================================== 12. ASISTENTE DE SOPORTE (CHAT)

     Dos motores, en este orden:
       1. Gemini, SÓLO si existe lib/ai-config.js con proxyUrl o apiKey.
       2. Base de respuestas propia (window.__BYC__.faq). Siempre disponible,
          sin internet, sin claves y sin costo.
     Si Gemini falla por lo que sea (sin crédito, sin red, cuota agotada),
     el chat responde igual con el motor local. Nunca queda mudo.
     ------------------------------------------------------------------- */

  /* --- normalización de texto: minúsculas y sin acentos --- */
  var RE_ACENTOS = new RegExp("[\u0300-\u036f]", "g");

  function norm(s) {
    var t = String(s || "").toLowerCase();
    if (typeof t.normalize === "function") {
      t = t.normalize("NFD").replace(RE_ACENTOS, "");
    }
    return t.replace(/[^a-z0-9ñ\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  /* --- motor local: puntúa cada FAQ contra la consulta --- */
  function localAnswer(query) {
    var faq = data.faq || [];
    if (!faq.length) return null;
    var q = norm(query);
    if (q.length < 2) return null;

    var qWords = q.split(" ");
    function tieneToken(w) {
      for (var i = 0; i < qWords.length; i++) {
        // coincide la palabra entera o una variante con la misma raíz
        // ("baños" encuentra "baño", "pisos" encuentra "piso")
        if (qWords[i] === w) return true;
        if (w.length >= 4 && qWords[i].indexOf(w) === 0) return true;
        if (qWords[i].length >= 4 && w.indexOf(qWords[i]) === 0) return true;
      }
      return false;
    }

    var best = null, bestScore = 0;
    faq.forEach(function (item) {
      var score = 0;

      (item.claves || []).forEach(function (k) {
        var key = norm(k);
        if (!key) return;
        var partes = key.split(" ");

        if (partes.length > 1) {
          // clave de varias palabras: vale si aparecen TODAS, aunque estén separadas
          // ("cuanto sale" matchea "cuanto me sale")
          var todas = partes.every(tieneToken);
          if (todas) score += q.indexOf(key) > -1 ? 4 : 3;
        } else if (tieneToken(key)) {
          score += 2;
        }
      });

      // palabras significativas del título de la pregunta
      norm(item.pregunta).split(" ").forEach(function (w) {
        if (w.length > 4 && tieneToken(w)) score += 1;
      });

      if (score > bestScore) { bestScore = score; best = item; }
    });

    return bestScore >= 2 ? best.respuesta : null;
  }

  var CHAT_FALLBACK =
    "Esa no la tengo respondida acá. Lo más rápido es escribirnos por WhatsApp o " +
    "dejar tus datos en el formulario de presupuesto de esta misma página: " +
    "coordinamos la visita técnica, vemos la cocina y te contestamos con precisión.";

  /* --- motor Gemini (opcional) --- */
  function geminiConfig() {
    var c = window.__BYC_AI__;
    if (!c) return null;
    if (!c.proxyUrl && !c.apiKey) return null;
    return c;
  }

  function buildSystemPrompt() {
    var b = data.brand || {};
    var faqText = (data.faq || []).map(function (f) {
      return "P: " + f.pregunta + "\nR: " + f.respuesta;
    }).join("\n\n");

    return [
      "Sos el asistente de atención al cliente de " + (b.nombre || "ByC Refacciones") + ",",
      "una empresa de reformas y remodelaciones integrales especializada en cocinas,",
      "ubicada en " + (b.direccion || "") + ", " + (b.barrio || "") + ", " + (b.ciudad || "") + ".",
      "Zona de trabajo: " + (b.zonaTrabajo || "CABA y Gran Buenos Aires") + ".",
      "Horario: " + (b.horario || "") + ".",
      "Calificación en Google: " + (b.ratingValor || "") + " sobre 5 con " + (b.ratingCantidad || "") + " reseñas.",
      "",
      "REGLAS ESTRICTAS:",
      "1. Respondé en castellano rioplatense (voseo: 'podés', 'necesitás', 'tenés'). Nada de 'tú' ni 'usted'.",
      "2. Máximo 90 palabras. Directo, cálido, de oficio. Sin viñetas salvo que ayuden mucho.",
      "3. NUNCA des precios, montos ni rangos de dinero. Si preguntan cuánto sale, explicá que el",
      "   presupuesto sale de la visita técnica sin cargo y ofrecé coordinarla.",
      "4. NUNCA inventes datos que no estén acá: ni años de experiencia, ni matrículas, ni",
      "   certificaciones, ni cantidad de obras hechas, ni nombres de clientes.",
      "5. Si la consulta no es sobre reformas, cocinas o la empresa, decilo con amabilidad y",
      "   reconducí al tema o a hablar con una persona por WhatsApp.",
      "6. Si no sabés algo, decí que no lo sabés y derivá a la visita técnica o al WhatsApp.",
      "7. No prometas plazos exactos ni resultados garantizados para un caso puntual.",
      "",
      "INFORMACIÓN DE REFERENCIA (usala como fuente de verdad):",
      faqText
    ].join("\n");
  }

  function geminiAsk(cfg, history, query) {
    var model = cfg.model || "gemini-2.5-flash";
    var url, headers = { "Content-Type": "application/json" };

    if (cfg.proxyUrl) {
      url = cfg.proxyUrl;
    } else {
      url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
      headers["x-goog-api-key"] = cfg.apiKey;
    }

    var contents = history.slice(-6).map(function (m) {
      return { role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] };
    });
    contents.push({ role: "user", parts: [{ text: query }] });

    var body = {
      contents: contents,
      systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
      generationConfig: { temperature: 0.4, maxOutputTokens: 400, topP: 0.9 },
      safetySettings: []
    };

    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;

    return fetch(url, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) return res.text().then(function (t) { throw new Error("HTTP " + res.status + " " + t.slice(0, 160)); });
      return res.json();
    }).then(function (json) {
      var cand = json && json.candidates && json.candidates[0];
      var parts = cand && cand.content && cand.content.parts;
      var text = parts && parts.map(function (p) { return p.text || ""; }).join("").trim();
      if (!text) throw new Error("respuesta vacía");
      return text;
    });
  }

  function initChat() {
    var fab = $("[data-chat-toggle]");
    var panel = $("[data-chat-panel]");
    if (!fab || !panel) return;

    var log = $("[data-chat-log]", panel);
    var chips = $("[data-chat-chips]", panel);
    var form = $("[data-chat-form]", panel);
    var input = $("[data-chat-input]", panel);
    var sendBtn = form ? form.querySelector("button") : null;
    var statusEl = $("[data-chat-status]", panel);
    var closeBtn = $("[data-chat-close]", panel);

    var cfg = geminiConfig();
    var aiOn = !!cfg;
    var history = [];
    var busy = false;

    if (aiOn && statusEl) {
      statusEl.textContent = "Asistente con IA";
      statusEl.classList.add("is-ai");
    }

    function scrollDown() { log.scrollTop = log.scrollHeight; }

    function addMsg(text, who, extraClass) {
      var wrap = document.createElement("div");
      wrap.className = "chat-msg chat-msg-" + who + (extraClass ? " " + extraClass : "");
      var p = document.createElement("p");
      p.textContent = text;
      wrap.appendChild(p);
      log.appendChild(wrap);
      scrollDown();
      return wrap;
    }

    function addTyping() {
      var wrap = document.createElement("div");
      wrap.className = "chat-msg chat-msg-bot";
      wrap.innerHTML = '<div class="chat-typing"><span></span><span></span><span></span></div>';
      log.appendChild(wrap);
      scrollDown();
      return wrap;
    }

    function renderChips() {
      if (!chips) return;
      chips.innerHTML = "";
      var picks = (data.faq || []).filter(function (f) { return f.destacada; }).slice(0, 4);
      if (!picks.length) picks = (data.faq || []).slice(0, 4);
      picks.forEach(function (f) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chat-chip";
        b.textContent = f.pregunta;
        b.addEventListener("click", function () { ask(f.pregunta); });
        chips.appendChild(b);
      });
    }

    function setBusy(v) {
      busy = v;
      if (sendBtn) sendBtn.disabled = v;
      if (input) input.disabled = v;
    }

    function reply(text, note) {
      addMsg(text, "bot");
      history.push({ role: "model", text: text });
      if (note) addMsg(note, "bot", "chat-msg-note");
      if (chips && !chips.children.length) renderChips();
    }

    function ask(query) {
      query = String(query || "").trim();
      if (!query || busy) return;

      addMsg(query, "user");
      history.push({ role: "user", text: query });
      if (input) input.value = "";
      if (chips) chips.innerHTML = "";
      setBusy(true);

      var typing = addTyping();
      var local = localAnswer(query);

      function finish(text, note) {
        typing.remove();
        setBusy(false);
        reply(text, note);
        if (input) input.focus();
      }

      if (aiOn) {
        geminiAsk(cfg, history.slice(0, -1), query)
          .then(function (text) { finish(text); })
          .catch(function (err) {
            console.warn("[chat] Gemini no disponible, uso respuestas propias:", err.message);
            aiOn = false; // no reintentar en esta sesión
            if (statusEl) { statusEl.textContent = "Responde al instante"; statusEl.classList.remove("is-ai"); }
            finish(local || CHAT_FALLBACK);
          });
      } else {
        // pequeña demora para que se lea como una conversación, no como un buscador
        setTimeout(function () { finish(local || CHAT_FALLBACK); }, 420);
      }
    }

    function open() {
      panel.hidden = false;
      fab.setAttribute("aria-expanded", "true");
      fab.setAttribute("aria-label", "Cerrar asistente de ByC Refacciones");
      if (!chips.children.length) renderChips();
      setTimeout(function () { if (input && fineHover) input.focus(); }, 120);
    }
    function close() {
      panel.hidden = true;
      fab.setAttribute("aria-expanded", "false");
      fab.setAttribute("aria-label", "Abrir asistente de ByC Refacciones");
    }

    fab.addEventListener("click", function () {
      if (panel.hidden) open(); else close();
    });
    if (closeBtn) closeBtn.addEventListener("click", close);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { close(); fab.focus(); }
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        ask(input ? input.value : "");
      });
    }

    renderChips();
  }

  /* ======================================================== 13. BOOT */
  function boot() {
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initSmoothScroll, "initSmoothScroll");
    safe(initSplitText, "initSplitText");
    safe(initReveals, "initReveals");
    safe(initDrawIcons, "initDrawIcons");
    safe(initCursor, "initCursor");
    safe(initForm, "initForm");
    safe(initChat, "initChat");
    safe(initLanes, "initLanes");
    safe(initServicesFallbackProgress, "initServicesFallbackProgress");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (e) { /* noop */ }
      safe(initHeroParallax, "initHeroParallax");
      safe(initServicesPinned, "initServicesPinned");

      // Recalcular medidas cuando terminan de cargar fuentes e imágenes:
      // si no, el pin de servicios mide con las tipografías de reserva.
      window.addEventListener("load", function () { ScrollTrigger.refresh(); });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
      }
    }

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
