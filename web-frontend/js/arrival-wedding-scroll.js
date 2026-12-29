(function () {
  const FRAME_RATE = 24;
  const HALT = 7.89;

  // Kurva progres scroll (0..1) terhadap detik film (0..7.89)
  const TRAVEL = [
    [0, 0],
    [0.2, 1.15],
    [0.32, 2.45],
    [0.44, 2.85],
    [0.54, 4.1],
    [0.74, 5.48],
    [0.84, 6.87],
    [0.95, HALT],
  ];
  const FILM_END = TRAVEL[TRAVEL.length - 1][0];

  const TANGENTS = (function () {
    const n = TRAVEL.length;
    const d = [];
    for (let i = 0; i < n - 1; i += 1) {
      d.push((TRAVEL[i + 1][1] - TRAVEL[i][1]) / (TRAVEL[i + 1][0] - TRAVEL[i][0]));
    }
    const m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i += 1) {
      m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    }
    for (let i = 0; i < n - 1; i += 1) {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const q = a * a + b * b;
      if (q > 9) {
        const t = 3 / Math.sqrt(q);
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }
    return m;
  })();

  function filmTime(p) {
    if (p >= FILM_END) return HALT;
    let i = 0;
    while (i < TRAVEL.length - 2 && p > TRAVEL[i + 1][0]) i += 1;
    const x0 = TRAVEL[i][0];
    const y0 = TRAVEL[i][1];
    const x1 = TRAVEL[i + 1][0];
    const y1 = TRAVEL[i + 1][1];
    const h = x1 - x0;
    const t = Math.min(1, Math.max(0, (p - x0) / h));
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * h * TANGENTS[i] +
      (-2 * t3 + 3 * t2) * y1 +
      (t3 - t2) * h * TANGENTS[i + 1]
    );
  }

  const SHOWN = [-1, -0.5];
  const NEVER = [2, 2];

  const BEATS = {
    nav: { enter: SHOWN, exit: NEVER },
    title: { enter: SHOWN, exit: [0.168, 0.22] },
    noteText: { enter: [0.322, 0.355], exit: [0.41, 0.458] },
    row1: { enter: [0.545, 0.57], exit: [0.71, 0.748] },
    row2: { enter: [0.57, 0.595], exit: [0.71, 0.748] },
    row3: { enter: [0.595, 0.62], exit: [0.71, 0.748] },
    kicker2: { enter: [0.845, 0.87], exit: NEVER },
    title2: { enter: [0.852, 0.885], exit: NEVER },
    cta: { enter: [0.875, 0.905], exit: NEVER },
  };

  const DUSK = [
    { enter: [0.29, 0.33], exit: [0.44, 0.49], coverage: 0.2 },
    { enter: [0.8, 0.87], exit: NEVER, coverage: 0.34 },
  ];

  const ZOOM = 0.055;
  const HUB = 4;
  const GRAIN = { bright: 0.034, dark: 0.056, tile: 256 };

  function clamp(v, a, b) {
    const min = a === undefined ? 0 : a;
    const max = b === undefined ? 1 : b;
    return v < min ? min : v > max ? max : v;
  }

  function arrive(t) {
    return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
  }

  function walk(t) {
    return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  }

  function driveOn(t) {
    return t <= 0 ? 0 : t >= 1 ? 1 : t * (1.6 - 0.6 * t);
  }

  function grainTile() {
    const c = document.createElement("canvas");
    c.width = GRAIN.tile;
    c.height = GRAIN.tile;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const image = ctx.createImageData(GRAIN.tile, GRAIN.tile);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const bright = Math.random() < 0.5;
      const value = bright ? 255 : 0;
      d[i] = value;
      d[i + 1] = value;
      d[i + 2] = value;
      d[i + 3] = Math.round(Math.random() * (bright ? GRAIN.bright : GRAIN.dark) * 255);
    }
    ctx.putImageData(image, 0, 0);
    return c.toDataURL("image/png");
  }

  function initArrivalWeddingScroll() {
    const root = document.querySelector(".arrival-palace-scroll");
    if (!root) return;

    const segment = root.querySelector(".aps-segment");
    const frameBox = root.querySelector(".aps-frame");
    const film = root.querySelector(".aps-film");
    const blende = root.querySelector(".aps-dusk");
    const grain = root.querySelector(".aps-grain");
    const cta = root.querySelector(".aps-cta");
    const arrow = root.querySelector(".aps-arrow");
    const siteHeader = document.querySelector(".site-header");

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm && film) {
      film.preload = "none";
    }

    // Generate film grain canvas tile once
    if (grain) {
      const tile = grainTile();
      if (tile) {
        const side = GRAIN.tile / (window.devicePixelRatio || 1);
        grain.style.backgroundImage = "url(" + tile + ")";
        grain.style.backgroundSize = side + "px " + side + "px";
      }
    }

    // Reveal animations & image parallax for lower sections (aps-house & aps-rooms)
    const revealEls = Array.from(document.querySelectorAll("[data-aps-reveal]"));
    if (calm) {
      revealEls.forEach(function (el) {
        el.classList.add("is-revealed");
      });
    } else if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -10% 0px" }
      );
      revealEls.forEach(function (el) {
        revealObserver.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add("is-revealed");
      });
    }

    // Parallax pada gambar 3 paket layanan
    const parallaxFrames = Array.from(root.querySelectorAll(".aps-room-image"));
    function updateRoomParallax() {
      if (calm || !parallaxFrames.length) return;
      const vh = window.innerHeight || 1;
      parallaxFrames.forEach(function (frame) {
        const img = frame.querySelector("img");
        if (!img) return;
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
        const offset = (-7 + progress * 14).toFixed(2);
        img.style.transform = "translate3d(0, " + offset + "%, 0)";
      });
    }

    if (calm) return;

    // Bangunkan decoder video di mobile/iOS agar seek frame per frame responsif
    let kicked = false;
    function wakeVideo() {
      if (kicked || !film) return;
      film.muted = true;
      film.defaultMuted = true;
      film.setAttribute("muted", "");
      const run = film.play();
      if (!run || typeof run.then !== "function") return;
      run
        .then(function () {
          kicked = true;
          film.pause();
        })
        .catch(function () {});
    }
    wakeVideo();
    window.addEventListener("touchend", wakeVideo, { passive: true });
    window.addEventListener("pointerup", wakeVideo, { passive: true });

    const parts = {};
    Object.keys(BEATS).forEach(function (name) {
      parts[name] = root.querySelector('[data-aps="' + name + '"]');
    });

    const pointer = { x: 0, y: 0, shown: false };
    window.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType !== "mouse") return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.shown = true;
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", function () {
      pointer.shown = false;
    });

    const lastStyles = new WeakMap();
    function write(el, prop, value) {
      let alt = lastStyles.get(el);
      if (!alt) {
        alt = {};
        lastStyles.set(el, alt);
      }
      if (alt[prop] === value) return;
      alt[prop] = value;
      el.style.setProperty(prop, value);
    }

    function setBeat(name, p, travel) {
      const target = parts[name];
      if (!target) return;
      const t = BEATS[name];
      const enter = arrive(clamp((p - t.enter[0]) / (t.enter[1] - t.enter[0])));
      const exit = walk(clamp((p - t.exit[0]) / (t.exit[1] - t.exit[0])));
      const visibility = enter * (1 - exit);
      const blur = (1 - enter) * 3 + exit * 1.5;
      write(target, "opacity", visibility.toFixed(3));
      write(target, "transform", "translate3d(0, " + ((1 - enter) * travel - exit * 8).toFixed(2) + "px, 0)");
      write(target, "filter", blur < 0.01 ? "none" : "blur(" + blur.toFixed(2) + "px)");
      write(target, "visibility", visibility < 0.002 ? "hidden" : "visible");
    }

    let frameId = 0;
    let running = false;
    let firstFrame = true;
    let actual = 0;
    let angle = 0;
    let zoomActual = 0;
    let lastTime = 0;
    let lastZoomTransform = "";

    function beat(current) {
      if (!running) return;
      frameId = requestAnimationFrame(beat);

      const dt = lastTime ? Math.min(64, current - lastTime) : 16.7;
      lastTime = current;
      const follow = 1 - Math.pow(1 - 0.12, dt / 16.7);

      if (!segment || !frameBox) return;
      const high = frameBox.clientHeight;
      const r = segment.getBoundingClientRect();
      if (r.bottom < -high * 0.3 || r.top > window.innerHeight * 1.3) {
        updateRoomParallax();
        return;
      }

      const ctaRect = cta ? cta.getBoundingClientRect() : null;
      const range = Math.max(1, r.height - high);
      const goal = clamp(-r.top / range);

      if (firstFrame) {
        actual = goal;
        firstFrame = false;
      }
      actual += (goal - actual) * follow;
      if (Math.abs(goal - actual) < 0.0004) actual = goal;
      const p = actual;

      const time = filmTime(p);
      const imageTime = Math.min((Math.floor(time * FRAME_RATE) + 0.5) / FRAME_RATE, HALT);

      if (film) {
        if (film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - imageTime) > 0.03) {
          film.currentTime = imageTime;
        }
        const zoomTarget = clamp((-r.top - FILM_END * range) / ((1 - FILM_END) * range + high));
        zoomActual += (zoomTarget - zoomActual) * follow;
        if (Math.abs(zoomTarget - zoomActual) < 0.0004) zoomActual = zoomTarget;
        const z = driveOn(zoomActual);
        const nextTransform = "translate3d(0, " + (-HUB * z).toFixed(2) + "px, 0) scale(" + (1 + ZOOM * z).toFixed(4) + ")";
        if (nextTransform !== lastZoomTransform) {
          film.style.transform = nextTransform;
          lastZoomTransform = nextTransform;
        }
      }

      setBeat("nav", p, 10);
      setBeat("title", p, 22);
      setBeat("noteText", p, 16);
      setBeat("row1", p, 20);
      setBeat("row2", p, 20);
      setBeat("row3", p, 20);
      setBeat("kicker2", p, 14);
      setBeat("title2", p, 20);
      setBeat("cta", p, 18);

      if (blende) {
        let coverage = 0;
        for (let i = 0; i < DUSK.length; i += 1) {
          const d = DUSK[i];
          const enter = walk(clamp((p - d.enter[0]) / (d.enter[1] - d.enter[0])));
          const exit = walk(clamp((p - d.exit[0]) / (d.exit[1] - d.exit[0])));
          coverage = Math.max(coverage, enter * (1 - exit) * d.coverage);
        }
        write(blende, "opacity", coverage.toFixed(3));
      }

      if (arrow && ctaRect && ctaRect.width > 0) {
        let targetAngle = 0;
        if (pointer.shown) {
          const dx = pointer.x - (ctaRect.left + ctaRect.width / 2);
          const dy = pointer.y - (ctaRect.top + ctaRect.height / 2);
          const near = 1 - clamp((Math.hypot(dx, dy) - ctaRect.width / 2) / 340);
          targetAngle = near > 0 ? (Math.atan2(dy, dx) * 180) / Math.PI : 0;
          targetAngle *= near;
        }
        let travel = targetAngle - angle;
        while (travel > 180) travel -= 360;
        while (travel < -180) travel += 360;
        angle += travel * 0.1;
        write(arrow, "transform", "rotate(" + angle.toFixed(2) + "deg)");
      }
    }

    function start() {
      if (running) return;
      running = true;
      frameId = requestAnimationFrame(beat);
    }

    function pause() {
      running = false;
      cancelAnimationFrame(frameId);
    }

    if ("IntersectionObserver" in window && segment) {
      const awake = new IntersectionObserver(
        function (entries) {
          const isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) start();
          else pause();
        },
        { rootMargin: "35% 0px" }
      );
      awake.observe(segment);
    } else {
      start();
    }

    window.addEventListener(
      "scroll",
      function () {
        updateRoomParallax();
        if (siteHeader && segment) {
          const rect = segment.getBoundingClientRect();
          siteHeader.classList.toggle("is-pinned", rect.bottom <= 80);
        }
      },
      { passive: true }
    );
    updateRoomParallax();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initArrivalWeddingScroll);
  } else {
    initArrivalWeddingScroll();
  }
})();
