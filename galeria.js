(function () {
    'use strict';

    const sala = document.getElementById('sala-sobre');
    const abrirBotao = document.getElementById('abrir-sarcofago');
    const galeria = document.getElementById('galeria');
    const imagem = document.getElementById('imagem-galeria');
    const anteriorBotao = document.getElementById('imagem-anterior');
    const proximoBotao = document.getElementById('proxima-imagem');
    const fecharBotao = document.getElementById('fechar-galeria');

    const paginas = [];
    const imagensIncluidas = new Set();
    for (const integrante of Object.values(window.PROJETOS_PORTFOLIO)) {
        for (const projeto of integrante.projetos) {
            if (projeto.imagem && !imagensIncluidas.has(projeto.imagem)) {
                imagensIncluidas.add(projeto.imagem);
                paginas.push(projeto);
            }
        }
    }
    let paginaAtual = 0;

    function mostrarPagina(numero) {
        paginaAtual = Math.max(0, Math.min(numero, paginas.length - 1));
        const projeto = paginas[paginaAtual];
        imagem.hidden = true;
        imagem.alt = 'Imagem do projeto ' + projeto.titulo;
        imagem.src = projeto.imagem;

        const primeiraPagina = paginaAtual === 0;
        const ultimaPagina = paginaAtual === paginas.length - 1;

        if (ultimaPagina && !primeiraPagina && document.activeElement === proximoBotao) {
            anteriorBotao.disabled = false;
            anteriorBotao.focus({ preventScroll: true });
        } else if (primeiraPagina && !ultimaPagina && document.activeElement === anteriorBotao) {
            proximoBotao.disabled = false;
            proximoBotao.focus({ preventScroll: true });
        }

        anteriorBotao.disabled = primeiraPagina;
        proximoBotao.disabled = ultimaPagina;
    }

    function abrirGaleria() {
        if (sala.hidden || galeria.open || paginas.length === 0) {
            return;
        }
        mostrarPagina(0);
        galeria.showModal();
        abrirBotao.setAttribute('aria-expanded', 'true');
        fecharBotao.focus({ preventScroll: true });
    }

    function voltarPagina() {
        if (galeria.open && paginaAtual > 0) {
            mostrarPagina(paginaAtual - 1);
        }
    }

    function avancarPagina() {
        if (galeria.open && paginaAtual < paginas.length - 1) {
            mostrarPagina(paginaAtual + 1);
        }
    }

    function fecharGaleria() {
        galeria.close();
    }

    imagem.addEventListener('load', function () {
        if (galeria.open && imagem.getAttribute('src')) {
            imagem.hidden = false;
        }
    });
    imagem.addEventListener('error', function () {
        imagem.hidden = true;
    });

    abrirBotao.addEventListener('click', abrirGaleria);
    anteriorBotao.addEventListener('click', voltarPagina);
    proximoBotao.addEventListener('click', avancarPagina);
    fecharBotao.addEventListener('click', fecharGaleria);
    galeria.addEventListener('click', function (evento) {
        if (evento.target === galeria) {
            fecharGaleria();
        }
    });
    galeria.addEventListener('cancel', function (evento) {
        evento.preventDefault();
        fecharGaleria();
    });
    galeria.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape') {
            evento.preventDefault();
            evento.stopPropagation();
            fecharGaleria();
        } else if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') {
            evento.preventDefault();
            evento.stopPropagation();
            if (evento.key === 'ArrowLeft') {
                voltarPagina();
            } else {
                avancarPagina();
            }
        }
    });
    galeria.addEventListener('close', function () {
        abrirBotao.setAttribute('aria-expanded', 'false');
        imagem.hidden = true;
        imagem.removeAttribute('src');
        if (!sala.hidden) {
            abrirBotao.focus({ preventScroll: true });
        }
    });

    const observarSala = new MutationObserver(function () {
        if (sala.hidden && galeria.open) {
            fecharGaleria();
        }
    });
    observarSala.observe(sala, { attributes: true, attributeFilter: ['hidden'] });
})();
