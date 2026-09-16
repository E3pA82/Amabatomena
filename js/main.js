/* ============================================
   MAIN.JS — Paroisse Saint Charles Borromée
   Navigation, Header, Menu Mobile, Scroll
   ============================================ */

/* ============================================
   1. INITIALISATION
   ============================================ */

   document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initMenuMobile();
    initBoutonTop();
    initLiensActifs();
    initSmoothScroll();
});

/* ============================================
   2. HEADER — TRANSPARENT → BLANC AU SCROLL
   ============================================ */

function initHeader() {
    const header = document.querySelector('.header');

    if (!header) return;

    // Vérifier au chargement
    verifierScroll(header);

    // Écouter le scroll
    window.addEventListener('scroll', function () {
        verifierScroll(header);
    }, { passive: true });
}

function verifierScroll(header) {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

/* ============================================
   3. MENU MOBILE
   ============================================ */

function initMenuMobile() {
    const hamburger = document.querySelector('.menu-hamburger');
    const menuMobile = document.querySelector('.menu-mobile');
    const liensMobile = document.querySelectorAll('.menu-mobile .nav-lien');

    if (!hamburger || !menuMobile) return;

    // Ouvrir / fermer au clic sur hamburger
    hamburger.addEventListener('click', function () {
        const estOuvert = menuMobile.classList.contains('ouvert');

        if (estOuvert) {
            fermerMenuMobile(hamburger, menuMobile);
        } else {
            ouvrirMenuMobile(hamburger, menuMobile);
        }
    });

    // Fermer au clic sur un lien
    liensMobile.forEach(function (lien) {
        lien.addEventListener('click', function () {
            fermerMenuMobile(hamburger, menuMobile);
        });
    });

    // Fermer avec la touche Échap
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menuMobile.classList.contains('ouvert')) {
            fermerMenuMobile(hamburger, menuMobile);
        }
    });
}

function ouvrirMenuMobile(hamburger, menuMobile) {
    hamburger.classList.add('ouvert');
    menuMobile.classList.add('ouvert');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Fermer le menu');
}

function fermerMenuMobile(hamburger, menuMobile) {
    hamburger.classList.remove('ouvert');
    menuMobile.classList.remove('ouvert');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Ouvrir le menu');
}

/* ============================================
   4. BOUTON RETOUR EN HAUT
   ============================================ */

function initBoutonTop() {
    // Créer le bouton dynamiquement
    const bouton = document.createElement('button');
    bouton.className = 'btn-top';
    bouton.setAttribute('aria-label', 'Retour en haut de la page');
    bouton.innerHTML = '<i class="fas fa-chevron-up"></i>';
    document.body.appendChild(bouton);

    // Afficher / masquer selon le scroll
    window.addEventListener('scroll', function () {
        if (window.scrollY > 400) {
            bouton.classList.add('visible');
        } else {
            bouton.classList.remove('visible');
        }
    }, { passive: true });

    // Remonter en haut au clic
    bouton.addEventListener('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/* ============================================
   5. LIEN ACTIF DANS LA NAVIGATION
   ============================================ */

function initLiensActifs() {
    const pageCourante = window.location.pathname
        .split('/')
        .pop()
        .replace('.html', '');

    const liensNav = document.querySelectorAll('.nav-lien');

    liensNav.forEach(function (lien) {
        const href = lien.getAttribute('href') || '';
        const nomLien = href
            .split('/')
            .pop()
            .replace('.html', '');

        // Page d'accueil
        if (
            (pageCourante === '' || pageCourante === 'index') &&
            (nomLien === '' || nomLien === 'index')
        ) {
            lien.classList.add('actif');
            return;
        }

        // Autres pages
        if (nomLien && pageCourante && nomLien === pageCourante) {
            lien.classList.add('actif');
        }
    });
}

/* ============================================
   6. SMOOTH SCROLL SUR LES ANCRES
   ============================================ */

function initSmoothScroll() {
    const liensAncre = document.querySelectorAll('a[href^="#"]');

    liensAncre.forEach(function (lien) {
        lien.addEventListener('click', function (e) {
            const cible = document.querySelector(this.getAttribute('href'));

            if (!cible) return;

            e.preventDefault();

            const headerHauteur = document.querySelector('.header')
                ? document.querySelector('.header').offsetHeight
                : 0;

            const positionCible = cible.getBoundingClientRect().top
                + window.scrollY
                - headerHauteur
                - 20;

            window.scrollTo({
                top: positionCible,
                behavior: 'smooth'
            });
        });
    });
}

/* ============================================
   7. UTILITAIRES GLOBAUX
   ============================================ */

// Copier du texte dans le presse-papier
function copierTexte(texte, messageSucces) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(texte).then(function () {
            afficherToast(messageSucces || 'Copié !', 'succes');
        });
    } else {
        // Fallback pour anciens navigateurs
        const zone = document.createElement('textarea');
        zone.value = texte;
        zone.style.position = 'fixed';
        zone.style.left = '-9999px';
        document.body.appendChild(zone);
        zone.focus();
        zone.select();
        document.execCommand('copy');
        document.body.removeChild(zone);
        afficherToast(messageSucces || 'Copié !', 'succes');
    }
}

// Afficher un toast de notification
function afficherToast(message, type) {
    // Supprimer un toast existant
    const toastExistant = document.querySelector('.toast');
    if (toastExistant) {
        toastExistant.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    if (type) toast.classList.add(type);
    toast.textContent = message;
    document.body.appendChild(toast);

    // Déclencher l'animation
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            toast.classList.add('visible');
        });
    });

    // Masquer après 3 secondes
    setTimeout(function () {
        toast.classList.remove('visible');
        setTimeout(function () {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 400);
    }, 3000);
}

// Formater un montant en Ariary
function formaterAriary(montant) {
    return new Intl.NumberFormat('fr-MG', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(montant) + ' Ar';
}

// Formater une date
function formaterDate(dateString, langue) {
    const lang = langue || localStorage.getItem('langue') || 'fr';
    const locales = {
        fr: 'fr-FR',
        mg: 'fr-FR',
        en: 'en-US'
    };

    const options = {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    };

    return new Date(dateString).toLocaleDateString(
        locales[lang] || 'fr-FR',
        options
    );
}

// Valider un email
function validerEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
}

// Valider un téléphone (format Madagascar)
function validerTelephone(tel) {
    const nettoye = tel.replace(/[\s\-\.]/g, '');
    const regex = /^(\+261|0)(32|33|34|38)[0-9]{7}$/;
    return regex.test(nettoye);
}

// Tronquer un texte
function tronquer(texte, longueur) {
    if (!texte) return '';
    if (texte.length <= longueur) return texte;
    return texte.substring(0, longueur).trim() + '...';
}

// Exposer les utilitaires globalement
window.SCB = {
    copierTexte,
    afficherToast,
    formaterAriary,
    formaterDate,
    validerEmail,
    validerTelephone,
    tronquer
};