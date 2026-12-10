// Conteúdo de cada dia (segunda-feira): preencha o link do vídeo ou da atividade.
// Exemplo: '2027-02-01': { titulo: 'O que é filosofia?', video: 'https://youtu.be/...' },
//          '2027-02-15': { titulo: 'Atividade 1', atividade: 'https://...' },
window.CONTEUDO = {
    '2027-02-01': {
        pagina: 'aula-6-1.html',
        // video: 'https://youtu.be/...',   <- cole aqui o link; o vídeo aparece no cartão
        mapas: [
            { imagem: 'img/mapa-europa.png', legenda: 'A Grécia na Europa e no Mediterrâneo' },
            { imagem: 'img/mapa-grecia-atual.png', legenda: 'Grécia hoje' }
        ],
        referencias: [
            'Anthony Kenny, História da Filosofia',
            'Pierre Hadot',
            'Platão, Teeteto'
        ],
        recomendacoes: [
            { tipo: 'Livro', titulo: 'Mitologia Grega, Vol. I', texto: 'Junito de Souza Brandão (Editora Vozes)', imagem: 'img/rec-livro-6ano.avif' },
            { tipo: 'Podcast', titulo: 'Noites Gregas', texto: 'Com o Professor Doutor Cláudio Moreno e o jornalista Filipe Speck', link: 'https://noitesgregas.com.br' }
        ]
    },
};
