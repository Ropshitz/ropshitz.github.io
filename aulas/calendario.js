// Agenda das aulas: um calendário que passa mês a mês, com uma entrada (cartão) para cada aula.
// Toda segunda-feira é Aula ou Atividade, alternando. Feriados nacionais ficam marcados;
// segunda-feira em feriado = sem aula (a alternância continua na segunda seguinte).
//
// Para mudar o período ou o primeiro tipo, edite as constantes abaixo.
// Para colocar o vídeo/atividade de cada dia, veja window.CONTEUDO em cada página de turma.
(function () {
    var START = new Date(2027, 1, 1);   // primeira segunda-feira: 1º de fevereiro de 2027
    var END = new Date(2027, 11, 31);   // último dia exibido
    var FIRST = 'aula';                 // 'aula' ou 'atividade'

    var MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho',
                  'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    var DOW = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    var LABEL = { aula: 'Aula', atividade: 'Atividade', feriado: 'Feriado' };

    // feriados nacionais de 2027 (e Carnaval) -- chave "mês-dia", mês de 1 a 12
    var HOLIDAYS = {
        '1-1': 'Confraternização Universal', '2-8': 'Carnaval', '2-9': 'Carnaval',
        '3-26': 'Sexta-feira Santa', '4-21': 'Tiradentes', '5-1': 'Dia do Trabalho',
        '5-27': 'Corpus Christi', '9-7': 'Independência do Brasil',
        '10-12': 'Nossa Senhora Aparecida', '11-2': 'Finados',
        '11-15': 'Proclamação da República', '11-20': 'Consciência Negra',
        '12-25': 'Natal'
    };

    function pad(x) { return (x < 10 ? '0' : '') + x; }
    function key(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
    function holiday(m, d) { return HOLIDAYS[(m + 1) + '-' + d]; }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // link do YouTube vira player dentro do cartão
    function player(url) {
        var yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url || '');
        if (yt) {
            return '<div class="card-video"><iframe src="https://www.youtube-nocookie.com/embed/' + yt[1] +
                '" title="Vídeo da aula" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
        }
        if (/\.(mp4|webm)$/i.test(url || '')) {
            return '<div class="card-video"><video src="' + esc(url) + '" controls preload="metadata"></video></div>';
        }
        if (!url) return '<div class="card-video is-empty"><span>Vídeo em breve</span></div>';
        return '';
    }

    function recs(list) {
        if (!list || !list.length) return '';
        return '<div class="card-recs"><h5>Recomendações</h5><ul>' + list.map(function (r) {
            var name = esc(r.titulo);
            if (r.link) name = '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + name + ' →</a>';
            return '<li>' + (r.imagem ? '<img src="' + esc(r.imagem) + '" alt="Capa: ' + esc(r.titulo) + '" loading="lazy">' : '') +
                '<div><span class="rec-tipo">' + esc(r.tipo) + '</span><strong>' + name + '</strong>' +
                (r.texto ? '<span>' + esc(r.texto) + '</span>' : '') + '</div></li>';
        }).join('') + '</ul></div>';
    }

    function maps(list, page) {
        if (!list || !list.length) return '';
        return '<div class="card-recs card-maps"><h5>Mapas</h5>' + list.map(function (m) {
            return '<figure><a href="' + esc(page || m.imagem) + '" title="' + (page ? 'Abrir na página da aula' : 'Abrir o mapa') + '">' +
                '<img src="' + esc(m.imagem) + '" alt="Mapa: ' + esc(m.legenda) + '" loading="lazy"></a>' +
                '<figcaption>' + esc(m.legenda) + '</figcaption></figure>';
        }).join('') + '</div>';
    }

    function refs(list) {
        if (!list || !list.length) return '';
        return '<div class="card-recs card-refs"><h5>Referências</h5><ul>' + list.map(function (r) {
            return '<li>' + esc(r) + '</li>';
        }).join('') + '</ul></div>';
    }

    // a página de cada aula usa os mesmos blocos
    window.AulaBlocos = { player: player, recs: recs, refs: refs };

    // todas as segundas-feiras do período
    var lessons = [], byKey = {}, counts = { aula: 0, atividade: 0 };
    var n = 0;
    for (var d = new Date(START); d <= END; d.setDate(d.getDate() + 7)) {
        var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
        var item = { key: key(y, m, day), y: y, m: m, d: day };
        if (holiday(m, day)) {
            item.kind = 'feriado';
            item.name = holiday(m, day);
        } else {
            item.kind = n % 2 === 0 ? FIRST : (FIRST === 'aula' ? 'atividade' : 'aula');
            item.num = ++counts[item.kind];
            n++;
        }
        lessons.push(item);
        byKey[item.key] = item;
    }

    var first = { y: START.getFullYear(), m: START.getMonth() };
    var last = { y: END.getFullYear(), m: END.getMonth() };
    function ord(c) { return c.y * 12 + c.m; }
    function inMonth(c) {
        return lessons.filter(function (l) { return l.y === c.y && l.m === c.m; });
    }
    function firstClass(c) {
        var list = inMonth(c).filter(function (l) { return l.kind !== 'feriado'; });
        return list.length ? list[0].key : null;
    }

    function build(root) {
        var data = window.CONTEUDO || {};
        var now = new Date();
        var todayKey = key(now.getFullYear(), now.getMonth(), now.getDate());

        // começa no mês de hoje (limitado ao período), na próxima aula
        var cur = { y: now.getFullYear(), m: now.getMonth() };
        if (ord(cur) < ord(first)) cur = { y: first.y, m: first.m };
        if (ord(cur) > ord(last)) cur = { y: last.y, m: last.m };
        var selected = firstClass(cur);
        for (var i = 0; i < lessons.length; i++) {
            var l = lessons[i];
            if (l.kind !== 'feriado' && l.key >= todayKey && l.y === cur.y && l.m === cur.m) { selected = l.key; break; }
        }

        function cell(y, m, day) {
            var k = key(y, m, day), l = byKey[k], hol = holiday(m, day);
            var cls = 'cal-cell' + (l ? ' ' + l.kind + ' has-entry' : '') + (hol ? ' feriado-dia' : '') +
                      (k === todayKey ? ' today' : '') + (k === selected ? ' is-selected' : '');
            var tip = hol ? hol : (l ? LABEL[l.kind] + ' ' + l.num : '');
            var inner = '<span class="n">' + day + '</span>' +
                        (l && l.kind !== 'feriado' ? '<span class="t">' + (l.kind === 'atividade' ? 'Ativ.' : 'Aula') + '</span>' : '') +
                        (l && l.kind === 'feriado' ? '<span class="t">sem aula</span>' : '');
            if (l) {
                return '<button type="button" class="' + cls + '" data-key="' + k + '" title="' + esc(tip) + '">' + inner + '</button>';
            }
            return '<div class="' + cls + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + inner + '</div>';
        }

        function card(l) {
            var info = data[l.key] || {};
            var date = l.d + ' de ' + MONTHS[l.m].toLowerCase();
            var sc = l.key === selected ? ' is-selected' : '';
            if (l.kind === 'feriado') {
                return '<article class="card feriado' + sc + '" id="dia-' + l.key + '">' +
                    '<div class="card-tags"><span class="tag-dark">Feriado</span><span class="tag-light">' + date + '</span></div>' +
                    '<div class="card-body"><h4>' + esc(l.name) + '</h4><div class="card-byline">Segunda-feira · sem aula</div></div>' +
                    '<div class="card-foot"><span class="soon">Sem aula</span></div></article>';
            }
            var link = l.kind === 'aula' ? info.video : info.atividade;
            var title = info.titulo || (l.kind === 'aula' ? 'Vídeo da aula' : 'Atividade da semana');
            var video = l.kind === 'aula' ? player(info.video) : '';
            // se o vídeo já aparece no cartão, não precisa de botão
            var foot = video ? '' :
                '<div class="card-foot">' +
                (link ? '<a class="read-more" href="' + esc(link) + '" target="_blank" rel="noopener">' +
                        (l.kind === 'aula' ? 'Assistir ao vídeo →' : 'Fazer a atividade →') + '</a>'
                      : '<span class="soon">Em breve</span>') +
                '</div>';
            return '<article class="card ' + l.kind + sc + '" id="dia-' + l.key + '">' +
                '<div class="card-tags"><span class="tag-dark">' + LABEL[l.kind] + ' ' + l.num + '</span>' +
                '<span class="tag-light">' + date + '</span></div>' +
                video +
                '<div class="card-body"><h4>' + esc(title) + '</h4>' +
                (info.texto ? '<p>' + esc(info.texto) + '</p>' : '') +
                maps(info.mapas, info.pagina) +
                recs(info.recomendacoes) +
                refs(info.referencias) +
                (info.pagina ? '<p class="card-page"><a class="read-more" href="' + esc(info.pagina) + '">Abrir a página da aula →</a></p>' : '') +
                '<div class="card-byline">Segunda-feira</div></div>' +
                foot + '</article>';
        }

        function render(scroll) {
            var y = cur.y, m = cur.m;
            var firstDow = new Date(y, m, 1).getDay();
            var days = new Date(y, m + 1, 0).getDate();
            var h = '<div class="cal-col"><div class="section-label">Calendário</div><div class="cal">' +
                '<div class="cal-head">' +
                '<button type="button" class="cal-nav" data-nav="-1" aria-label="Mês anterior"' + (ord(cur) <= ord(first) ? ' disabled' : '') + '>←</button>' +
                '<div class="cal-title" aria-live="polite">' + MONTHS[m] + '<small>' + y + '</small></div>' +
                '<button type="button" class="cal-nav" data-nav="1" aria-label="Próximo mês"' + (ord(cur) >= ord(last) ? ' disabled' : '') + '>→</button>' +
                '</div><div class="cal-dow">';
            DOW.forEach(function (w) { h += '<span>' + w + '</span>'; });
            h += '</div><div class="cal-grid">';
            var i;
            for (i = 0; i < firstDow; i++) h += '<div class="cal-cell empty"></div>';
            for (var dd = 1; dd <= days; dd++) h += cell(y, m, dd);
            var total = firstDow + days;
            for (; total % 7; total++) h += '<div class="cal-cell empty"></div>';
            h += '</div></div></div>';

            h += '<div class="list-col"><div class="section-label">Aulas e atividades · ' + MONTHS[m] + '</div><div class="cards">';
            inMonth(cur).forEach(function (l) { h += card(l); });
            h += '</div></div>';
            root.innerHTML = h;

            if (scroll) {
                var el = root.querySelector('#dia-' + selected);
                if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }

        function go(delta) {
            var o = ord(cur) + delta;
            if (o < ord(first) || o > ord(last)) return;
            cur = { y: Math.floor(o / 12), m: o % 12 };
            selected = firstClass(cur) || selected;
            render(false);
        }

        root.addEventListener('click', function (e) {
            var nav = e.target.closest('[data-nav]');
            if (nav) { go(parseInt(nav.getAttribute('data-nav'), 10)); return; }
            var c = e.target.closest('[data-key]');
            if (c) { selected = c.getAttribute('data-key'); render(true); }
        });

        // deslizar para os lados troca de mês (celular)
        var x0 = null, y0 = null;
        root.addEventListener('touchstart', function (e) {
            if (!e.target.closest('.cal')) { x0 = null; return; }
            x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
        }, { passive: true });
        root.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
            x0 = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
        }, { passive: true });

        render(false);
    }

    document.addEventListener('DOMContentLoaded', function () {
        var roots = document.querySelectorAll('.agenda');
        for (var i = 0; i < roots.length; i++) build(roots[i]);
    });
})();
