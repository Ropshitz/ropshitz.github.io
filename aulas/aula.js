// Página de uma aula: vídeo, recomendações, referências e mapas com camadas.
document.addEventListener('DOMContentLoaded', function () {
    var info = window.CONTEUDO['2027-02-01'];
    var B = window.AulaBlocos;
    document.getElementById('aula-video').innerHTML = B.player(info.video);
    document.getElementById('aula-extras').innerHTML = B.recs(info.recomendacoes) + B.refs(info.referencias);

    document.querySelectorAll('.mapa').forEach(function (mapa) {
        function apply(box) {
            mapa.querySelector('[data-layer="' + box.getAttribute('data-toggle') + '"]').hidden = !box.checked;
        }
        var boxes = mapa.querySelectorAll('[data-toggle]');
        boxes.forEach(apply);
        mapa.addEventListener('change', function (e) { apply(e.target); });
        mapa.querySelectorAll('[data-all]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                boxes.forEach(function (box) { box.checked = btn.getAttribute('data-all') === '1'; apply(box); });
            });
        });
    });
});
