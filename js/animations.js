/* ============================================
   ANIMATIONS.JS — Paroisse Saint Charles Borromée
   Intersection Observer — Animations au scroll
   ============================================ */

/* ============================================
   1. INITIALISATION
   ============================================ */

   document.addEventListener('DOMContentLoaded', function () {
    initAnimationsScroll();
    initLignesAnimees();
    initCompteurs();
});

/* ============================================
   2. ANIMATIONS AU SCROLL
   ============================================ */

function initAnimationsScroll() {

    // Sélectionner tous les éléments animables
    const selecteurs = [
        '.fade-in',
        '.fade-in-left',
        '.fade-in-right',
        '.fade-in-haut',
        '.scale-in'
    ];

    const elements = document.querySelectorAll(selecteurs.join(', '));

    if (elements.length === 0) return;

    // Vérifier si les animations sont réduites
    const motionReduit = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (motionReduit) {
        // Rendre tout visible immédiatement
        elements.forEach(function (el) {
            el.classList.add('visible');
        });
        return;
    }

    // Créer l'observer
    const observer = new IntersectionObserver(
        function (entrees) {
            entrees.forEach(function (entree) {
                if (entree.isIntersecting) {
                    entree.target.classList.add('visible');
                    // Ne déclencher qu'une seule fois
                    observer.unobserve(entree.target);
                }
            });
        },
        {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        }
    );

    // Observer chaque élément
    elements.forEach(function (el) {
        observer.observe(el);
    });
}

/* ============================================
   3. LIGNES ANIMÉES (séparateurs)
   ============================================ */

function initLignesAnimees() {
    const lignes = document.querySelectorAll('.ligne-animee');

    if (lignes.length === 0) return;

    const observer = new IntersectionObserver(
        function (entrees) {
            entrees.forEach(function (entree) {
                if (entree.isIntersecting) {
                    entree.target.classList.add('visible');
                    observer.unobserve(entree.target);
                }
            });
        },
        { threshold: 0.5 }
    );

    lignes.forEach(function (ligne) {
        observer.observe(ligne);
    });
}

/* ============================================
   4. COMPTEURS ANIMÉS (chiffres)
   ============================================ */

function initCompteurs() {
    const compteurs = document.querySelectorAll('[data-compteur]');

    if (compteurs.length === 0) return;

    const observer = new IntersectionObserver(
        function (entrees) {
            entrees.forEach(function (entree) {
                if (entree.isIntersecting) {
                    animerCompteur(entree.target);
                    observer.unobserve(entree.target);
                }
            });
        },
        { threshold: 0.5 }
    );

    compteurs.forEach(function (compteur) {
        observer.observe(compteur);
    });
}

function animerCompteur(element) {
    const cible = parseInt(element.getAttribute('data-compteur'), 10);
    const duree = parseInt(element.getAttribute('data-duree') || '2000', 10);
    const debut = performance.now();
    const valeurDepart = 0;

    function mettreAJour(maintenant) {
        const elapsed = maintenant - debut;
        const progression = Math.min(elapsed / duree, 1);

        // Easing easeOutQuart
        const ease = 1 - Math.pow(1 - progression, 4);
        const valeurActuelle = Math.round(valeurDepart + (cible - valeurDepart) * ease);

        element.textContent = valeurActuelle.toLocaleString('fr-FR');

        if (progression < 1) {
            requestAnimationFrame(mettreAJour);
        } else {
            element.textContent = cible.toLocaleString('fr-FR');
        }
    }

    requestAnimationFrame(mettreAJour);
}

/* ============================================
   5. OBSERVATEUR DE SECTIONS (pour nav active)
   ============================================ */

function initObservateurSections() {
    const sections = document.querySelectorAll('section[id]');
    const liensNav = document.querySelectorAll('.nav-lien');

    if (sections.length === 0 || liensNav.length === 0) return;

    const observer = new IntersectionObserver(
        function (entrees) {
            entrees.forEach(function (entree) {
                if (entree.isIntersecting) {
                    const id = entree.target.getAttribute('id');

                    liensNav.forEach(function (lien) {
                        lien.classList.remove('actif');
                        if (lien.getAttribute('href') === '#' + id) {
                            lien.classList.add('actif');
                        }
                    });
                }
            });
        },
        {
            threshold: 0.4,
            rootMargin: '-80px 0px 0px 0px'
        }
    );

    sections.forEach(function (section) {
        observer.observe(section);
    });
}

/* ============================================
   6. PARALLAXE LÉGER SUR LE HERO
   ============================================ */

function initParallaxeHero() {
    const heroImage = document.querySelector('.hero-image');

    if (!heroImage) return;

    // Désactiver sur mobile (performance)
    if (window.innerWidth < 768) return;

    window.addEventListener('scroll', function () {
        const scrollY = window.scrollY;
        const vitesse = 0.4;
        heroImage.style.transform = 'translateY(' + (scrollY * vitesse) + 'px)';
    }, { passive: true });
}

/* ============================================
   7. ANIMATION D'ENTRÉE DES ÉLÉMENTS HERO
   ============================================ */

function initAnimationHero() {
    const croix = document.querySelector('.hero-croix');
    const titre = document.querySelector('.hero-titre');
    const lieu = document.querySelector('.hero-lieu');
    const description = document.querySelector('.hero-description');
    const boutons = document.querySelector('.hero-boutons');

    // Les animations hero sont gérées par les classes CSS
    // anim-hero-* avec des delays CSS
    // Cette fonction peut servir si on veut surcharger

    if (croix) croix.classList.add('anim-hero-croix');
    if (titre) titre.classList.add('anim-hero-titre');
    if (lieu) lieu.classList.add('anim-hero-lieu');
    if (description) description.classList.add('anim-hero-description');
    if (boutons) boutons.classList.add('anim-hero-boutons');
}

/* ============================================
   8. INITIALISATION COMPLÈTE
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    initAnimationHero();
    initParallaxeHero();

    // Lancer l'observateur de sections si on est
    // sur une page avec navigation par ancres
    if (document.querySelectorAll('section[id]').length > 0) {
        initObservateurSections();
    }
});