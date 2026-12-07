(function () {
    'use strict';
    const biblioteca = document.getElementById('sala-projetos');
    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const permiteHover = window.matchMedia('(any-hover: hover)');
    const ULTIMO_QUADRO = 44;
    const LARGURA_QUADRO = 372;
    const ALTURA_QUADRO = 284;
    const DESLOCAMENTO_BASE = 205;
    const pergaminhos = [...biblioteca.querySelectorAll('.pedestal')].map((botao) => {
        const basePedestal = botao.querySelector('.imagem-pedestal');
        const tela = botao.querySelector('canvas');
        const contexto = tela.getContext('2d');
        const atlas = new Image();
        let pronto = false;
        let carregando = false;
        let execucaoCarga = 0;
        let mouseSobre = false;
        let fixado = false;
        let quadroAtual = 0;
        let quadroDesenhado = -1;
        let quadroDestino = 0;
        let pedidoAnimacao = 0;
        let ultimoTempo = null;

        function desenharQuadro(numero) {
            if (!pronto || numero === quadroDesenhado) {
                return;
            }
            contexto.clearRect(0, 0, LARGURA_QUADRO, ALTURA_QUADRO);
            contexto.drawImage(
                atlas,
                (numero % 5) * LARGURA_QUADRO,
                Math.floor(numero / 5) * ALTURA_QUADRO,
                LARGURA_QUADRO,
                ALTURA_QUADRO,
                0,
                0,
                LARGURA_QUADRO,
                ALTURA_QUADRO
            );
            quadroDesenhado = numero;
            botao.dataset.frame = String(numero);
        }

        function animar(agora) {
            pedidoAnimacao = 0;
            if (ultimoTempo === null) {
                ultimoTempo = agora;
            }
            const intervalo = Math.min(100, agora - ultimoTempo);
            ultimoTempo = agora;
            const duracaoQuadro = quadroDestino > quadroAtual ? 45 : 32;
            quadroAtual =
                quadroDestino > quadroAtual
                    ? Math.min(quadroDestino, quadroAtual + intervalo / duracaoQuadro)
                    : Math.max(quadroDestino, quadroAtual - intervalo / duracaoQuadro);
            desenharQuadro(Math.round(quadroAtual));
            if (quadroAtual !== quadroDestino) {
                pedidoAnimacao = requestAnimationFrame(animar);
            } else {
                ultimoTempo = null;
            }
        }

        function iniciarAnimacao() {
            if (!pronto) {
                return;
            }
            if (movimentoReduzido.matches) {
                if (pedidoAnimacao) {
                    cancelAnimationFrame(pedidoAnimacao);
                }
                pedidoAnimacao = 0;
                ultimoTempo = null;
                quadroAtual = quadroDestino;
                desenharQuadro(quadroAtual);
                return;
            }
            if (quadroAtual !== quadroDestino && !pedidoAnimacao) {
                ultimoTempo = null;
                pedidoAnimacao = requestAnimationFrame(animar);
            }
        }

        function atualizarAnimacao() {
            quadroDestino = mouseSobre || fixado ? ULTIMO_QUADRO : 0;
            botao.setAttribute('aria-expanded', String(quadroDestino === ULTIMO_QUADRO));
            if (quadroDestino === ULTIMO_QUADRO) {
                carregarAtlas();
            }
            iniciarAnimacao();
        }

        function carregarAtlas() {
            if (carregando || pronto || !contexto || biblioteca.hidden) {
                return;
            }
            carregando = true;
            const execucao = ++execucaoCarga;
            atlas.src = botao.dataset.frames;
            Promise.all([basePedestal.decode(), atlas.decode()])
                .then(() => {
                    if (execucao !== execucaoCarga || biblioteca.hidden) {
                        return;
                    }
                    contexto.drawImage(basePedestal, 0, DESLOCAMENTO_BASE, LARGURA_QUADRO, 522);
                    pronto = true;
                    desenharQuadro(0);
                    botao.classList.add('animacao-pronta');
                    iniciarAnimacao();
                })
                .catch(() => {
                    if (execucao === execucaoCarga) {
                        carregando = false;
                    }
                });
        }

        botao.addEventListener('pointerenter', (evento) => {
            if (
                permiteHover.matches &&
                (evento.pointerType === 'mouse' || evento.pointerType === 'pen')
            ) {
                mouseSobre = true;
                atualizarAnimacao();
            }
        });
        botao.addEventListener('pointerleave', (evento) => {
            if (evento.pointerType === 'mouse' || evento.pointerType === 'pen') {
                mouseSobre = false;
                atualizarAnimacao();
            }
        });
        let ultimoPonteiro = '';
        botao.addEventListener('pointerdown', (evento) => {
            ultimoPonteiro = evento.pointerType;
            if (ultimoPonteiro === 'touch') {
                mouseSobre = false;
                atualizarAnimacao();
            }
        });
        botao.addEventListener('click', () => {
            fixado = false;
            mouseSobre = false;
            atualizarAnimacao();
        });
        botao.addEventListener('blur', () => {
            fixado = false;
            atualizarAnimacao();
        });

        function reiniciar() {
            mouseSobre = fixado = false;
            quadroDestino = quadroAtual = 0;
            botao.setAttribute('aria-expanded', 'false');
            if (pedidoAnimacao) {
                cancelAnimationFrame(pedidoAnimacao);
            }
            pedidoAnimacao = 0;
            ultimoTempo = null;
            desenharQuadro(0);
        }

        function liberarAtlas() {
            reiniciar();
            ++execucaoCarga;
            carregando = pronto = false;
            quadroDesenhado = -1;
            atlas.removeAttribute('src');
            botao.classList.remove('animacao-pronta');
            if (contexto) {
                contexto.clearRect(0, 0, LARGURA_QUADRO, 727);
            }
        }

        return { carregar: carregarAtlas, liberar: liberarAtlas };
    });
    new MutationObserver(() => {
        if (biblioteca.hidden) {
            pergaminhos.forEach((pergaminho) => pergaminho.liberar());
        } else {
            pergaminhos.forEach((pergaminho) => pergaminho.carregar());
        }
    }).observe(biblioteca, { attributes: true, attributeFilter: ['hidden'] });
    if (!biblioteca.hidden) {
        pergaminhos.forEach((pergaminho) => pergaminho.carregar());
    }
})();
