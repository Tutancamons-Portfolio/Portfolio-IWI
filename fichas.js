(function () {
    'use strict';

    const ficha = document.getElementById('ficha-projeto');
    const biblioteca = document.getElementById('sala-projetos');
    const listaProjetos = document.getElementById('abas-projetos');
    const imagem = document.getElementById('ficha-imagem');
    const imagemPendente = document.getElementById('imagem-pendente');
    const fecharBotao = ficha.querySelector('.ficha-fechar');
    const anteriorBotao = document.getElementById('projeto-anterior');
    const proximoBotao = document.getElementById('proximo-projeto');
    const linkProjeto = document.getElementById('ficha-link');
    const legenda = document.getElementById('ficha-legenda');
    const descricao = document.getElementById('ficha-descricao');
    const controlesTexto = ficha.querySelector('.paginacao-descricao');
    const textoAnteriorBotao = document.getElementById('descricao-anterior');
    const textoProximoBotao = document.getElementById('descricao-proxima');
    const contadorTexto = document.getElementById('pagina-descricao');
    const tituloProjeto = document.getElementById('ficha-projeto-titulo');
    const tituloFicha = document.getElementById('ficha-titulo');
    const contadorProjetos = document.getElementById('contador-projetos');

    let integrante = null;
    let projetoAtual = 0;
    let botaoOrigem = null;
    let descricaoCompleta = '';
    let paginasTexto = [];
    let paginaTextoAtual = 0;
    let quadroTexto = 0;

    function mostrarPaginaTexto(numero) {
        paginaTextoAtual = Math.max(0, Math.min(numero, paginasTexto.length - 1));
        descricao.textContent = paginasTexto[paginaTextoAtual] || descricaoCompleta;
        contadorTexto.textContent =
            'Texto ' + (paginaTextoAtual + 1) + ' de ' + paginasTexto.length;
        textoAnteriorBotao.disabled = paginaTextoAtual === 0;
        textoProximoBotao.disabled = paginaTextoAtual === paginasTexto.length - 1;
    }

    function textoCabe() {
        return descricao.scrollHeight <= descricao.clientHeight + 1;
    }

    function encontrarFimPagina(palavras, inicio) {
        let minimo = inicio + 1;
        let maximo = palavras.length;
        let fim = inicio;

        while (minimo <= maximo) {
            const meio = Math.floor((minimo + maximo) / 2);
            descricao.textContent = palavras.slice(inicio, meio).join('').trim();
            if (textoCabe()) {
                fim = meio;
                minimo = meio + 1;
            } else {
                maximo = meio - 1;
            }
        }

        if (fim === inicio) {
            fim = inicio + 1;
        }
        return fim;
    }

    function dividirDescricao() {
        if (!ficha.open) {
            return;
        }

        controlesTexto.hidden = true;
        descricao.textContent = descricaoCompleta;
        if (textoCabe()) {
            paginasTexto = [descricaoCompleta];
            paginaTextoAtual = 0;
            return;
        }

        controlesTexto.hidden = false;
        const palavras = descricaoCompleta.match(/\S+\s*|\s+/g) || [descricaoCompleta];
        const paginaAnterior = paginaTextoAtual;
        paginasTexto = [];
        let inicio = 0;

        while (inicio < palavras.length) {
            const fim = encontrarFimPagina(palavras, inicio);
            const texto = palavras.slice(inicio, fim).join('').trim();
            paginasTexto.push(texto);
            inicio = fim;
        }

        controlesTexto.hidden = paginasTexto.length <= 1;
        mostrarPaginaTexto(paginaAnterior);
    }

    function agendarDivisaoTexto() {
        cancelAnimationFrame(quadroTexto);
        quadroTexto = requestAnimationFrame(dividirDescricao);
    }

    function prepararImagem(projeto) {
        imagem.hidden = true;
        imagemPendente.hidden = false;
        imagem.removeAttribute('src');

        if (projeto.imagem) {
            imagem.alt = 'Imagem do projeto ' + projeto.titulo;
            imagem.src = projeto.imagem;
        }
    }

    function prepararLink(projeto) {
        linkProjeto.hidden = true;
        legenda.hidden = true;
        linkProjeto.textContent = '';
        linkProjeto.removeAttribute('href');
        linkProjeto.removeAttribute('aria-label');

        if (!projeto.url) {
            return;
        }

        try {
            const endereco = new URL(projeto.url, document.baseURI);
            const protocolosPermitidos = ['http:', 'https:', 'file:'];
            if (!protocolosPermitidos.includes(endereco.protocol)) {
                return;
            }

            linkProjeto.href = endereco.href;
            linkProjeto.textContent = endereco.href;
            linkProjeto.setAttribute('aria-label', 'Abrir ' + projeto.titulo + ' em nova aba');
            linkProjeto.hidden = false;
            legenda.hidden = false;
        } catch {
        }
    }

    function mostrarProjeto(numero) {
        projetoAtual = Math.max(0, Math.min(numero, integrante.projetos.length - 1));
        const projeto = integrante.projetos[projetoAtual];
        tituloProjeto.textContent = projeto.titulo;
        descricaoCompleta =
            projeto.descricao || 'A descrição deste projeto ainda será adicionada.';
        descricao.textContent = descricaoCompleta;
        paginaTextoAtual = 0;
        controlesTexto.hidden = true;

        prepararImagem(projeto);
        prepararLink(projeto);

        for (let indice = 0; indice < listaProjetos.children.length; indice++) {
            const botao = listaProjetos.children[indice];
            botao.setAttribute('aria-pressed', String(indice === projetoAtual));
        }

        contadorProjetos.textContent =
            'Projeto ' + (projetoAtual + 1) + ' de ' + integrante.projetos.length;
        anteriorBotao.disabled = projetoAtual === 0;
        proximoBotao.disabled = projetoAtual === integrante.projetos.length - 1;

        const projetoUnico = integrante.projetos.length === 1;
        listaProjetos.hidden = false;
        anteriorBotao.hidden = projetoUnico;
        proximoBotao.hidden = projetoUnico;
        agendarDivisaoTexto();
    }

    function criarBotoesProjetos() {
        const botoes = [];
        integrante.projetos.forEach(function (projeto, indice) {
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.textContent = projeto.titulo;
            botao.addEventListener('click', function () {
                mostrarProjeto(indice);
            });
            botoes.push(botao);
        });
        listaProjetos.replaceChildren(...botoes);
    }

    function abrirFicha(botao) {
        if (ficha.open) {
            return;
        }
        integrante = window.PROJETOS_PORTFOLIO[botao.dataset.traveler];
        if (!integrante || integrante.projetos.length === 0) {
            return;
        }

        botaoOrigem = botao;
        tituloFicha.textContent = integrante.nome;
        criarBotoesProjetos();
        mostrarProjeto(0);
        ficha.showModal();
        agendarDivisaoTexto();
        fecharBotao.focus({ preventScroll: true });
    }

    textoAnteriorBotao.addEventListener('click', function () {
        mostrarPaginaTexto(paginaTextoAtual - 1);
    });
    textoProximoBotao.addEventListener('click', function () {
        mostrarPaginaTexto(paginaTextoAtual + 1);
    });
    window.addEventListener('resize', agendarDivisaoTexto);
    if (document.fonts) {
        document.fonts.ready.then(agendarDivisaoTexto);
    }

    imagem.addEventListener('load', function () {
        if (imagem.getAttribute('src')) {
            imagem.hidden = false;
            imagemPendente.hidden = true;
        }
    });
    imagem.addEventListener('error', function () {
        imagem.hidden = true;
        imagemPendente.hidden = false;
    });

    for (const botao of biblioteca.querySelectorAll('.pedestal')) {
        botao.addEventListener('click', function () {
            abrirFicha(botao);
        });
    }
    anteriorBotao.addEventListener('click', function () {
        mostrarProjeto(projetoAtual - 1);
    });
    proximoBotao.addEventListener('click', function () {
        mostrarProjeto(projetoAtual + 1);
    });
    fecharBotao.addEventListener('click', function () {
        ficha.close();
    });
    ficha.addEventListener('click', function (evento) {
        if (evento.target === ficha) {
            ficha.close();
        }
    });
    ficha.addEventListener('close', function () {
        if (botaoOrigem && !biblioteca.hidden) {
            botaoOrigem.focus({ preventScroll: true });
        }
        botaoOrigem = null;
    });

    const observarBiblioteca = new MutationObserver(function () {
        if (biblioteca.hidden && ficha.open) {
            ficha.close();
        }
    });
    observarBiblioteca.observe(biblioteca, { attributes: true, attributeFilter: ['hidden'] });
})();
