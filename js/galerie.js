/* Galerie photos : albums, chargement progressif et visionneuse — extrait pour respecter la CSP */
/* ============================================
   GALERIE PAGE — Données albums et modal
   ============================================ */

/* Photos d'illustration provisoires — à remplacer par les photos de la paroisse. */
const DonneesAlbums = {
    1: {
        titre: 'Messe dominicale',
        images: [
            { src: 'assets/images/interieur-messe.jpg', alt: 'Nef de l\'église pendant la messe', legende: 'Assemblée dominicale' },
            { src: 'assets/images/chorale.jpg', alt: 'Chorale animant la célébration', legende: 'Chorale paroissiale' },
            { src: 'assets/images/eglise-exterieur.jpg', alt: 'Église de la paroisse', legende: 'Parvis de l’église' }
        ]
    },
    2: {
        titre: 'Chorale paroissiale',
        images: [
            { src: 'assets/images/chorale.jpg', alt: 'Chorale pendant la messe', legende: 'Répétition et service liturgique' },
            { src: 'assets/images/interieur-messe.jpg', alt: 'Chœur de l\'église', legende: 'Devant l’autel' },
            { src: 'assets/images/procession.jpg', alt: 'Chorale en procession', legende: 'Procession chantée' }
        ]
    },
    3: {
        titre: 'Baptêmes et catéchèse',
        images: [
            { src: 'assets/images/bapteme.jpg', alt: 'Baptême dans l’église', legende: 'Célébration du baptême' },
            { src: 'assets/images/catechese-enfants.jpg', alt: 'Séance de catéchèse', legende: 'Catéchèse des enfants' },
            { src: 'assets/images/interieur-messe.jpg', alt: 'Assemblée autour des fonts baptismaux', legende: 'Communauté rassemblée' }
        ]
    },
    4: {
        titre: 'Mariages',
        images: [
            { src: 'assets/images/mariage.jpg', alt: 'Échange des alliances', legende: 'Célébration de mariage' },
            { src: 'assets/images/chorale.jpg', alt: 'Chorale lors d’un mariage', legende: 'Animation de la célébration' },
            { src: 'assets/images/interieur-messe.jpg', alt: 'Église décorée pour un mariage', legende: 'Église ornée' }
        ]
    },
    5: {
        titre: 'Jeunes et JMJ',
        images: [
            { src: 'assets/images/jeunes-jmj.jpg', alt: 'Jeunes réunis en préparation', legende: 'Rencontre des jeunes' },
            { src: 'assets/images/chorale.jpg', alt: 'Temps de prière des jeunes', legende: 'Prière en groupe' },
            { src: 'assets/images/procession.jpg', alt: 'Jeunes en marche', legende: 'Marche et pèlerinage' }
        ]
    },
    6: {
        titre: 'Processions et fêtes',
        images: [
            { src: 'assets/images/procession.jpg', alt: 'Procession mariale', legende: 'Procession de la Vierge' },
            { src: 'assets/images/chorale.jpg', alt: 'Chants pendant la procession', legende: 'Chants et prières' },
            { src: 'assets/images/eglise-exterieur.jpg', alt: 'Rassemblement devant l’église', legende: 'Devant l’église' }
        ]
    },
    7: {
        titre: 'Actions caritatives',
        images: [
            { src: 'assets/images/charite.jpg', alt: 'Distribution de colis alimentaires', legende: 'Distribution aux familles' },
            { src: 'assets/images/catechese-enfants.jpg', alt: 'Enfants et bénévoles réunis', legende: 'Accueil des enfants' },
            { src: 'assets/images/procession.jpg', alt: 'Marche de solidarité', legende: 'Marche et partage' }
        ]
    }
};

document.addEventListener('DOMContentLoaded', function () {
    initModalAlbum();
    initClicsAlbums();
});

function initClicsAlbums() {
    const albums = document.querySelectorAll('.galerie-album');
    albums.forEach(function (album) {
        album.addEventListener('click', function () {
            const albumId = parseInt(this.getAttribute('data-album-id'));
            const albumTitre = this.getAttribute('data-album-titre');
            ouvrirModalAlbum(albumId, albumTitre);
        });

        album.setAttribute('tabindex', '0');
        album.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const albumId = parseInt(this.getAttribute('data-album-id'));
                const albumTitre = this.getAttribute('data-album-titre');
                ouvrirModalAlbum(albumId, albumTitre);
            }
        });
    });
}

function initModalAlbum() {
    const modal = document.getElementById('modal-album');
    const btnFermer = document.getElementById('modal-album-fermer');

    if (!modal || !btnFermer) return;

    btnFermer.addEventListener('click', fermerModalAlbum);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) fermerModalAlbum();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('ouverte')) {
            fermerModalAlbum();
        }
    });
}

function ouvrirModalAlbum(albumId, titre) {
    const modal = document.getElementById('modal-album');
    const titrElement = document.getElementById('modal-album-titre');
    const grille = document.getElementById('modal-album-grille');

    if (!modal || !grille) return;

    const donnees = DonneesAlbums[albumId];
    if (!donnees) return;

    titrElement.textContent = titre || donnees.titre;
    grille.innerHTML = '';

    donnees.images.forEach(function (img, index) {
        const item = document.createElement('div');
        item.className = 'modal-album-item galerie-item';
        item.setAttribute('data-src-grande', img.src);
        item.setAttribute('data-legende', img.legende || '');
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', img.alt);

        const imgEl = document.createElement('img');
        imgEl.src = img.src;
        imgEl.alt = img.alt;
        imgEl.loading = 'lazy';

        item.appendChild(imgEl);
        grille.appendChild(item);
    });

    modal.classList.add('ouverte');
    document.body.style.overflow = 'hidden';

    // Réinitialiser la lightbox avec les nouvelles images
    if (window.SCBGalerie) {
        setTimeout(function () {
            window.SCBGalerie.reinitImagesDansAlbumsVisibles();
            initGalerie();
        }, 100);
    }
}

function fermerModalAlbum() {
    const modal = document.getElementById('modal-album');
    if (!modal) return;
    modal.classList.remove('ouverte');
    document.body.style.overflow = '';
}
