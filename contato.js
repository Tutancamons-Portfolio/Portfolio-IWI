(function () {
    'use strict';
    const abrirCartaBotao = document.getElementById('abrir-formulario');
    const carta = document.getElementById('formulario-contato');
    const formulario = document.getElementById('formulario-mensagem');
    const fecharCartaBotao = carta.querySelector('.fechar-formulario');
    const aviso = carta.querySelector('.aviso-formulario');
    const destinatario = document.getElementById('destinatario');
    const campoDestinatario = document.getElementById('campo-destinatario');
    const escolherDestinatarioBotao = document.getElementById('botao-destinatario');
    const nomeDestinatario = document.getElementById('destinatario-selecionado');
    const menuDestinatarios = document.getElementById('lista-destinatarios');
    const erroDestinatario = document.getElementById('erro-destinatario');
    const destinatarios = Array.from(destinatario.options).filter((opcao) => opcao.value);
    let fechando = false;
    let destinatarioAtivo = 0;
    let textoDigitado = '';
    let tempoDigitacao = 0;
    const botoesDestinatarios = destinatarios.map((opcao, indice) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.id = 'opcao-destinatario-' + indice;
        botao.className = 'opcao-destinatario';
        botao.tabIndex = -1;
        botao.setAttribute('role', 'option');
        botao.setAttribute('aria-selected', 'false');
        botao.textContent = opcao.textContent;
        botao.addEventListener('click', () => selecionarDestinatario(indice));
        botao.addEventListener('pointerenter', () => destacarDestinatario(indice));
        menuDestinatarios.appendChild(botao);
        return botao;
    });

    function limparErroDestinatario() {
        erroDestinatario.hidden = true;
        escolherDestinatarioBotao.removeAttribute('aria-invalid');
        escolherDestinatarioBotao.removeAttribute('aria-describedby');
    }

    function atualizarDestinatario() {
        const selecionado = destinatarios.findIndex((opcao) => opcao.value === destinatario.value);
        nomeDestinatario.textContent =
            selecionado < 0 ? 'Escolha um integrante' : destinatarios[selecionado].textContent;
        escolherDestinatarioBotao.classList.toggle('sem-conteudo', selecionado < 0);
        botoesDestinatarios.forEach((botao, indice) =>
            botao.setAttribute('aria-selected', String(indice === selecionado))
        );
        if (selecionado >= 0) {
            limparErroDestinatario();
        }
    }

    function destacarDestinatario(indice) {
        destinatarioAtivo = Math.max(0, Math.min(indice, destinatarios.length - 1));
        botoesDestinatarios.forEach((botao, indice) =>
            botao.classList.toggle('ativo', indice === destinatarioAtivo)
        );
        const botao = botoesDestinatarios[destinatarioAtivo];
        escolherDestinatarioBotao.setAttribute('aria-activedescendant', botao.id);
        if (botao.offsetTop < menuDestinatarios.scrollTop) {
            menuDestinatarios.scrollTop = botao.offsetTop;
        } else if (
            botao.offsetTop + botao.offsetHeight >
            menuDestinatarios.scrollTop + menuDestinatarios.clientHeight
        ) {
            menuDestinatarios.scrollTop =
                botao.offsetTop + botao.offsetHeight - menuDestinatarios.clientHeight;
        }
    }

    function abrirDestinatarios(indice) {
        menuDestinatarios.hidden = false;
        escolherDestinatarioBotao.setAttribute('aria-expanded', 'true');
        const selecionado = destinatarios.findIndex((opcao) => opcao.value === destinatario.value);
        destacarDestinatario(indice === undefined ? Math.max(0, selecionado) : indice);
    }

    function fecharDestinatarios(devolverFoco = false) {
        menuDestinatarios.hidden = true;
        escolherDestinatarioBotao.setAttribute('aria-expanded', 'false');
        escolherDestinatarioBotao.removeAttribute('aria-activedescendant');
        textoDigitado = '';
        clearTimeout(tempoDigitacao);
        if (devolverFoco) {
            escolherDestinatarioBotao.focus({ preventScroll: true });
        }
    }

    function selecionarDestinatario(indice) {
        destinatario.value = destinatarios[indice].value;
        destinatario.dispatchEvent(new Event('change', { bubbles: true }));
        fecharDestinatarios(true);
    }

    escolherDestinatarioBotao.addEventListener('click', () => {
        if (menuDestinatarios.hidden) {
            abrirDestinatarios();
        } else {
            fecharDestinatarios();
        }
    });
    escolherDestinatarioBotao.addEventListener('keydown', (evento) => {
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(evento.key)) {
            evento.preventDefault();
            if (menuDestinatarios.hidden) {
                const selecionado = destinatarios.findIndex(
                    (opcao) => opcao.value === destinatario.value
                );
                let indiceInicial;
                if (evento.key === 'Home') {
                    indiceInicial = 0;
                } else if (evento.key === 'End') {
                    indiceInicial = destinatarios.length - 1;
                } else if (evento.key === 'ArrowUp' && selecionado < 0) {
                    indiceInicial = destinatarios.length - 1;
                }
                abrirDestinatarios(indiceInicial);
            } else {
                let proximoIndice = destinatarioAtivo;
                if (evento.key === 'Home') {
                    proximoIndice = 0;
                } else if (evento.key === 'End') {
                    proximoIndice = destinatarios.length - 1;
                } else if (evento.key === 'ArrowDown') {
                    proximoIndice++;
                } else {
                    proximoIndice--;
                }
                destacarDestinatario(proximoIndice);
            }
        } else if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            if (menuDestinatarios.hidden) {
                abrirDestinatarios();
            } else {
                selecionarDestinatario(destinatarioAtivo);
            }
        } else if (evento.key === 'Escape' && !menuDestinatarios.hidden) {
            evento.preventDefault();
            evento.stopPropagation();
            fecharDestinatarios(true);
        } else if (evento.key === 'Tab') {
            fecharDestinatarios();
        } else if (
            evento.key.length === 1 &&
            !evento.ctrlKey &&
            !evento.altKey &&
            !evento.metaKey
        ) {
            const normalizarTexto = (texto) =>
                texto
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLocaleLowerCase('pt-BR');
            textoDigitado += normalizarTexto(evento.key);
            clearTimeout(tempoDigitacao);
            tempoDigitacao = setTimeout(() => (textoDigitado = ''), 650);
            const indice = destinatarios.findIndex((opcao) =>
                normalizarTexto(opcao.textContent).startsWith(textoDigitado)
            );
            if (indice >= 0) {
                evento.preventDefault();
                if (menuDestinatarios.hidden) {
                    abrirDestinatarios(indice);
                } else {
                    destacarDestinatario(indice);
                }
            }
        }
    });
    destinatario.addEventListener('change', atualizarDestinatario);
    destinatario.addEventListener('invalid', (evento) => {
        evento.preventDefault();
        escolherDestinatarioBotao.setAttribute('aria-invalid', 'true');
        escolherDestinatarioBotao.setAttribute('aria-describedby', 'erro-destinatario');
        erroDestinatario.hidden = false;
        abrirDestinatarios();
        escolherDestinatarioBotao.focus({ preventScroll: true });
    });
    document.addEventListener('pointerdown', (evento) => {
        if (!campoDestinatario.contains(evento.target)) {
            fecharDestinatarios();
        }
    });
    campoDestinatario.addEventListener('focusout', (evento) => {
        if (!campoDestinatario.contains(evento.relatedTarget)) {
            fecharDestinatarios();
        }
    });
    destinatario.tabIndex = -1;
    destinatario.setAttribute('aria-hidden', 'true');
    campoDestinatario.classList.add('personalizado');
    escolherDestinatarioBotao.hidden = false;
    atualizarDestinatario();

    function fecharCarta() {
        if (!carta.open || fechando) {
            return;
        }
        fecharDestinatarios();
        fechando = true;
        carta.classList.add('recolhendo');
        const concluirFechamento = () => {
            carta.close();
            carta.classList.remove('recolhendo');
            fechando = false;
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            concluirFechamento();
        } else {
            setTimeout(concluirFechamento, 270);
        }
    }

    abrirCartaBotao.addEventListener('click', () => {
        if (carta.open) {
            return;
        }
        fecharDestinatarios();
        limparErroDestinatario();
        atualizarDestinatario();
        aviso.textContent = '';
        carta.showModal();
        abrirCartaBotao.setAttribute('aria-expanded', 'true');
    });
    fecharCartaBotao.addEventListener('click', fecharCarta);
    carta.addEventListener('cancel', (evento) => {
        evento.preventDefault();
        if (!menuDestinatarios.hidden) {
            fecharDestinatarios(true);
        } else {
            fecharCarta();
        }
    });
    carta.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') {
            evento.preventDefault();
            evento.stopPropagation();
            if (!menuDestinatarios.hidden) {
                fecharDestinatarios(true);
            } else {
                fecharCarta();
            }
        }
    });
    carta.addEventListener('click', (evento) => {
        if (evento.target === carta) {
            const limitesCarta = carta.getBoundingClientRect();
            if (
                evento.clientX < limitesCarta.left ||
                evento.clientX > limitesCarta.right ||
                evento.clientY < limitesCarta.top ||
                evento.clientY > limitesCarta.bottom
            ) {
                fecharCarta();
            }
        }
    });
    carta.addEventListener('close', () => {
        fecharDestinatarios();
        abrirCartaBotao.setAttribute('aria-expanded', 'false');
        if (!document.getElementById('sala-contato').hidden) {
            abrirCartaBotao.focus({ preventScroll: true });
        }
    });
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        fecharDestinatarios();
        if (!formulario.reportValidity()) {
            return;
        }
        const dados = new FormData(formulario);
        const destinatario = String(dados.get('recipient'));
        const permitido = Array.from(formulario.elements.recipient.options).some(
            (opcao) => opcao.value && opcao.value === destinatario
        );
        if (!permitido) {
            return;
        }
        const assunto = String(dados.get('subject')).trim();
        const mensagem = `Nome: ${String(dados.get('name')).trim()}\nE-mail: ${String(dados.get('email')).trim()}\n\n${String(dados.get('message')).trim()}`;
        aviso.textContent =
            'Mensagem preparada. Se o aplicativo de e-mail não abrir, use um dos e-mails inscritos na parede.';
        window.location.href = `mailto:${destinatario}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(mensagem)}`;
    });
})();
