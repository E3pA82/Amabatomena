/* ============================================
   GALLERY.JS — Paroisse Saint Charles Borromée
   Lightbox + Navigation + Swipe mobile
   ============================================ */

/* ============================================
   1. ÉTAT GLOBAL
   ============================================ */

   const GalerieEtat = {
    images: [],
    indexCourant: 0,
    lightboxOuverte: false,
    touchDepart: 0,
    touchFin: 0
};

/* ============================================
   2. INITIALISATION
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    construireLightbox();
    initGalerie();
    initFiltresGalerie();
});

/* ============================================
   3. CONSTRUIRE LA LIGHTBOX DANS LE DOM
   ============================================ */

function construireLightbox() {
    // Éviter les doublons
    if (document.querySelector('.lightbox')) return;

    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Visionneuse de photos');
    lightbox.innerHTML = `
        <button class="lightbox-fermer" aria-label="Fermer">
            <i class="fas fa-times"></i>
        </button>

        <button class="lightbox-nav precedent" aria-label="Photo précédente">
            <i class="fas fa-chevron-left"></i>
        </button>

        <div class="lightbox-contenu">
            <img
                class="lightbox-image"
                src=""
                alt=""
                loading="lazy"
            />
            <div class="lightbox-legende"></div>
        </div>

        <button class="lightbox-nav suivant" aria-label="Photo suivante">
            <i class="fas fa-chevron-right"></i>
        </button>

        <div class="lightbox-compteur"></div>
    `;

    document.body.appendChild(lightbox);

    // Événements de la lightbox
    lightbox.querySelector('.lightbox-fermer').addEventListener(
        'click', fermerLightbox
    );

    lightbox.querySelector('.lightbox-nav.precedent').addEventListener(
        'click', function (e) {
            e.stopPropagation();
            naviguerLightbox(-1);
        }
    );

    lightbox.querySelector('.lightbox-nav.suivant').addEventListener(
        'click', function (e) {
            e.stopPropagation();
            naviguerLightbox(1);
        }
    );

    // Fermer en cliquant sur le fond
    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
            fermerLightbox();
        }
    });

    // Navigation clavier
    document.addEventListener('keydown', gererTouchesClavier);

    // Swipe mobile
    lightbox.addEventListener('touchstart', gererTouchDebut, { passive: true });
    lightbox.addEventListener('touchend', gererTouchFin, { passive: true });
}

/* ============================================
   4. INITIALISER LA GALERIE
   ============================================ */

function initGalerie() {
    const items = document.querySelectorAll('.galerie-item');

    if (items.length === 0) return;

    // Construire le tableau d'images
    GalerieEtat.images = [];

    items.forEach(function (item, index) {
        const img = item.querySelector('img');
        if (!img) return;

        const src = item.getAttribute('data-src-grande') || img.src;
        const alt = img.getAttribute('alt') || '';
        const legende = item.getAttribute('data-legende') || alt;

        GalerieEtat.images.push({ src, alt, legende });

        // Ajouter l'overlay si pas encore présent
        if (!item.querySelector('.galerie-item-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'galerie-item-overlay';
            overlay.innerHTML = '<i class="fas fa-search-plus"></i>';
            item.appendChild(overlay);
        }

        // Ouvrir au clic
        item.addEventListener('click', function () {
            ouvrirLightbox(index);
        });

        // Accessibilité clavier
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', 'Voir la photo : ' + alt);

        item.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                ouvrirLightbox(index);
            }
        });
    });
}

/* ============================================
   5. OUVRIR LA LIGHTBOX
   ============================================ */

function ouvrirLightbox(index) {
    const lightbox = document.querySelector('.lightbox');
    if (!lightbox || GalerieEtat.images.length === 0) return;

    GalerieEtat.indexCourant = index;
    GalerieEtat.lightboxOuverte = true;

    afficherImageLightbox(index);

    lightbox.classList.add('ouverte');
    document.body.style.overflow = 'hidden';

    // Focus sur la lightbox
    lightbox.focus();
}

/* ============================================
   6. FERMER LA LIGHTBOX
   ============================================ */

function fermerLightbox() {
    const lightbox = document.querySelector('.lightbox');
    if (!lightbox) return;

    lightbox.classList.remove('ouverte');
    document.body.style.overflow = '';
    GalerieEtat.lightboxOuverte = false;
}

/* ============================================
   7. AFFICHER UNE IMAGE DANS LA LIGHTBOX
   ============================================ */

function afficherImageLightbox(index) {
    const lightbox = document.querySelector('.lightbox');
    if (!lightbox) return;

    const total = GalerieEtat.images.length;

    // Boucle circulaire
    if (index < 0) index = total - 1;
    if (index >= total) index = 0;

    GalerieEtat.indexCourant = index;

    const imageData = GalerieEtat.images[index];
    const imgElement = lightbox.querySelector('.lightbox-image');
    const legende = lightbox.querySelector('.lightbox-legende');
    const compteur = lightbox.querySelector('.lightbox-compteur');

    // Animation de transition
    imgElement.style.opacity = '0';
    imgElement.style.transform = 'scale(0.92)';

    // Charger la nouvelle image
    const nouvelleImage = new Image();
    nouvelleImage.onload = function () {
        imgElement.src = imageData.src;
        imgElement.alt = imageData.alt;

        requestAnimationFrame(function () {
            imgElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            imgElement.style.opacity = '1';
            imgElement.style.transform = 'scale(1)';
        });
    };

    nouvelleImage.onerror = function () {
        imgElement.src = imageData.src;
        imgElement.style.opacity = '1';
        imgElement.style.transform = 'scale(1)';
    };

    nouvelleImage.src = imageData.src;

    // Légende
    if (legende) {
        legende.textContent = imageData.legende || '';
        legende.style.display = imageData.legende ? 'block' : 'none';
    }

    // Compteur
    if (compteur) {
        compteur.textContent = (index + 1) + ' / ' + total;
    }

    // Masquer les flèches si une seule image
    const btnPrecedent = lightbox.querySelector('.lightbox-nav.precedent');
    const btnSuivant = lightbox.querySelector('.lightbox-nav.suivant');

    if (total <= 1) {
        if (btnPrecedent) btnPrecedent.style.display = 'none';
        if (btnSuivant) btnSuivant.style.display = 'none';
    } else {
        if (btnPrecedent) btnPrecedent.style.display = 'flex';
        if (btnSuivant) btnSuivant.style.display = 'flex';
    }
}

/* ============================================
   8. NAVIGATION
   ============================================ */

function naviguerLightbox(direction) {
    const nouvelIndex = GalerieEtat.indexCourant + direction;
    afficherImageLightbox(nouvelIndex);
}

/* ============================================
   9. TOUCHES CLAVIER
   ============================================ */

function gererTouchesClavier(e) {
    if (!GalerieEtat.lightboxOuverte) return;

    switch (e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            naviguerLightbox(-1);
            break;
        case 'ArrowRight':
            e.preventDefault();
            naviguerLightbox(1);
            break;
        case 'Escape':
            fermerLightbox();
            break;
    }
}

/* ============================================
   10. SWIPE MOBILE
   ============================================ */

function gererTouchDebut(e) {
    GalerieEtat.touchDepart = e.changedTouches[0].screenX;
}

function gererTouchFin(e) {
    GalerieEtat.touchFin = e.changedTouches[0].screenX;
    const diff = GalerieEtat.touchDepart - GalerieEtat.touchFin;

    // Seuil minimum de 50px pour déclencher le swipe
    if (Math.abs(diff) < 50) return;

    if (diff > 0) {
        // Swipe vers la gauche → image suivante
        naviguerLightbox(1);
    } else {
        // Swipe vers la droite → image précédente
        naviguerLightbox(-1);
    }
}

/* ============================================
   11. FILTRES DE GALERIE
   ============================================ */

function initFiltresGalerie() {
    const boutonsFiltres = document.querySelectorAll('.galerie-filtre');
    const albums = document.querySelectorAll('.galerie-album');

    if (boutonsFiltres.length === 0) return;

    boutonsFiltres.forEach(function (bouton) {
        bouton.addEventListener('click', function () {
            const categorie = this.getAttribute('data-categorie');

            // Mettre à jour les boutons actifs
            boutonsFiltres.forEach(function (btn) {
                btn.classList.remove('actif');
            });
            this.classList.add('actif');

            // Filtrer les albums
            albums.forEach(function (album) {
                const categorieAlbum = album.getAttribute('data-categorie');

                if (categorie === 'tous' || categorieAlbum === categorie) {
                    album.style.display = '';
                    // Relancer l'animation
                    album.classList.remove('visible');
                    requestAnimationFrame(function () {
                        album.classList.add('visible');
                    });
                } else {
                    album.style.display = 'none';
                }
            });

            // Réinitialiser les images de la galerie visible
            reinitImagesDansAlbumsVisibles();
        });
    });
}

/* ============================================
   12. RÉINITIALISER LES IMAGES VISIBLES
   ============================================ */

function reinitImagesDansAlbumsVisibles() {
    const items = document.querySelectorAll(
        '.galerie-album:not([style*="none"]) .galerie-item'
    );

    GalerieEtat.images = [];

    items.forEach(function (item, index) {
        const img = item.querySelector('img');
        if (!img) return;

        const src = item.getAttribute('data-src-grande') || img.src;
        const alt = img.getAttribute('alt') || '';
        const legende = item.getAttribute('data-legende') || alt;

        GalerieEtat.images.push({ src, alt, legende });

        // Mettre à jour l'index du clic
        item.onclick = function () {
            ouvrirLightbox(index);
        };
    });
}

/* ============================================
   13. EXPOSER GLOBALEMENT
   ============================================ */

window.SCBGalerie = {
    ouvrirLightbox,
    fermerLightbox,
    naviguerLightbox,
    reinitImagesDansAlbumsVisibles
};