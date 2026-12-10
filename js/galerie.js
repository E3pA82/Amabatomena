/* Galerie photos : albums, chargement progressif et visionneuse — extrait pour respecter la CSP */
/* ============================================
   GALERIE PAGE — Données albums et modal
   ============================================ */

const DonneesAlbums = {
    1: {
        titre: 'Messe de Pâques 2025',
        images: [
            { src: 'https://placehold.co/800x600/8B1E1E/FAF7F0?text=Pâques+1', alt: 'Veillée pascale', legende: 'Veillée pascale' },
            { src: 'https://placehold.co/800x600/9A2020/FAF7F0?text=Pâques+2', alt: 'Baptême catéchumènes', legende: 'Baptême des catéchumènes' },
            { src: 'https://placehold.co/800x600/B32424/FAF7F0?text=Pâques+3', alt: 'Messe solennelle', legende: 'Messe solennelle de Pâques' },
            { src: 'https://placehold.co/800x600/8B1E1E/E8C97A?text=Pâques+4', alt: 'Procession', legende: 'Procession pascale' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Pâques+5', alt: 'Communion', legende: 'Première communion' },
            { src: 'https://placehold.co/800x600/2E2E2E/FAF7F0?text=Pâques+6', alt: 'Assemblée', legende: 'L\'assemblée des fidèles' },
            { src: 'https://placehold.co/800x600/8B1E1E/FAF7F0?text=Pâques+7', alt: 'Enfants de chœur', legende: 'Les enfants de chœur' },
            { src: 'https://placehold.co/800x600/B32424/E8C97A?text=Pâques+8', alt: 'Chorale', legende: 'La chorale paroissiale' }
        ]
    },
    2: {
        titre: 'Activités des jeunes — Mars 2025',
        images: [
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Jeunes+1', alt: 'Retraite jeunes', legende: 'Retraite spirituelle' },
            { src: 'https://placehold.co/800x600/E8C97A/2E2E2E?text=Jeunes+2', alt: 'Prière jeunes', legende: 'Temps de prière' },
            { src: 'https://placehold.co/800x600/D6A84F/8B1E1E?text=Jeunes+3', alt: 'Partage', legende: 'Partage en groupe' },
            { src: 'https://placehold.co/800x600/FAF7F0/8B1E1E?text=Jeunes+4', alt: 'Messe jeunes', legende: 'Messe des jeunes' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Jeunes+5', alt: 'Activité', legende: 'Activité créative' },
            { src: 'https://placehold.co/800x600/8B1E1E/E8C97A?text=Jeunes+6', alt: 'Équipe', legende: 'L\'équipe d\'animation' }
        ]
    },
    3: {
        titre: 'Pèlerinage diocésain 2025',
        images: [
            { src: 'https://placehold.co/800x600/B32424/FAF7F0?text=Pèle+1', alt: 'Départ pèlerinage', legende: 'Départ du pèlerinage' },
            { src: 'https://placehold.co/800x600/8B1E1E/FAF7F0?text=Pèle+2', alt: 'Marche', legende: 'La marche des pèlerins' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Pèle+3', alt: 'Célébration', legende: 'Célébration eucharistique' },
            { src: 'https://placehold.co/800x600/2E2E2E/FAF7F0?text=Pèle+4', alt: 'Groupe paroisse', legende: 'Groupe de la paroisse' },
            { src: 'https://placehold.co/800x600/B32424/E8C97A?text=Pèle+5', alt: 'Prière collective', legende: 'Prière collective' }
        ]
    },
    4: {
        titre: 'Baptêmes et Confirmations 2024',
        images: [
            { src: 'https://placehold.co/800x600/2E2E2E/FAF7F0?text=Sacr+1', alt: 'Baptême', legende: 'Cérémonie du baptême' },
            { src: 'https://placehold.co/800x600/8B1E1E/FAF7F0?text=Sacr+2', alt: 'Confirmation', legende: 'Sacrement de la confirmation' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Sacr+3', alt: 'Famille', legende: 'Les familles' },
            { src: 'https://placehold.co/800x600/B32424/FAF7F0?text=Sacr+4', alt: 'Imposition des mains', legende: 'Imposition des mains' }
        ]
    },
    5: {
        titre: 'Actions caritatives 2024',
        images: [
            { src: 'https://placehold.co/800x600/8B1E1E/E8C97A?text=Cari+1', alt: 'Distribution', legende: 'Distribution de vivres' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Cari+2', alt: 'Bénévoles', legende: 'Les bénévoles de la paroisse' },
            { src: 'https://placehold.co/800x600/B32424/FAF7F0?text=Cari+3', alt: 'Familles', legende: 'Familles bénéficiaires' },
            { src: 'https://placehold.co/800x600/2E2E2E/E8C97A?text=Cari+4', alt: 'Préparation', legende: 'Préparation des colis' }
        ]
    },
    6: {
        titre: 'Fête de l\'Assomption 2024',
        images: [
            { src: 'https://placehold.co/800x600/D6A84F/8B1E1E?text=Fête+1', alt: 'Procession', legende: 'Grande procession mariale' },
            { src: 'https://placehold.co/800x600/8B1E1E/E8C97A?text=Fête+2', alt: 'Messe solennelle', legende: 'Messe solennelle du 15 août' },
            { src: 'https://placehold.co/800x600/D6A84F/FAF7F0?text=Fête+3', alt: 'Décoration', legende: 'Décoration de l\'église' },
            { src: 'https://placehold.co/800x600/B32424/E8C97A?text=Fête+4', alt: 'Animation', legende: 'Animations culturelles' },
            { src: 'https://placehold.co/800x600/2E2E2E/FAF7F0?text=Fête+5', alt: 'Repas', legende: 'Repas communautaire' },
            { src: 'https://placehold.co/800x600/8B1E1E/FAF7F0?text=Fête+6', alt: 'Groupe', legende: 'Photo de groupe' }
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
