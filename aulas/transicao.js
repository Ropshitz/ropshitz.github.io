// Transição de páginas "portas" (como no blog do NUR): duas portas coloridas fecham
// cobrindo a tela, a página muda por baixo, e elas abrem revelando a nova página.
// Também vale para a troca de tema claro/escuro. As portas são pseudo-elementos do <html>
// (ver aulas.css), então não precisam de HTML extra. Respeita "reduzir movimento".
(function () {
    var root = document.documentElement;
    var CLOSE_MS = 600, HOLD_MS = 150, MAX_AGE_MS = 6000;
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
    function shut(color) {
        root.style.setProperty('--door-color', color);
        root.classList.add('doors-shut');
    }
    function open() {
        setTimeout(function () { root.classList.remove('doors-shut'); }, HOLD_MS);
    }

    // chegada: se viemos de um clique nosso, a página já nasce com as portas fechadas e abre
    var arrived = false;
    try {
        var raw = sessionStorage.getItem('doors');
        sessionStorage.removeItem('doors');
        if (raw && !reduced()) {
            var p = JSON.parse(raw);
            if (Date.now() - p.t < MAX_AGE_MS) {
                root.style.setProperty('--door-color', p.c);
                root.classList.add('doors-shut', 'doors-instant');
                arrived = true;
            }
        }
    } catch (e) {}

    function reveal() {
        if (!arrived) return;
        arrived = false;
        requestAnimationFrame(function () {
            root.classList.remove('doors-instant');
            void root.offsetWidth;          // fixa o estado "fechado" antes de animar
            open();
        });
    }
    window.addEventListener('load', reveal);
    setTimeout(reveal, 2500);               // segurança: nunca deixa a tela coberta

    // voltar/avançar do navegador restaura a página do cache já com as portas fechadas
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) { root.classList.remove('doors-instant'); root.classList.remove('doors-shut'); }
    });

    // saída: ao clicar em um link interno, fecha as portas e então navega
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
        if (a.origin !== location.origin) return;
        if (a.pathname === location.pathname && a.search === location.search) return; // âncora na mesma página
        if (reduced()) return;
        e.preventDefault();
        var color = pickColor();
        shut(color);
        try { sessionStorage.setItem('doors', JSON.stringify({ c: color, t: Date.now() })); } catch (err) {}
        setTimeout(function () { location.href = a.href; }, CLOSE_MS);
    });

    // troca de tema: as portas cobrem a tela, o tema muda por baixo, as portas abrem
    var redo = false;
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-theme-set]');
        if (!b || redo || reduced()) return;
        if (root.dataset.theme === b.getAttribute('data-theme-set')) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        shut(pickColor());
        setTimeout(function () {
            redo = true;
            b.click();
            redo = false;
            open();
        }, CLOSE_MS);
    }, true);
})();
