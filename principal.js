(function () {
    'use strict';
    const cenario = document.getElementById('cenario');
    const piramides = [...document.querySelectorAll('.piramide')];
    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const aviso = document.getElementById('aviso');
    const biblioteca = document.getElementById('sala-projetos');
    const sairBibliotecaBotao = document.getElementById('biblioteca-voltar');
    const tituloBiblioteca = document.getElementById('titulo-projetos');
    const escuridao = document.getElementById('transicao-sala');
    const contato = document.getElementById('sala-contato');
    const sairContatoBotao = document.getElementById('contato-voltar');
    const sobre = document.getElementById('sala-sobre');
    const sairSobreBotao = document.getElementById('sobre-voltar');
    const salas = {
        projetos: {
            elemento: biblioteca,
            titulo: tituloBiblioteca,
            piso: document.getElementById('area-projetos'),
            entrada: document.getElementById('projetos-entrada'),
            aviso: 'Biblioteca dos viajantes aberta'
        },
        contato: {
            elemento: contato,
            titulo: document.getElementById('titulo-contato'),
            piso: document.getElementById('area-contato'),
            entrada: document.getElementById('contato-entrada'),
            aviso: 'Sala de contato aberta'
        },
        sobre: {
            elemento: sobre,
            titulo: document.getElementById('titulo-sobre'),
            piso: document.getElementById('area-sobre'),
            entrada: document.getElementById('sobre-entrada'),
            aviso: 'Câmara dos Tutancâmons aberta'
        }
    };
    let salaAtual = null;
    const repetirBotao = document.getElementById('replay');
    let estadoSala = 'fora';
    let temposSala = [];
    let quadrosSala = [];
    let limpezasSala = [];
    let execucaoSala = 0;

    function agendarSala(funcao, tempo) {
        const temporizador = setTimeout(funcao, tempo);
        temposSala.push(temporizador);
        return temporizador;
    }

    function agendarQuadroSala(funcao) {
        quadrosSala.push(requestAnimationFrame(funcao));
    }

    function cancelarEtapasSala() {
        for (const tempo of temposSala) {
            clearTimeout(tempo);
        }
        for (const quadro of quadrosSala) {
            cancelAnimationFrame(quadro);
        }
        for (const limpar of limpezasSala) {
            limpar();
        }
        temposSala = [];
        quadrosSala = [];
        limpezasSala = [];
    }

    function prepararImagens(elemento, aoTerminar) {
        const imagensUnicas = new Map();
        for (const imagem of elemento.querySelectorAll('img')) {
            if (typeof imagem.decode === 'function') {
                imagensUnicas.set(imagem.currentSrc || imagem.src, imagem);
            }
        }
        if (!imagensUnicas.size) {
            aoTerminar();
            return;
        }
        let terminou = false;
        const concluir = () => {
            if (terminou) {
                return;
            }
            terminou = true;
            clearTimeout(limiteEspera);
            aoTerminar();
        };
        const limiteEspera = agendarSala(concluir, 5000);
        const carregamentos = [];
        for (const imagem of imagensUnicas.values()) {
            const carregamento = Promise.resolve().then(function () {
                return imagem.decode();
            });
            carregamentos.push(carregamento);
        }
        Promise.allSettled(carregamentos).then(concluir);
    }

    function restaurarCenario() {
        cenario.classList.remove('camera-sala', 'entrando', 'saindo', 'cenario-oculto');
        cenario.scrollTop = 0;
        cenario.scrollLeft = 0;
    }

    function reiniciarCamera() {
        ++execucaoSala;
        cancelarEtapasSala();
        restaurarCenario();
        cenario.inert = false;
        if (repetirBotao) {
            repetirBotao.inert = false;
        }
        escuridao.classList.remove('escuro', 'totalmente-escuro', 'preparando-cenario');
        Object.values(salas).forEach((sala) => (sala.elemento.hidden = true));
        salaAtual = null;
        estadoSala = 'fora';
    }

    function posicionarCamera(sala) {
        const limitesEntrada = sala.entrada.getBoundingClientRect();
        const limitesCenario = cenario.getBoundingClientRect();
        const centroX = limitesEntrada.left + limitesEntrada.width / 2 - limitesCenario.left;
        const centroY = limitesEntrada.top + limitesEntrada.height * 0.45 - limitesCenario.top;
        cenario.style.setProperty('--porta-x', centroX + 'px');
        cenario.style.setProperty('--porta-y', centroY + 'px');
        cenario.style.setProperty('--camera-x', limitesCenario.width / 2 - centroX + 'px');
        cenario.style.setProperty('--camera-y', limitesCenario.height / 2 - centroY + 'px');
        const escalaHorizontal = limitesCenario.width / Math.max(1, limitesEntrada.width);
        const escalaVertical = limitesCenario.height / Math.max(1, limitesEntrada.height);
        const escala = Math.min(9, Math.max(5, escalaHorizontal, escalaVertical));
        cenario.style.setProperty('--camera-escala', escala);
    }

    function entrarNaSala(pagina) {
        if (estadoSala !== 'fora') {
            return;
        }
        fecharFarao();
        ultimoFoco = document.activeElement;
        marcarPagina(pagina);
        estadoSala = 'entrando';
        const execucao = ++execucaoSala;
        const sala = salas[pagina];
        salaAtual = sala;
        posicionarCamera(sala);
        cenario.inert = true;
        if (repetirBotao) {
            repetirBotao.inert = true;
        }
        cenario.classList.add('camera-sala');
        let imagensProntas = false;
        let passagemPronta = false;
        const revelarSala = () => {
            if (execucao !== execucaoSala || !imagensProntas || !passagemPronta) {
                return;
            }
            sala.elemento.hidden = false;
            sala.elemento.scrollTop = 0;
            sala.piso.scrollLeft = 0;
            estadoSala = 'dentro';
            aviso.textContent = sala.aviso;
            cenario.classList.add('cenario-oculto');
            escuridao.classList.remove('totalmente-escuro');
            void escuridao.offsetWidth;
            escuridao.classList.remove('escuro');
            sala.titulo.focus({ preventScroll: true });
        };
        prepararImagens(sala.elemento, () => {
            if (execucao !== execucaoSala) {
                return;
            }
            imagensProntas = true;
            revelarSala();
        });
        if (movimentoReduzido) {
            passagemPronta = true;
            if (!imagensProntas) {
                escuridao.classList.add('totalmente-escuro');
            }
            revelarSala();
            return;
        }
        void cenario.offsetWidth;
        cenario.classList.add('entrando');
        agendarSala(() => escuridao.classList.add('escuro'), 570);
        agendarSala(() => {
            escuridao.classList.add('totalmente-escuro');
            sala.elemento.hidden = false;
            sala.elemento.scrollTop = 0;
        }, 1330);
        agendarSala(() => {
            passagemPronta = true;
            revelarSala();
        }, 1550);
    }

    function sairDaSala() {
        if (estadoSala !== 'dentro') {
            return;
        }
        cancelarEtapasSala();
        estadoSala = 'saindo';
        const execucao = ++execucaoSala;
        const sala = salaAtual;
        const concluirSaida = () => {
            reiniciarCamera();
            marcarPagina('home');
            aviso.textContent = 'Página inicial';
            if (ultimoFoco && document.contains(ultimoFoco)) {
                ultimoFoco.focus({ preventScroll: true });
            }
        };
        const voltarCamera = () => {
            if (execucao !== execucaoSala) {
                return;
            }
            if (movimentoReduzido) {
                concluirSaida();
                return;
            }
            let cameraTerminou = false;
            const revelarDeserto = () => {
                if (execucao !== execucaoSala || cameraTerminou) {
                    return;
                }
                cameraTerminou = true;
                cenario.removeEventListener('transitionend', aoTerminarCamera);
                restaurarCenario();
                escuridao.classList.add('preparando-cenario');
                void cenario.offsetWidth;
                agendarQuadroSala(() => {
                    if (execucao === execucaoSala) {
                        agendarQuadroSala(() => {
                            if (execucao !== execucaoSala) {
                                return;
                            }
                            escuridao.classList.remove('totalmente-escuro', 'preparando-cenario');
                            void escuridao.offsetWidth;
                            escuridao.classList.remove('escuro');
                            agendarSala(concluirSaida, 620);
                        });
                    }
                });
            };
            const aoTerminarCamera = (evento) => {
                if (evento.target === cenario && evento.propertyName === 'transform') {
                    revelarDeserto();
                }
            };
            cenario.addEventListener('transitionend', aoTerminarCamera);
            limpezasSala.push(() => cenario.removeEventListener('transitionend', aoTerminarCamera));
            void cenario.offsetWidth;
            cenario.classList.add('saindo');
            cenario.classList.remove('entrando');
            agendarSala(revelarDeserto, 1180);
        };
        const prepararRetorno = () => {
            if (execucao !== execucaoSala) {
                return;
            }
            escuridao.classList.add('totalmente-escuro');
            sala.elemento.hidden = true;
            cenario.classList.remove('cenario-oculto');
            prepararImagens(cenario, () => {
                if (execucao !== execucaoSala) {
                    return;
                }
                if (movimentoReduzido) {
                    voltarCamera();
                    return;
                }
                agendarQuadroSala(() => {
                    if (execucao === execucaoSala) {
                        agendarQuadroSala(voltarCamera);
                    }
                });
            });
        };
        if (movimentoReduzido) {
            prepararRetorno();
            return;
        }
        escuridao.classList.add('escuro');
        agendarSala(prepararRetorno, 620);
    }

    sairBibliotecaBotao.addEventListener('click', sairDaSala);
    sairContatoBotao.addEventListener('click', sairDaSala);
    sairSobreBotao.addEventListener('click', sairDaSala);
    const abrirFaraoBotao = document.getElementById('botao-farao');
    const mensagemFarao = document.getElementById('dialogo-farao');
    const fecharFaraoBotao = document.getElementById('fechar-dialogo');
    const textoFarao = document.getElementById('texto-dialogo');
    const progressoFarao = document.getElementById('contador-dialogo');
    const avancarFaraoBotao = document.getElementById('avancar-dialogo');
    const falasFarao = [
        'Somos os Tutancâmons, um grupo de cinco viajantes. Seja bem-vindo à nossa jornada pelo deserto!',
        'Este deserto é o nosso portfólio. Entre nas pirâmides para explorar os projetos de cada viajante e descobrir um pouco mais sobre nós. Boa viagem!'
    ];
    let falaAtual = 0;

    function mostrarFala(numero) {
        falaAtual = numero;
        textoFarao.textContent = falasFarao[numero];
        progressoFarao.textContent = `Parte ${numero + 1} de ${falasFarao.length}`;
        progressoFarao.setAttribute('aria-label', `Mensagem ${numero + 1} de ${falasFarao.length}`);
        avancarFaraoBotao.textContent =
            numero === falasFarao.length - 1 ? 'Encerrar' : 'Prosseguir ›';
    }

    function fecharFarao(devolverFoco = false) {
        mensagemFarao.hidden = true;
        abrirFaraoBotao.setAttribute('aria-expanded', 'false');
        mostrarFala(0);
        if (devolverFoco) {
            abrirFaraoBotao.focus({ preventScroll: true });
        }
    }

    abrirFaraoBotao.addEventListener('click', () => {
        if (!mensagemFarao.hidden) {
            fecharFarao();
            return;
        }
        mostrarFala(0);
        mensagemFarao.hidden = false;
        abrirFaraoBotao.setAttribute('aria-expanded', 'true');
        avancarFaraoBotao.focus({ preventScroll: true });
    });
    avancarFaraoBotao.addEventListener('click', () => {
        if (falaAtual < falasFarao.length - 1) {
            mostrarFala(falaAtual + 1);
        } else {
            fecharFarao(true);
        }
    });
    fecharFaraoBotao.addEventListener('click', () => fecharFarao(true));
    document.addEventListener('click', (evento) => {
        if (
            !mensagemFarao.hidden &&
            !mensagemFarao.contains(evento.target) &&
            !abrirFaraoBotao.contains(evento.target)
        ) {
            fecharFarao();
        }
    });
    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && !mensagemFarao.hidden) {
            fecharFarao(true);
        }
    });
    fecharFarao();
    let temposAbertura = [];
    let paginaAtual = 'home';
    let ultimoFoco = null;
    let quadroAbertura = 0;
    let execucaoAbertura = 0;
    function agendarAbertura(funcao, tempo) {
        temposAbertura.push(setTimeout(funcao, tempo));
    }

    function cancelarTemposAbertura() {
        for (const tempo of temposAbertura) {
            clearTimeout(tempo);
        }
        temposAbertura = [];
    }

    function marcarPagina(pagina) {
        paginaAtual = pagina;
        piramides.forEach((piramide) => {
            if (piramide.dataset.page === pagina) {
                piramide.setAttribute('aria-current', 'page');
            } else {
                piramide.removeAttribute('aria-current');
            }
        });
    }

    function abrirPagina(pagina) {
        if (salas[pagina]) {
            entrarNaSala(pagina);
        }
    }

    function repetirAbertura() {
        reiniciarCamera();
        cancelarTemposAbertura();
        cancelAnimationFrame(quadroAbertura);
        fecharFarao();
        abrirFaraoBotao.disabled = true;
        const execucao = ++execucaoAbertura;
        marcarPagina('home');
        piramides.forEach((piramide) => (piramide.disabled = true));
        cenario.classList.add('reiniciando');
        cenario.classList.remove('pronto', 'revelado', 'abrindo');
        if (movimentoReduzido) {
            cenario.classList.remove('reiniciando');
            cenario.classList.add('revelado', 'pronto');
            piramides.forEach((piramide) => (piramide.disabled = false));
            abrirFaraoBotao.disabled = false;
            aviso.textContent = 'Portfólio pronto para navegar';
            return;
        }
        cenario.classList.add('abrindo');
        quadroAbertura = requestAnimationFrame(() => {
            if (execucao !== execucaoAbertura) {
                return;
            }
            quadroAbertura = requestAnimationFrame(() => {
                if (execucao !== execucaoAbertura) {
                    return;
                }
                cenario.classList.remove('reiniciando');
                cenario.classList.add('revelado', 'pronto');
                piramides.forEach((piramide) => (piramide.disabled = false));
                aviso.textContent = 'Portfólio pronto; as nuvens estão se abrindo';
                agendarAbertura(() => {
                    if (execucao === execucaoAbertura) {
                        cenario.classList.remove('abrindo');
                    }
                }, 5000);
                agendarAbertura(() => {
                    if (execucao === execucaoAbertura) {
                        abrirFaraoBotao.disabled = false;
                    }
                }, 1700);
            });
        });
    }

    piramides.forEach((piramide) =>
        piramide.addEventListener('click', () => {
            if (estadoSala !== 'fora') {
                return;
            }
            abrirPagina(piramide.dataset.page);
        })
    );
    repetirBotao?.addEventListener('click', repetirAbertura);
    document.addEventListener('keydown', (evento) => {
        if (estadoSala !== 'fora') {
            if (
                evento.key === 'Escape' &&
                !document.getElementById('ficha-projeto').open &&
                !document.getElementById('formulario-contato').open &&
                !document.getElementById('galeria').open
            ) {
                sairDaSala();
            }
            return;
        }
        if (
            evento.key.toLowerCase() === 'r' &&
            !evento.altKey &&
            !evento.ctrlKey &&
            !evento.metaKey &&
            !(evento.target instanceof HTMLInputElement)
        ) {
            repetirAbertura();
        }
    });
    repetirAbertura();
})();
