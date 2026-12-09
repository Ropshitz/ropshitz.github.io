// Transição "cortina" (portas) como no blog do NUR: duas cortinas coloridas deslizam das
// bordas e se fecham no meio cobrindo a tela; a página muda por baixo (nova página ou troca
// de tema) e as cortinas se abrem revelando o resultado. Respeita "reduzir movimento".
(function () {
    var root = document.documentElement;
    var MS = 600, HOLD = 150, MAX_AGE = 6000;
    var EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
    var COLORS = ['var(--t-a)', 'var(--t-b)', 'var(--t-c)'];
    var last = -1;

    function reduced() {
        return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    function pickColor() {
        var i;
        do { i = Math.floor(Math.random() * COLORS.length); } while (i === last);
        last = i;
        return COLORS[i];
    }

    // as duas cortinas (ficam sempre no DOM, fora da tela)
    var wrap = document.createElement('div');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;pointer-events:none;overflow:hidden';
    var left = document.createElement('div'), right = document.createElement('div');
    [left, right].forEach(function (d) {
        d.style.cssText = 'width:50%;height:100%;will-change:transform';
        wrap.appendChild(d);
    });
    left.style.transform = 'translateX(-100%)';
    right.style.transform = 'translateX(100%)';
    root.appendChild(wrap);

    function paint(color) { left.style.background = right.style.background = color; }
    function anim(el, from, to) {
        return el.animate([{ transform: 'translateX(' + from + ')' }, { transform: 'translateX(' + to + ')' }],
            { duration: MS, easing: EASE, fill: 'forwards' });
    }
    // fecha: as cortinas entram pelas bordas até se encontrarem no meio
    function close(color) {
        paint(color);
        var a = anim(left, '-100%', '0%'), b = anim(right, '100%', '0%');
        return Promise.all([a.finished, b.finished]);
    }
    // abre: as cortinas voltam para as bordas
    function open() {
        return new Promise(function (resolve) {
            setTimeout(function () {
                var a = anim(left, '0%', '-100%'), b = anim(right, '0%', '100%');
                Promise.all([a.finished, b.finished]).then(resolve);
            }, HOLD);
        });
    }
    function setShut(color) {
        paint(color);
        left.style.transform = right.style.transform = 'translateX(0)';
    }

    // chegada: se viemos de um clique nosso, a página nasce com as cortinas fechadas e abre
    var arrived = false;
    try {
        var raw = sessionStorage.getItem('doors');
        sessionStorage.removeItem('doors');
        if (raw && !reduced()) {
            var p = JSON.parse(raw);
            if (Date.now() - p.t < MAX_AGE) { setShut(p.c); arrived = true; }
        }
    } catch (e) {}

    function reveal() {
        if (!arrived) return;
        arrived = false;
        requestAnimationFrame(function () { open(); });
    }
    window.addEventListener('load', reveal);
    setTimeout(reveal, 2500); // segurança: nunca deixa a tela coberta

    // voltar/avançar do navegador pode restaurar a página já coberta
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) {
            left.getAnimations().concat(right.getAnimations()).forEach(function (a) { a.cancel(); });
            left.style.transform = 'translateX(-100%)';
            right.style.transform = 'translateX(100%)';
        }
    });

    // saída: ao clicar em um link interno, fecha as cortinas e então navega
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
        if (a.origin !== location.origin) return;
        if (a.pathname === location.pathname && a.search === location.search) return; // âncora na mesma página
        if (reduced() || !left.animate) return;
        e.preventDefault();
        var color = pickColor();
        try { sessionStorage.setItem('doors', JSON.stringify({ c: color, t: Date.now() })); } catch (err) {}
        close(color).then(function () { location.href = a.href; });
    });

    // troca de tema: as cortinas fecham, o tema muda por baixo, as cortinas abrem
    var redo = false;
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-theme-set]');
        if (!b || redo || reduced() || !left.animate) return;
        if (root.dataset.theme === b.getAttribute('data-theme-set')) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        close(pickColor()).then(function () {
            redo = true; b.click(); redo = false;
            return open();
        });
    }, true);
})();
