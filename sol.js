(function () {
    'use strict';
    const videoSol = document.getElementById('sol-video');
    if (!videoSol) {
        return;
    }
    const cenario = document.getElementById('cenario');
    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

    function atualizarVideo() {
        if (
            movimentoReduzido.matches ||
            document.hidden ||
            cenario.classList.contains('cenario-oculto')
        ) {
            videoSol.pause();
            return;
        }
        videoSol.muted = true;
        if (!videoSol.paused) {
            return;
        }
        const reproducao = videoSol.play();
        if (reproducao && typeof reproducao.catch === 'function') {
            reproducao.catch(() => {});
        }
    }

    movimentoReduzido.addEventListener('change', atualizarVideo);
    document.addEventListener('visibilitychange', atualizarVideo);
    new MutationObserver(atualizarVideo).observe(cenario, {
        attributes: true,
        attributeFilter: ['class']
    });
    atualizarVideo();
})();
