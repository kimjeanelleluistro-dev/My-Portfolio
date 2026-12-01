const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

// ==================================
// 1. TYPING EFFECT
// ==================================
const typingText = $("#typingText");
const professions = ["Developer", "Computer Engineer", "Problem Solver", "Tech Enthusiast"];
let pIndex = 0, cIndex = 0, deleting = false;

function typeEffect() {
    const word = professions[pIndex];
    typingText.textContent = word.substring(0, cIndex);

    if (!deleting) {
        cIndex++;
        if (cIndex > word.length) {
            deleting = true;
            return setTimeout(typeEffect, 1300);
        }
    } else {
        cIndex--;
        if (cIndex < 0) {
            deleting = false;
            cIndex = 0;
            pIndex = (pIndex + 1) % professions.length;
        }
    }
    setTimeout(typeEffect, deleting ? 55 : 100);
}
typeEffect();

// ==================================
// 2. MOBILE NAVIGATION
// ==================================
const menuToggle = $("#menuToggle");
const navigation = $("#navigation");

menuToggle.addEventListener("click", () => {
    const open = navigation.classList.toggle("show");
    menuToggle.querySelector("i").className = open ? "fas fa-xmark" : "fas fa-bars";
});

$$(".nav-link").forEach(link =>
    link.addEventListener("click", () => {
        navigation.classList.remove("show");
        menuToggle.querySelector("i").className = "fas fa-bars";
    })
);

// ==================================
// 3. THEME (beige by default, dark optional)
// ==================================
const themeToggle = $("#themeToggle");
const themeIcon = themeToggle.querySelector("i");
const metaTheme = $('meta[name="theme-color"]');

function applyTheme(dark) {
    document.body.classList.toggle("dark-theme", dark);
    themeIcon.className = dark ? "fas fa-sun" : "fas fa-moon";
    if (metaTheme) metaTheme.content = dark ? "#200A0B" : "#F1E2C6";
}

applyTheme(localStorage.getItem("portfolio-theme-v2") === "dark");

themeToggle.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark-theme");
    applyTheme(dark);
    localStorage.setItem("portfolio-theme-v2", dark ? "dark" : "light");
});

// ==================================
// 4. STAR / DUST BACKGROUND (drifts away from cursor)
// ==================================
const canvas = $("#particles");
const ctx = canvas.getContext("2d");
let stars = [];
const mouse = { x: -999, y: -999 };

function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(Math.floor(innerWidth / 5), 160) }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.7 + 0.4,
        speed: Math.random() * 0.3 + 0.07,
        o: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
        dx: 0, dy: 0
    }));
}

function animateStars() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const dark = document.body.classList.contains("dark-theme");
    const color = dark ? "241, 226, 198" : "155, 15, 6";

    for (const s of stars) {
        s.y -= s.speed;
        if (s.y < 0) { s.y = innerHeight; s.x = Math.random() * innerWidth; }

        const ddx = s.x + s.dx - mouse.x, ddy = s.y + s.dy - mouse.y;
        const dist = Math.hypot(ddx, ddy);
        if (dist < 120) {
            const f = (120 - dist) / 120;
            s.dx += (ddx / dist) * f * 2;
            s.dy += (ddy / dist) * f * 2;
        }
        s.dx *= 0.93; s.dy *= 0.93;

        s.phase += 0.025;
        const o = s.o * (0.65 + 0.35 * Math.sin(s.phase)) * (dark ? 1 : 0.7);
        ctx.beginPath();
        ctx.arc(s.x + s.dx, s.y + s.dy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${o})`;
        ctx.fill();
    }
    requestAnimationFrame(animateStars);
}

resizeCanvas();
animateStars();
addEventListener("resize", resizeCanvas);

// ==================================
// 5. SCROLL: progress bar, navbar, back-to-top, timeline line
// ==================================
const progress = document.createElement("div");
progress.className = "scroll-progress";
document.body.prepend(progress);

const navbar = $(".navbar");
const backToTop = $("#backToTop");
const timeline = $(".timeline");

function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    navbar.classList.toggle("scrolled", scrollY > 40);
    backToTop.classList.toggle("show", scrollY > 500);

    if (timeline) {
        const r = timeline.getBoundingClientRect();
        const p = clamp((innerHeight * 0.7 - r.top) / r.height, 0, 1);
        timeline.style.setProperty("--line", p);
    }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

backToTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ==================================
// 6. SCROLL REVEAL (staggered inside grids)
// ==================================
const revealElements = $$(
    ".section-heading, .about-content, .about-photo, .stack-card, .timeline-item, " +
    ".project-card, .stat-card, .achievement-card, .contact-card"
);

revealElements.forEach(el => {
    el.classList.add("reveal");
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 8) * 70}ms`;
});

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
        // clear the delay afterwards so hover transitions stay snappy
        setTimeout(() => (entry.target.style.transitionDelay = ""), 1200);
    });
}, { threshold: 0.12 });

revealElements.forEach(el => revealObserver.observe(el));

// ==================================
// 7. ACTIVE NAV LINK
// ==================================
const navLinks = $$(".nav-link");
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(l =>
            l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
        );
    });
}, { rootMargin: "-35% 0px -55% 0px" });

$$("main section[id]").forEach(s => sectionObserver.observe(s));

// ==================================
// 8. COUNT-UP STATS
// ==================================
$$(".stat-card h3").forEach(el => {
    const match = el.textContent.trim().match(/^(\d+)(\+?)$/);
    if (!match) return;
    const target = +match[1], pad = match[1].length, plus = match[2];
    el.textContent = "0".repeat(pad) + plus;

    new IntersectionObserver(([e], obs) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        (function step(now) {
            const t = clamp((now - start) / 1200, 0, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(target * eased)).padStart(pad, "0") + plus;
            if (t < 1) requestAnimationFrame(step);
        })(start);
    }, { threshold: 0.6 }).observe(el);
});

// ==================================
// 9. CURSOR GLOW + CARD SPOTLIGHT + MAGNETIC BUTTONS
// ==================================
if (finePointer) {
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);

    addEventListener("pointermove", e => {
        mouse.x = e.clientX; mouse.y = e.clientY;
        glow.classList.add("on");
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    });
    document.addEventListener("pointerleave", () => glow.classList.remove("on"));

    $$(".stack-card, .project-card, .stat-card, .achievement-card, .timeline-content").forEach(card =>
        card.addEventListener("pointermove", e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", e.clientX - r.left + "px");
            card.style.setProperty("--my", e.clientY - r.top + "px");
        })
    );

    // buttons: fill grows from the side the cursor enters, and shrinks toward where it leaves
    $$(".btn").forEach(btn => {
        const setOrigin = e => {
            const r = btn.getBoundingClientRect();
            btn.style.setProperty("--bx", e.clientX - r.left + "px");
            btn.style.setProperty("--by", e.clientY - r.top + "px");
        };
        btn.addEventListener("pointerenter", setOrigin);
        btn.addEventListener("pointerleave", setOrigin);
    });
}

// ==================================
// 10. DRAGGABLE ID CARD (tilt + drag + spring-back)
// ==================================
(function initIdCard() {
    const card = $(".id-card");
    const wrapper = $(".id-card-wrapper");
    if (!card) return;

    const REST_ROT = 3;
    // s = current, v = velocity, t = target
    const s = { x: 0, y: 0, rx: 0, ry: 0, rz: REST_ROT };
    const v = { x: 0, y: 0, rx: 0, ry: 0, rz: 0 };
    const t = { x: 0, y: 0, rx: 0, ry: 0, rz: REST_ROT };

    let dragging = false, startX = 0, startY = 0, lastX = 0, lastY = 0;

    const hint = document.createElement("div");
    hint.className = "drag-hint";
    hint.innerHTML = '<i class="fas fa-hand-pointer"></i> Drag or tilt me';
    wrapper.appendChild(hint);
    const hideHint = () => hint.classList.add("hide");

    function tick() {
        for (const k in s) {
            const linear = k === "x" || k === "y";
            v[k] += (t[k] - s[k]) * (dragging && linear ? 0.22 : 0.1);
            v[k] *= dragging ? 0.55 : 0.78; // lower damping = more bounce on release
            s[k] += v[k];
        }
        if (dragging) { t.rx *= 0.9; t.ry *= 0.9; } // tilt from drag speed fades out

        card.style.transform =
            `translate3d(${s.x}px, ${s.y}px, 0) rotateX(${s.rx}deg) rotateY(${s.ry}deg) rotateZ(${s.rz}deg)`;
        requestAnimationFrame(tick);
    }
    tick();

    function setGlare(e) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--gx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--gy", ((e.clientY - r.top) / r.height) * 100 + "%");
    }

    function rest() {
        Object.assign(t, { x: 0, y: 0, rx: 0, ry: 0, rz: REST_ROT });
    }

    card.addEventListener("pointermove", e => {
        setGlare(e);
        if (dragging) {
            t.x = e.clientX - startX;
            t.y = e.clientY - startY;
            t.ry = clamp((e.clientX - lastX) * 1.2, -28, 28);
            t.rx = clamp(-(e.clientY - lastY) * 1.2, -28, 28);
            t.rz = clamp(t.x * 0.03, -12, 12);
            lastX = e.clientX; lastY = e.clientY;
            return;
        }
        if (e.pointerType === "touch") return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        t.ry = px * 24; t.rx = -py * 24;
        t.x = px * 14;  t.y = py * 14;
        t.rz = 0;
    });

    card.addEventListener("pointerleave", () => { if (!dragging) rest(); });

    card.addEventListener("pointerdown", e => {
        dragging = true;
        startX = lastX = e.clientX - s.x;
        startY = lastY = e.clientY - s.y;
        startX = e.clientX - s.x; startY = e.clientY - s.y;
        lastX = e.clientX; lastY = e.clientY;
        card.setPointerCapture(e.pointerId);
        card.classList.add("dragging");
        hideHint();
    });

    const release = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("dragging");
        rest();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);

    // gentle keyboard/hover-free fallback: reduced-motion users get a static card
    if (reduceMotion) {
        card.style.cursor = "default";
        card.style.pointerEvents = "none";
        hint.remove();
    }
})();

console.log("Portfolio successfully loaded!");

// ==================================
// 11. CONTACT FORM (sends to your Gmail via FormSubmit)
// ==================================
(function initContactForm() {
    const form = $("#contactForm");
    if (!form) return;

    const ENDPOINT = "https://formsubmit.co/ajax/luistrokimjeanelle@gmail.com";
    const btn = $("button[type=submit]", form);
    const status = $("#formStatus");
    const label = btn.innerHTML;

    const setStatus = (msg, type) => {
        status.textContent = msg;
        status.className = "form-status " + (type || "");
    };

    form.addEventListener("submit", async e => {
        e.preventDefault();
        if (form.elements._honey.value) return; // bots fill the hidden field

        const data = Object.fromEntries(new FormData(form));
        delete data._honey;

        btn.disabled = true;
        btn.innerHTML = 'Sending <i class="fas fa-spinner"></i>';
        setStatus("");

        try {
            const res = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                    ...data,
                    _subject: "Portfolio: " + data.subject,
                    _template: "table",
                    _captcha: "false"
                })
            });
            const result = await res.json();
            if (!res.ok || result.success === "false" || result.success === false) throw new Error(result.message);

            form.reset();
            setStatus("Message sent! I'll get back to you soon.", "success");
        } catch (err) {
            setStatus("Couldn't send your message. Please try again, or email luistrokimjeanelle@gmail.com directly.", "error");
        } finally {
            btn.disabled = false;
            btn.innerHTML = label;
        }
    });
})();

// ==================================
// 12. PROJECT DETAIL POP-UPS
// Edit the text below. Add photos to assets/images/projects/ and list file names in `shots`.
// Fill `github` / `demo` with URLs and the buttons appear automatically.
// ==================================
(function initProjectModal() {
    const projects = {
        "Find the Object Game": {
            problem: "A hidden-object game that runs entirely on a small microcontroller, with no phone or PC needed, so the whole experience lives on one handheld device.",
            role: "Hardware wiring, game design, and all of the C++ firmware, including the graphics drawn with display primitives.",
            features: [
                "Horizontally scrolling scene crowded with randomly scattered, non-overlapping objects",
                "Joystick to move and a potentiometer to zoom in on the scene",
                "3 lives, a countdown timer that resets after every correct find, and levels that add more targets",
                "4 object categories: fruits and vegetables, school supplies, animals, and assorted items",
                "Buzzer sound effects and NeoPixel light feedback",
                "Saved high score that stays after power-off"
            ],
            tech: ["ESP32-S3", "C++ / Arduino", "ILI9341 TFT", "NeoPixel"],
            video: "video-fog-1.mp4", shots: ["findobject-5.jpeg", "findobject-1.jpeg", "findobject-2.jpeg", "findobject-3.jpeg", "findobject-4.jpeg"], github: "", demo: ""
        },
        "Solar Charging Kiosk": {
            problem: "People need places to charge their devices, and recyclable waste often goes to waste. This kiosk connects the two by rewarding recycling with solar-powered charging.",
            role: "Add your part here: for example, electronics, firmware, software, or documentation.",
            features: [
                "Solar-powered charging station",
                "Rewards users for recyclable waste they deposit",
                "Intelligent battery management",
                "IoT connectivity for monitoring the kiosk"
            ],
            tech: ["IoT", "ESP32", "Raspberry Pi"],
            shots: ["kiosk-1.jpeg", "kiosk-2.jpg", "kiosk-3.jpg"], github: "", demo: ""
        },
        "Room Availability System": {
            problem: "Finding out whether a room is free usually means asking around. This web platform shows availability and handles reservations in one place.",
            role: "Add your part here: for example, front-end, database design, or testing.",
            features: [
                "View which rooms are available",
                "Manage room schedules",
                "Reserve a room online",
                "Data stored and synced with Firebase"
            ],
            tech: ["HTML", "CSS", "JavaScript", "Firebase"],
            shots: ["room-1.png", "room-2.png", "room-3.png"], github: "", demo: ""
        }
    };

    const cards = $$(".project-card");
    if (!cards.length) return;

    const modal = document.createElement("div");
    modal.className = "project-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "modalTitle");
    modal.innerHTML = `<div class="modal-panel">
        <button class="modal-close" aria-label="Close"><i class="fas fa-xmark"></i></button>
        <div class="modal-hero"></div>
        <div class="modal-body"></div>
    </div>`;
    document.body.appendChild(modal);

    const panel = $(".modal-panel", modal);
    const hero = $(".modal-hero", modal);
    const body = $(".modal-body", modal);
    let current = 0, opener = null;

    const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    function render(i) {
        current = (i + cards.length) % cards.length;
        const card = cards[current];
        const title = $("h3", card).textContent.trim();
        const d = projects[title] || { problem: "", role: "", features: [], tech: [], shots: [] };

        hero.className = "modal-hero " + [...$(".project-image", card).classList].find(c => c.startsWith("project-") && c !== "project-image");
        hero.innerHTML = $(".project-image", card).innerHTML;

        const shots = d.shots.length
            ? d.shots.map(f => `<figure><img src="assets/images/projects/${esc(f)}" alt="${esc(title)} photo" loading="lazy" onerror="this.parentElement.className='shot-empty';this.parentElement.innerHTML='<span><i class=\\'fas fa-image\\'></i>Photo coming soon</span>'"></figure>`).join("")
            : `<div class="shot-empty"><span><i class="fas fa-camera"></i>Project photos coming soon</span></div>`;

        let video = "";
        if (d.video) {
            const yt = d.video.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
            video = yt
                ? `<div class="modal-video embed"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0" title="${esc(title)} video" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
                : `<div class="modal-video"><video controls playsinline preload="metadata" src="${/^https?:/.test(d.video) ? esc(d.video) : "assets/videos/" + esc(d.video)}"></video></div>`;
        }

        const links = [
            d.github && `<a class="btn outline-btn" href="${esc(d.github)}" target="_blank" rel="noopener"><i class="fab fa-github"></i> View code</a>`,
            d.demo && `<a class="btn primary-btn" href="${esc(d.demo)}" target="_blank" rel="noopener"><i class="fas fa-play"></i> Live demo</a>`
        ].filter(Boolean).join("") || `<a class="btn primary-btn" href="#contact" data-close><i class="fas fa-paper-plane"></i> Ask me about it</a>`;

        body.innerHTML = `
            <span class="project-type">${esc($(".project-type", card).textContent)}</span>
            <h3 id="modalTitle">${esc(title)}</h3>
            <p>${esc($(".project-info p", card).textContent.replace(/\s+/g, " ").trim())}</p>
            ${video}
            <div class="modal-gallery">${shots}</div>
            <div class="modal-grid">
                <div><h4>THE PROBLEM</h4><p>${esc(d.problem)}</p><h4 style="margin-top:18px">MY ROLE</h4><p>${esc(d.role)}</p></div>
                <div><h4>KEY FEATURES</h4><ul>${d.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
            </div>
            <div class="project-tags">${d.tech.map(t => `<span>${esc(t)}</span>`).join("")}</div>
            <div class="modal-footer">
                <div class="modal-links">${links}</div>
                <div class="modal-nav">
                    <button data-dir="-1" aria-label="Previous project"><i class="fas fa-chevron-left"></i></button>
                    ${current + 1} / ${cards.length}
                    <button data-dir="1" aria-label="Next project"><i class="fas fa-chevron-right"></i></button>
                </div>
            </div>`;
        panel.scrollTop = 0;
    }

    function open(i, trigger) {
        opener = trigger;
        render(i);
        modal.classList.add("open");
        document.body.classList.add("modal-open");
        $(".modal-close", modal).focus({ preventScroll: true });
    }
    function close() {
        $$("video", modal).forEach(v => v.pause());
        $$("iframe", modal).forEach(f => (f.src = ""));
        modal.classList.remove("open");
        document.body.classList.remove("modal-open");
        if (opener) opener.focus({ preventScroll: true });
    }

    cards.forEach((card, i) => {
        const link = $(".project-link", card);
        link.addEventListener("click", e => { e.preventDefault(); open(i, link); });
        card.style.cursor = "pointer";
        card.addEventListener("click", e => { if (!e.target.closest("a")) open(i, link); });
    });

    modal.addEventListener("click", e => {
        if (e.target === modal || e.target.closest(".modal-close") || e.target.closest("[data-close]")) close();
        const nav = e.target.closest("[data-dir]");
        if (nav) render(current + Number(nav.dataset.dir));
    });

    addEventListener("keydown", e => {
        if (!modal.classList.contains("open")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowRight") render(current + 1);
        if (e.key === "ArrowLeft") render(current - 1);
    });
})();
