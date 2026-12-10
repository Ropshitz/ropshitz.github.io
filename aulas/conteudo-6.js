// Conteúdo de cada dia (segunda-feira): preencha o link do vídeo ou da atividade.
// Exemplo: '2027-02-01': { titulo: 'O que é filosofia?', video: 'https://youtu.be/...' },
//          '2027-02-15': { titulo: 'Atividade 1', atividade: 'https://...' },
window.CONTEUDO = {
    '2027-02-01': {
        pagina: 'aula-6-1.html',
        // video: 'https://youtu.be/...',   <- cole aqui o link; o vídeo aparece no cartão
        referencias: [
            // formato ABNT, em ordem alfabética; **assim** fica em negrito
            'DIAMOND, Cora. Throwing away the ladder: how to read the Tractatus. **Philosophy**, v. 63, n. 243, p. 5-27, 1988.',
            'HADOT, Pierre. **O que é a filosofia antiga?** Tradução de Dion Davi Macedo. 6. ed. São Paulo: Edições Loyola, 2014.',
            'KENNY, Anthony. **A new history of western philosophy**. Oxford: Oxford University Press, 2010.',
            'PLATÃO. **Teeteto; Crátilo**. 2. ed. Belém: Editora da UFPA, 1988.',
            'WITTGENSTEIN, Ludwig. **Investigações filosóficas** = Philosophische Untersuchungen. Apresentação, tradução e notas de João José R. L. de Almeida. Edição bilíngue: português e alemão. Lisboa: Relógio D’Água, 2025.'
        ],
        recomendacoes: [
            { tipo: 'Livro', titulo: 'Mitologia Grega, Vol. I', texto: 'Junito de Souza Brandão (Editora Vozes)', imagem: 'img/rec-livro-6ano.avif' },
            { tipo: 'Podcast', titulo: 'Noites Gregas', texto: 'Com o Professor Doutor Cláudio Moreno e o jornalista Filipe Speck', link: 'https://noitesgregas.com.br' }
        ]
    },
};
