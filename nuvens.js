(function () {
    'use strict';
    const cenario = document.getElementById('cenario');
    const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
    const limitar = (valor, a, b) => Math.max(a, Math.min(b, valor));
    const enderecoSvg = 'http://www.w3.org/2000/svg';
    const SEGMENTOS = 1;
    const PASSO_FISICA = 1 / 120;
    const RIGIDEZ_MOLA = 135;
    const GRAVIDADE = 1000;
    const nuvens = [...cenario.querySelectorAll('.nuvem-integrante')].map((nuvem) => {
        const arte = nuvem.querySelector('.imagem-nuvem');
        const corda = nuvem.querySelector('.corda');
        const svg = document.createElementNS(enderecoSvg, 'svg');
        svg.setAttribute('class', 'corda-arraste');
        svg.setAttribute('aria-hidden', 'true');
        const estilosTracos = [
            ['#765232', 1],
            ['#c6a476', 0.7],
            ['#957047', 0.36],
            ['#e6cba0', 0.25]
        ];
        const tracos = estilosTracos.map(([cor], i) => {
            const p = document.createElementNS(enderecoSvg, 'path');
            p.setAttribute('fill', 'none');
            p.setAttribute('stroke', cor);
            p.setAttribute('stroke-linecap', 'round');
            p.setAttribute('stroke-linejoin', 'round');
            if (i === 3) {
                p.setAttribute('stroke-dasharray', '1.2 3.2');
            }
            svg.appendChild(p);
            return p;
        });
        nuvem.insertBefore(svg, arte);
        let ponteiro = null;
        let pedidoAnimacao = 0;
        let comprimentoCorda = 0;
        let alcanceMaximo = 0;
        let larguraCorda = 3;
        let origemX = 0;
        let origemY = 0;
        let pegaX = 0;
        let pegaY = 0;
        let posicaoX = 0;
        let posicaoY = 0;
        let velocidadeX = 0;
        let velocidadeY = 0;
        let anguloRepouso = 0;
        let ultimoTempo = 0;
        let tempoAcumulado = 0;
        let ultimoMovimento = 0;
        let pontos = [];
        let curvatura = 1;
        let destinoX = 0;
        let destinoY = 0;
        let quadrosEmRepouso = 0;
        const posicaoRepousoX = () => -Math.sin(anguloRepouso) * comprimentoCorda;
        const posicaoRepousoY = () => Math.cos(anguloRepouso) * comprimentoCorda;

        function iniciarCorda() {
            pontos = Array.from({ length: SEGMENTOS + 1 }, (_, i) => {
                const t = i / SEGMENTOS;
                return { x: posicaoX * t, y: posicaoY * t, px: posicaoX * t, py: posicaoY * t };
            });
        }

        function fixarPonto(p, a, b) {
            p.x = a;
            p.y = b;
            p.px = a;
            p.py = b;
        }

        function simularCorda(h) {
            const r = Math.hypot(posicaoX, posicaoY);
            const tamanhoSegmento = Math.max(comprimentoCorda, r) / SEGMENTOS;
            if (r >= comprimentoCorda - 0.25) {
                for (let i = 0; i <= SEGMENTOS; i++) {
                    fixarPonto(pontos[i], (posicaoX * i) / SEGMENTOS, (posicaoY * i) / SEGMENTOS);
                }
                return;
            }
            for (let i = 1; i < SEGMENTOS; i++) {
                const p = pontos[i];
                const ox = p.x;
                const oy = p.y;
                p.x +=
                    (p.x - p.px) * 0.985 +
                    curvatura * 18 * h * h * Math.sin((Math.PI * i) / SEGMENTOS);
                p.y += (p.y - p.py) * 0.985 + GRAVIDADE * 0.55 * h * h;
                p.px = ox;
                p.py = oy;
            }
            for (let j = 0; j < 24; j++) {
                fixarPonto(pontos[0], 0, 0);
                fixarPonto(pontos[SEGMENTOS], posicaoX, posicaoY);
                for (let k = 0; k < SEGMENTOS; k++) {
                    const i = j % 2 ? k : SEGMENTOS - 1 - k;
                    const a = pontos[i];
                    const b = pontos[i + 1];
                    let dx = b.x - a.x;
                    let dy = b.y - a.y;
                    let d = Math.hypot(dx, dy);
                    if (d < 0.0001) {
                        dx = 0.001;
                        dy = 0;
                        d = 0.001;
                    }
                    const correcao = (d - tamanhoSegmento) / d;
                    const wa = i === 0 ? 0 : i === SEGMENTOS - 1 ? 1 : 0.5;
                    const wb = 1 - wa;
                    a.x += dx * correcao * wa;
                    a.y += dy * correcao * wa;
                    b.x -= dx * correcao * wb;
                    b.y -= dy * correcao * wb;
                }
            }
            fixarPonto(pontos[0], 0, 0);
            fixarPonto(pontos[SEGMENTOS], posicaoX, posicaoY);
        }

        function desenharCorda() {
            const r = Math.hypot(posicaoX, posicaoY);
            const angulo = -Math.atan2(posicaoX, posicaoY);
            const c = Math.cos(angulo);
            const s = Math.sin(angulo);
            nuvem.style.setProperty('--rotacao-nuvem', `${(angulo * 180) / Math.PI}deg`);
            nuvem.style.setProperty('--altura-arraste', `${comprimentoCorda - r}px`);
            const p = pontos.map((p) => [p.x * c + p.y * s, -p.x * s + p.y * c]);
            let d = `M 0 0`;
            for (let i = 1; i < SEGMENTOS; i++) {
                d += ` Q ${p[i][0].toFixed(2)} ${p[i][1].toFixed(2)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(2)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(2)}`;
            }
            d += ` L 0 ${r.toFixed(2)}`;
            const tensao = limitar(
                (r - comprimentoCorda) / Math.max(1, alcanceMaximo - comprimentoCorda),
                0,
                1
            );
            tracos.forEach((p, i) => {
                p.setAttribute('d', d);
                p.setAttribute(
                    'stroke-width',
                    Math.max(0.5, larguraCorda * estilosTracos[i][1] * (1 - 0.12 * tensao))
                );
            });
        }

        function reiniciarNuvem() {
            if (pedidoAnimacao) {
                cancelAnimationFrame(pedidoAnimacao);
            }
            pedidoAnimacao = 0;
            const id = ponteiro;
            ponteiro = null;
            if (id !== null && arte.hasPointerCapture(id)) {
                arte.releasePointerCapture(id);
            }
            nuvem.classList.remove('segurado', 'movido');
            nuvem.style.removeProperty('--rotacao-nuvem');
            nuvem.style.removeProperty('--altura-arraste');
            velocidadeX = velocidadeY = tempoAcumulado = quadrosEmRepouso = 0;
        }

        function limitarArraste(a, b, arrastando) {
            const anguloLimite = limitar(Math.atan2(a, Math.max(1, b)), -1.13, 1.13);
            const r = limitar(
                Math.hypot(a, b),
                comprimentoCorda * (arrastando ? 0.3 : 0.2),
                alcanceMaximo
            );
            return [Math.sin(anguloLimite) * r, Math.cos(anguloLimite) * r];
        }

        function simularMovimento(h) {
            if (ponteiro !== null) {
                posicaoX = destinoX;
                posicaoY = destinoY;
            } else {
                const r = Math.max(1, Math.hypot(posicaoX, posicaoY));
                const nx = posicaoX / r;
                const ny = posicaoY / r;
                const comprimentoNatural = Math.max(
                    comprimentoCorda * 0.75,
                    comprimentoCorda - GRAVIDADE / RIGIDEZ_MOLA
                );
                const forcaTensao = RIGIDEZ_MOLA * Math.max(0, r - comprimentoNatural);
                const velocidadeRadial = velocidadeX * nx + velocidadeY * ny;
                const tangenteX = velocidadeX - velocidadeRadial * nx;
                const tangenteY = velocidadeY - velocidadeRadial * ny;
                velocidadeX +=
                    (-forcaTensao * nx -
                        GRAVIDADE * Math.sin(anguloRepouso) -
                        4.2 * velocidadeRadial * nx -
                        2.7 * tangenteX) *
                    h;
                velocidadeY +=
                    (-forcaTensao * ny +
                        GRAVIDADE * Math.cos(anguloRepouso) -
                        4.2 * velocidadeRadial * ny -
                        2.7 * tangenteY) *
                    h;
                posicaoX += velocidadeX * h;
                posicaoY += velocidadeY * h;
                const [bx, by] = limitarArraste(posicaoX, posicaoY, false);
                if (Math.hypot(bx - posicaoX, by - posicaoY) > 0.001) {
                    posicaoX = bx;
                    posicaoY = by;
                    velocidadeX *= 0.68;
                    velocidadeY *= 0.68;
                }
            }
            simularCorda(h);
        }

        function animar(agora) {
            pedidoAnimacao = 0;
            tempoAcumulado += limitar((agora - ultimoTempo) / 1000, 0, 0.05);
            ultimoTempo = agora;
            while (tempoAcumulado >= PASSO_FISICA) {
                simularMovimento(PASSO_FISICA);
                tempoAcumulado -= PASSO_FISICA;
            }
            desenharCorda();
            if (ponteiro === null) {
                if (
                    Math.hypot(posicaoX - posicaoRepousoX(), posicaoY - posicaoRepousoY()) < 1.0 &&
                    Math.hypot(velocidadeX, velocidadeY) < 5
                ) {
                    quadrosEmRepouso++;
                } else {
                    quadrosEmRepouso = 0;
                }
                if (quadrosEmRepouso > 12) {
                    reiniciarNuvem();
                    return;
                }
            }
            pedidoAnimacao = requestAnimationFrame(animar);
        }

        function soltarNuvem(evento) {
            if (ponteiro === null || evento.pointerId !== ponteiro) {
                return;
            }
            const id = ponteiro;
            ponteiro = null;
            nuvem.classList.remove('segurado');
            if (arte.hasPointerCapture(id)) {
                arte.releasePointerCapture(id);
            }
            if (movimentoReduzido.matches) {
                reiniciarNuvem();
                return;
            }
            if (evento.type !== 'pointerup' || performance.now() - ultimoMovimento > 90) {
                velocidadeX = velocidadeY = 0;
            }
            const velocidade = Math.hypot(velocidadeX, velocidadeY);
            const velocidadeMaxima = 700;
            if (velocidade > velocidadeMaxima) {
                velocidadeX *= velocidadeMaxima / velocidade;
                velocidadeY *= velocidadeMaxima / velocidade;
            }
            posicaoX = destinoX;
            posicaoY = destinoY;
            quadrosEmRepouso = 0;
        }

        arte.addEventListener('pointerdown', (evento) => {
            if (
                ponteiro !== null ||
                evento.button !== 0 ||
                !cenario.classList.contains('revelado') ||
                cenario.classList.contains('camera-sala') ||
                cenario.classList.contains('abrindo')
            ) {
                return;
            }
            evento.preventDefault();
            const estilo = getComputedStyle(nuvem);
            const primeiroArraste = !nuvem.classList.contains('movido');
            if (primeiroArraste) {
                const matriz = new DOMMatrixReadOnly(estilo.transform);
                anguloRepouso = Math.atan2(matriz.b, matriz.a);
                comprimentoCorda = nuvem.offsetHeight + 12;
                larguraCorda = corda.offsetWidth;
                if (comprimentoCorda < 15) {
                    return;
                }
                const origem = parseFloat(estilo.transformOrigin);
                const limitesPai = nuvem.offsetParent.getBoundingClientRect();
                origemX = limitesPai.left + nuvem.offsetLeft - nuvem.offsetWidth / 2 + origem;
                origemY = limitesPai.top + nuvem.offsetTop;
                alcanceMaximo =
                    comprimentoCorda +
                    Math.min(
                        comprimentoCorda * 0.6,
                        150,
                        Math.max(
                            30,
                            cenario.clientHeight -
                                origemY -
                                comprimentoCorda -
                                arte.offsetHeight -
                                8
                        )
                    );
                posicaoX = posicaoRepousoX();
                posicaoY = posicaoRepousoY();
                curvatura =
                    nuvem.classList.contains('integrante-joao') ||
                    nuvem.classList.contains('integrante-lais') ||
                    nuvem.classList.contains('integrante-isabela')
                        ? -1
                        : 1;
                iniciarCorda();
            }
            pegaX = evento.clientX - origemX - posicaoX;
            pegaY = evento.clientY - origemY - posicaoY;
            destinoX = posicaoX;
            destinoY = posicaoY;
            velocidadeX = velocidadeY = quadrosEmRepouso = 0;
            ultimoMovimento = performance.now();
            ponteiro = evento.pointerId;
            nuvem.classList.add('movido', 'segurado');
            desenharCorda();
            arte.setPointerCapture(ponteiro);
            if (!pedidoAnimacao) {
                ultimoTempo = performance.now();
                tempoAcumulado = 0;
                pedidoAnimacao = requestAnimationFrame(animar);
            }
        });
        arte.addEventListener('pointermove', (evento) => {
            if (evento.pointerId !== ponteiro) {
                return;
            }
            evento.preventDefault();
            const [nx, ny] = limitarArraste(
                evento.clientX - pegaX - origemX,
                evento.clientY - pegaY - origemY,
                true
            );
            const agora = performance.now();
            const intervalo = Math.max(0.008, (agora - ultimoMovimento) / 1000);
            velocidadeX = 1.45 * velocidadeX + (0.55 * (nx - destinoX)) / intervalo;
            velocidadeY = 1.45 * velocidadeY + (0.55 * (ny - destinoY)) / intervalo;
            destinoX = nx;
            destinoY = ny;
            ultimoMovimento = agora;
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((nomeEvento) =>
            arte.addEventListener(nomeEvento, soltarNuvem)
        );
        return { reiniciar: reiniciarNuvem };
    });
    const reiniciarNuvens = () => nuvens.forEach((nuvem) => nuvem.reiniciar());
    window.addEventListener('blur', reiniciarNuvens);
    window.addEventListener('resize', reiniciarNuvens);
    new MutationObserver(() => {
        if (
            !cenario.classList.contains('revelado') ||
            cenario.classList.contains('reiniciando') ||
            cenario.classList.contains('camera-sala')
        ) {
            reiniciarNuvens();
        }
    }).observe(cenario, { attributes: true, attributeFilter: ['class'] });
})();
