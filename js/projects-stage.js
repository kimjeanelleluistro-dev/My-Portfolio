// Featured Projects: fanned card stage. Load this AFTER script.js
(function initProjectStage() {
    const stage = document.getElementById("projectStage");
    if (!stage) return;

    const cards = [...stage.querySelectorAll(".project-card")];
    const dotsBox = document.getElementById("stageDots");
    const n = cards.length;
    let active = 0;

    const dots = cards.map((card, i) => {
        const b = document.createElement("button");
        b.setAttribute("aria-label", "Show project " + (i + 1));
        b.addEventListener("click", () => go(i));
        dotsBox.appendChild(b);
        return b;
    });

    function layout() {
        cards.forEach((card, i) => {
            let d = i - active;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;

            card.dataset.pos = d === 0 ? "0" : d === -1 ? "-1" : d === 1 ? "1" : "hidden";
            card.classList.toggle("is-active", d === 0);
            card.querySelectorAll("a").forEach(a => (a.tabIndex = d === 0 ? 0 : -1));
        });
        dots.forEach((b, i) => b.classList.toggle("on", i === active));
    }

    function go(i) {
        active = (i + n) % n;
        layout();
    }

    // keep every card the same height and size the stage to fit them
    function fit() {
        cards.forEach(c => (c.style.minHeight = ""));
        const h = Math.max(...cards.map(c => c.offsetHeight));
        cards.forEach(c => (c.style.minHeight = h + "px"));
        stage.style.height = h + 40 + "px";
    }

    document.getElementById("stagePrev").addEventListener("click", () => go(active - 1));
    document.getElementById("stageNext").addEventListener("click", () => go(active + 1));

    // clicking a side card brings it to the front instead of opening the pop-up
    stage.addEventListener("click", e => {
        const card = e.target.closest(".project-card");
        if (!card || card.classList.contains("is-active")) return;
        e.preventDefault();
        e.stopPropagation();
        go(cards.indexOf(card));
    }, true);

    // swipe on touch screens
    let touchX = null;
    stage.addEventListener("touchstart", e => (touchX = e.touches[0].clientX), { passive: true });
    stage.addEventListener("touchend", e => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        touchX = null;
    });

    layout();
    fit();
    addEventListener("resize", fit);
    addEventListener("load", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
