/* ============================================================
   ACTUALITE-DETAIL.JS — Paroisse Saint Charles Borromée
   Affiche une actualité à partir de son identifiant (?id=...)
   en lisant data/actualites.json.

   Le contenu rédactionnel complet est stocké dans le champ
   « contenu » du fichier JSON. Tant que ce champ est vide, la
   page affiche le résumé et un avis de publication : aucun texte
   n'est inventé côté navigateur.
   ============================================================ */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        var zone = document.querySelector('#article');
        if (!zone) return;

        var parametres = new URLSearchParams(window.location.search);
        var identifiant = parametres.get('id');

        if (typeof window.fetch !== 'function') {
            afficherIndisponible(zone);
            return;
        }

        fetch('data/actualites.json?v=' + Date.now(), { cache: 'no-store' })
            .then(function (reponse) {
                if (!reponse.ok) throw new Error('HTTP ' + reponse.status);
                return reponse.json();
            })
            .then(function (donnees) {
                var articles = (donnees && Array.isArray(donnees.articles))
                    ? donnees.articles
                    : [];

                if (!identifiant) {
                    afficherListe(zone, articles);
                    return;
                }

                var article = articles.find(function (a) {
                    return a.id === identifiant;
                });

                if (!article) {
                    afficherIntrouvable(zone);
                    return;
                }

                afficherArticle(zone, article, articles);
            })
            .catch(function (erreur) {
                console.warn('Actualités indisponibles :', erreur);
                afficherIndisponible(zone);
            });
    });

    /* ============================================
       1. AFFICHAGE D'UN ARTICLE
       ============================================ */

    function afficherArticle(zone, article, articles) {
        // Titre de la page et métadonnées
        document.title = article.titre +
            ' — Paroisse Saint Charles Borromée Ambatomena';

        var meta = document.querySelector('meta[name="description"]');
        if (meta) {
            meta.setAttribute('content', tronquer(article.resume || article.titre, 160));
        }

        var titreBanniere = document.querySelector('#titre-banniere');
        if (titreBanniere) titreBanniere.textContent = article.categorie_label || 'Actualité';

        var filCategorie = document.querySelector('#fil-categorie');
        if (filCategorie) filCategorie.textContent = article.categorie_label || 'Actualité';

        // URL canonique et métadonnées de partage pour chaque article
        var adresse = 'https://saintcharlesambatomena.org/actualite-detail.html?id=' +
            encodeURIComponent(article.id);

        var canonique = document.querySelector('link[rel="canonical"]');
        if (canonique) canonique.setAttribute('href', adresse);

        var ogUrl = document.querySelector('meta[property="og:url"]');
        if (ogUrl) ogUrl.setAttribute('content', adresse);

        var ogTitre = document.querySelector('meta[property="og:title"]');
        if (ogTitre) ogTitre.setAttribute('content', article.titre);

        var ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) ogDescription.setAttribute('content', tronquer(article.resume || article.titre, 180));

        if (article.image) {
            var ogImage = document.querySelector('meta[property="og:image"]');
            if (ogImage) {
                ogImage.setAttribute('content', 'https://saintcharlesambatomena.org/' + article.image);
            }
        }

        var contenuHTML = '';

        if (Array.isArray(article.contenu) && article.contenu.length > 0) {
            contenuHTML = '<div class="article-corps">' +
                article.contenu.map(function (bloc) {
                    if (typeof bloc === 'string') {
                        return '<p>' + echapper(bloc) + '</p>';
                    }
                    if (bloc && bloc.titre) {
                        return '<h2>' + echapper(bloc.titre) + '</h2>';
                    }
                    if (bloc && bloc.texte) {
                        return '<p>' + echapper(bloc.texte) + '</p>';
                    }
                    return '';
                }).join('') +
            '</div>';
        } else {
            contenuHTML =
                '<div class="article-avis">' +
                    '<i class="fas fa-pen-nib" aria-hidden="true"></i>' +
                    '<div>' +
                        '<strong>Le récit complet sera publié prochainement.</strong><br>' +
                        'Voici l\'essentiel de cette actualité. Pour plus de détails, ' +
                        'contactez le secrétariat de la paroisse.' +
                    '</div>' +
                '</div>';
        }

        var autres = articles.filter(function (a) {
            return a.id !== article.id;
        }).slice(0, 3);

        var partage = 'https://wa.me/?text=' +
            encodeURIComponent(article.titre + ' — ' + window.location.href);

        zone.innerHTML =
            '<div class="article-meta">' +
                '<span class="article-categorie">' +
                    echapper(article.categorie_label || 'Actualité') +
                '</span>' +
                '<span class="article-date">' +
                    '<i class="fas fa-calendar-alt" aria-hidden="true"></i>' +
                    echapper(article.date_label || article.date || '') +
                '</span>' +
            '</div>' +

            '<h1 class="article-titre">' + echapper(article.titre) + '</h1>' +

            (article.image
                ? '<img class="article-image" src="' + echapper(article.image) + '" ' +
                  'alt="' + echapper(article.image_alt || article.titre) + '" loading="eager" />'
                : '') +

            (texteNonVide(article.resume)
                ? '<p class="article-chapeau">' + echapper(article.resume) + '</p>'
                : '') +

            contenuHTML +

            '<div class="article-partage">' +
                '<span>Partager :</span>' +
                '<a href="' + echapper(partage) + '" target="_blank" rel="noopener noreferrer">' +
                    '<i class="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp' +
                '</a>' +
                '<a href="https://www.facebook.com/sharer/sharer.php?u=' +
                    encodeURIComponent(window.location.href) + '" target="_blank" ' +
                    'rel="noopener noreferrer">' +
                    '<i class="fab fa-facebook-f" aria-hidden="true"></i> Facebook' +
                '</a>' +
                '<a href="mailto:?subject=' + encodeURIComponent(article.titre) +
                    '&amp;body=' + encodeURIComponent(window.location.href) + '">' +
                    '<i class="fas fa-envelope" aria-hidden="true"></i> E-mail' +
                '</a>' +
            '</div>' +

            (autres.length > 0
                ? '<div class="article-autres">' +
                    '<h2>Autres actualités</h2>' +
                    '<ul>' +
                        autres.map(function (a) {
                            return '<li><a href="actualite-detail.html?id=' +
                                encodeURIComponent(a.id) + '">' +
                                echapper(a.titre) +
                                '<small>' + echapper(a.date_label || '') + '</small>' +
                            '</a></li>';
                        }).join('') +
                    '</ul>' +
                  '</div>'
                : '') +

            '<a class="article-retour" href="actualites.html">' +
                '<i class="fas fa-arrow-left" aria-hidden="true"></i> Toutes les actualités' +
            '</a>';
    }

    /* ============================================
       2. LISTE (accès sans identifiant)
       ============================================ */

    function afficherListe(zone, articles) {
        if (articles.length === 0) {
            afficherIntrouvable(zone);
            return;
        }

        zone.innerHTML =
            '<div class="article-etat">' +
                '<h2>Les actualités de la paroisse</h2>' +
                '<p>Choisissez une actualité pour la lire en entier.</p>' +
            '</div>' +
            '<ul class="liste-actualites">' +
                articles.map(function (a) {
                    return '<li><a href="actualite-detail.html?id=' +
                        encodeURIComponent(a.id) + '">' +
                        '<span>' + echapper(a.titre) + '</span>' +
                        '<small>' + echapper(a.date_label || '') + '</small>' +
                    '</a></li>';
                }).join('') +
            '</ul>' +
            '<a class="article-retour" href="actualites.html">' +
                '<i class="fas fa-arrow-left" aria-hidden="true"></i> Toutes les actualités' +
            '</a>';
    }

    /* ============================================
       3. INDISPONIBLE / INTROUVABLE
       ============================================ */

    function afficherIndisponible(zone) {
        zone.innerHTML =
            '<div class="article-etat">' +
                '<h2>Actualité momentanément indisponible</h2>' +
                '<p>Le fichier des actualités n\'a pas pu être chargé. ' +
                'Consultez la liste complète pour retrouver cet article.</p>' +
                '<p><a class="btn btn-primaire" href="actualites.html">' +
                    '<i class="fas fa-newspaper" aria-hidden="true"></i> ' +
                    'Toutes les actualités</a></p>' +
            '</div>';
    }

    function afficherIntrouvable(zone) {
        zone.innerHTML =
            '<div class="article-etat">' +
                '<h2>Actualité introuvable</h2>' +
                '<p>Cet article n\'existe pas ou n\'est plus disponible. ' +
                'La liste des actualités reste accessible.</p>' +
                '<p><a class="btn btn-primaire" href="actualites.html">' +
                    '<i class="fas fa-newspaper" aria-hidden="true"></i> ' +
                    'Voir les actualités</a></p>' +
            '</div>';
    }

    /* ============================================
       4. UTILITAIRES
       ============================================ */

    function texteNonVide(texte) {
        return typeof texte === 'string' && texte.trim() !== '';
    }

    function tronquer(texte, longueur) {
        var valeur = String(texte || '').replace(/\s+/g, ' ').trim();
        return valeur.length > longueur
            ? valeur.slice(0, longueur - 1).trim() + '…'
            : valeur;
    }

    function echapper(texte) {
        return String(texte === null || texte === undefined ? '' : texte)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
})();
