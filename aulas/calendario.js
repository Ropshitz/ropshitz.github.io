// Calendário das aulas: toda segunda-feira, alternando Aula e Atividade.
// Para mudar o período ou o primeiro tipo, edite as constantes abaixo.
(function () {
    var START = new Date(2026, 1, 2);   // primeira segunda-feira: 2 de fevereiro de 2026
    var END = new Date(2026, 11, 31);   // último dia exibido
    var FIRST = 'aula';                 // 'aula' ou 'atividade'
    var MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho',
                  'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    var WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    var DIAS = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
    // feriados nacionais de 2026 (e Carnaval) -- chave "mês-dia", mês de 1 a 12
    var HOLIDAYS = {
        '1-1': 'Confraternização Universal', '2-16': 'Carnaval', '2-17': 'Carnaval',
        '4-3': 'Sexta-feira Santa', '4-21': 'Tiradentes', '5-1': 'Dia do Trabalho',
        '6-4': 'Corpus Christi', '9-7': 'Independência do Brasil',
        '10-12': 'Nossa Senhora Aparecida', '11-2': 'Finados',
        '11-15': 'Proclamação da República', '11-20': 'Consciência Negra',
        '12-25': 'Natal'
    };
    function holiday(m, d) { return HOLIDAYS[(m + 1) + '-' + d]; }
    var LABEL = { aula: 'Aula', atividade: 'Atividade', feriado: 'Feriado' };

    // map "y-m-d" -> type
    var kinds = {};
    var n = 0;
    for (var d = new Date(START); d <= END; d.setDate(d.getDate() + 7)) {
        var alt = FIRST === 'aula' ? 'atividade' : 'aula';
        var key = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
        if (holiday(d.getMonth(), d.getDate())) { kinds[key] = 'feriado'; continue; } // sem aula; a alternância segue
        kinds[key] = n % 2 === 0 ? FIRST : alt;
        n++;
    }

    function pad(x) { return (x < 10 ? '0' : '') + x; }
    function id(y, m, d) { return 'dia-' + y + '-' + pad(m + 1) + '-' + pad(d); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

    // lista de cada dia, com o vídeo (aula) ou a atividade
    function buildLessons(root) {
        var data = window.CONTEUDO || {};
        var html = '';
        for (var d = new Date(START); d <= END; d.setDate(d.getDate() + 7)) {
            var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
            var k = kinds[y + '-' + m + '-' + day];
            var info = data[y + '-' + pad(m + 1) + '-' + pad(day)] || {};
            if (k === 'feriado') {
                html += '<div class="lesson feriado" id="' + id(y, m, day) + '">' +
                    '<span class="lesson-date">' + day + ' de ' + MONTHS[m].toLowerCase() + '</span>' +
                    '<span class="lesson-kind">Feriado</span>' +
                    '<span class="lesson-title">' + esc(holiday(m, day)) + '</span>' +
                    '<span class="lesson-link"><em>sem aula</em></span></div>';
                continue;
            }
            var link = k === 'aula' ? info.video : info.atividade;
            var what = k === 'aula' ? 'Vídeo' : 'Atividade';
            html += '<div class="lesson ' + k + '" id="' + id(y, m, day) + '">' +
                '<span class="lesson-date">' + day + ' de ' + MONTHS[m].toLowerCase() + '</span>' +
                '<span class="lesson-kind">' + LABEL[k] + '</span>' +
                (info.titulo ? '<span class="lesson-title">' + esc(info.titulo) + '</span>' : '') +
                '<span class="lesson-link">' +
                (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + what + ' →</a>'
                      : '<em>' + what + ' em breve</em>') +
                '</span></div>';
        }
        root.innerHTML = html;
    }

    function build(root) {
        var html = '<div class="cal-legend">' +
            '<span class="cal-key aula"></span> Aula ' +
            '<span class="cal-key atividade"></span> Atividade ' +
            '<span class="cal-key feriado"></span> Feriado</div><div class="cal-grid">';
        var y = START.getFullYear(), m = START.getMonth();
        while (new Date(y, m, 1) <= END) {
            var first = new Date(y, m, 1).getDay();
            var days = new Date(y, m + 1, 0).getDate();
            html += '<table class="cal-month"><thead><tr><th class="cal-name" colspan="7">' + MONTHS[m] + '<small>' + y + '</small></th></tr><tr>';
            WEEKDAYS.forEach(function (w) { html += '<th>' + w + '</th>'; });
            html += '</tr></thead><tbody><tr>';
            var col = 0, i;
            for (i = 0; i < first; i++, col++) html += '<td></td>';
            for (var day = 1; day <= days; day++, col++) {
                if (col === 7) { html += '</tr><tr>'; col = 0; }
                var k = kinds[y + '-' + m + '-' + day];
                var hol = holiday(m, day);
                if (hol && !k) { html += '<td class="feriado" title="' + esc(hol) + '"><span>' + day + '</span></td>'; continue; }
                html += k
                    ? '<td class="' + k + '"><a href="#' + id(y, m, day) + '" title="' + (hol ? esc(hol) : LABEL[k]) + '"><span>' + day + '</span></a></td>'
                    : '<td>' + day + '</td>';
            }
            for (; col < 7; col++) html += '<td></td>';
            html += '</tr></tbody></table>';
            if (++m > 11) { m = 0; y++; }
        }
        root.innerHTML = html + '</div>';
    }

    document.addEventListener('DOMContentLoaded', function () {
        var roots = document.querySelectorAll('.calendar');
        for (var i = 0; i < roots.length; i++) build(roots[i]);
        var ls = document.querySelectorAll('.lessons');
        for (var j = 0; j < ls.length; j++) buildLessons(ls[j]);
    });
})();
