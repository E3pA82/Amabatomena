/* Filtres de la page Actualités — extrait pour respecter la CSP (script-src 'self') */
document.addEventListener('DOMContentLoaded', function () {
    const filtres = document.querySelectorAll('.actu-filtre');
    const articles = document.querySelectorAll('#actualites-grille article');

    filtres.forEach(function (filtre) {
        filtre.addEventListener('click', function () {
            const categorie = this.getAttribute('data-categorie');

            filtres.forEach(function (f) { f.classList.remove('actif'); });
            this.classList.add('actif');

            articles.forEach(function (article) {
                const cat = article.getAttribute('data-categorie');

                if (categorie === 'tous' || cat === categorie) {
                    article.style.display = '';
                    article.classList.remove('visible');
                    requestAnimationFrame(function () {
                        article.classList.add('fade-in');
                        setTimeout(function () {
                            article.classList.add('visible');
                        }, 50);
                    });
                } else {
                    article.style.display = 'none';
                }
            });
        });
    });
});
