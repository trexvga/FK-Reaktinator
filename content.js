(function() {
    'use strict';

    const TARGET_FINGERPRINTS = [
        'hhckidpbkbmoeejbddojbdgidalionif', // ID interno de la extensión de Opera
        'images/reactinator',               // Ruta de assets (nótese la 'c' en lugar de 'k')
        'gx-reaktinator'                    // Posible etiqueta custom futura
    ];

    function isPolluted(node) {
        // 1. Chequeo directo del nodo
        if (node.tagName && node.tagName.toLowerCase().includes('reaktinator')) return true;

        // 2. Chequeo del Shadow Root (Si es Open)
        if (node.shadowRoot) {
            try {
                const innerHTML = node.shadowRoot.innerHTML;
                if (TARGET_FINGERPRINTS.some(fp => innerHTML.includes(fp))) {
                    return true;
                }
            } catch (e) {
                // Acceso denegado al shadow root
            }
        }
        return false;
    }

    function nuke(node) {
        console.log('[GX-De-Bloater] Elemento intrusivo eliminado.');
        node.remove();
        // Aseguramos que no quede estilo residual
        node.style.display = 'none !important'; 
    }

    // Observador principal: Vigila cualquier cambio en el DOM
    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                if (node.nodeType === 1) { // ELEMENT_NODE
                    if (isPolluted(node)) {
                        nuke(node);
                    } else {
                        // BÃºsqueda profunda en hijos si se insertÃ³ un bloque grande
                        const potentialTargets = node.querySelectorAll ? node.querySelectorAll('*') : [];
                        for (const child of potentialTargets) {
                            if (isPolluted(child)) nuke(child);
                        }
                    }
                }
            }
        }
    });

    // Iniciar
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // Limpieza inicial por si cargamos tarde
    window.addEventListener('load', () => {
        const allNodes = document.querySelectorAll('*');
        allNodes.forEach(node => {
            if (isPolluted(node)) nuke(node);
        });
    });

    console.log('[GX-De-Bloater] Protección activa.');
})();
