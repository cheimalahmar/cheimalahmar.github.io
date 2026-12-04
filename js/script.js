/* =========================================================
   Portfolio - Cheima Lahmar
   Script commun à toutes les pages.

   Le fichier est chargé avec defer dans le <head>,
   donc le HTML est déjà prêt quand on lance run().

   1. Garder les choix (mode sombre, langue)
   2. Mode sombre
   3. Titres qui font la vague
   4. Apparition au défilement
   5. Cartes de projets qui s'empilent
   6. Terminal
   7. Échelle à droite
   8. Lumière sur les langages
   9. Panneau du CV
   10. Menu sur téléphone
   11. Bouton retour en haut
   12. Formulaire de contact
   13. Bouton FR / EN
   14. Rideau d'ouverture (accueil)
   15. Carrousels d'images (pages projets)
   ========================================================= */

run();

function run() {

  const html = document.documentElement;


  /* ---------- 1. Garder les choix ---------- */
  // sessionStorage garde le choix pendant la visite (changement de page),
  // puis l'oublie : à la prochaine visite, le site revient en clair et en français
  function lire(cle) {
    try {
      return sessionStorage.getItem(cle);
    } catch (erreur) {
      return null;
    }
  }

  function ecrire(cle, valeur) {
    try {
      sessionStorage.setItem(cle, valeur);
    } catch (erreur) {
      // si le navigateur bloque, on ne garde pas le choix
    }
  }


  /* ---------- 2. Mode sombre ---------- */
  // la classe "sombre" sur <html> change les couleurs dans le CSS
  if (lire("theme") === "sombre") {
    html.classList.add("sombre");
  }

  document.getElementById("btn-theme").addEventListener("click", changerTheme, false);

  function changerTheme() {
    html.classList.toggle("sombre");
    if (html.classList.contains("sombre")) {
      ecrire("theme", "sombre");
    } else {
      ecrire("theme", "clair");
    }
  }


  /* ---------- 3. Titres qui font la vague ---------- */
  // on met chaque lettre dans un <span> pour pouvoir la faire sauter
  function decouper(titre) {
    const mot = titre.textContent;
    titre.setAttribute("aria-label", mot);
    titre.innerHTML = "";

    for (let i = 0; i < mot.length; i++) {
      let span = document.createElement("span");
      span.className = "lettre";
      span.setAttribute("aria-hidden", "true");
      span.appendChild(document.createTextNode(mot[i]));
      span.addEventListener("mouseenter", sauter, false);
      span.addEventListener("animationend", finSaut, false);
      titre.appendChild(span);
    }
  }

  // la lettre survolée saute, ses voisines sautent un peu moins
  function sauter() {
    faireSauter(this.previousElementSibling, "saute-petit");
    faireSauter(this, "saute");
    faireSauter(this.nextElementSibling, "saute-petit");
  }

  function faireSauter(lettre, classe) {
    if (lettre) {
      lettre.classList.add(classe);
    }
  }

  // on enlève la classe à la fin pour pouvoir rejouer l'animation
  function finSaut() {
    this.classList.remove("saute", "saute-petit");
  }

  let vagues = document.querySelectorAll(".vague");
  for (let i = 0; i < vagues.length; i++) {
    decouper(vagues[i]);
  }


  /* ---------- 4. Apparition au défilement ---------- */
  // au départ les éléments sont cachés, ils apparaissent quand ils arrivent à l'écran
  let aMontrer = document.querySelectorAll(".titre-partie, .intro h2, .langage, .domaine, .case, .etape, .pastilles span, .langues li, .histoire, .carte-cv, .blocs > div, .projet-image img");

  for (let i = 0; i < aMontrer.length; i++) {
    aMontrer[i].classList.add("montre", "cache");
  }

  function montrer() {
    let limite = window.innerHeight * 0.88;
    for (let i = 0; i < aMontrer.length; i++) {
      if (aMontrer[i].getBoundingClientRect().top < limite) {
        aMontrer[i].classList.remove("cache");
      }
    }
  }
  window.addEventListener("scroll", montrer, false);
  montrer();


  /* ---------- 5. Cartes de projets qui s'empilent ---------- */
  // quand une carte passe par-dessus, celle du dessous rapetisse et s'assombrit
  let dossiers = document.querySelectorAll(".dossier");

  function empiler() {
    if (window.innerWidth <= 920) {
      return;
    }
    for (let i = 0; i < dossiers.length - 1; i++) {
      let carte = dossiers[i];
      let suivante = dossiers[i + 1];

      // avance va de 0 (loin) à 1 (la carte suivante recouvre)
      let ecart = suivante.getBoundingClientRect().top - carte.getBoundingClientRect().top;
      let avance = 1 - ecart / window.innerHeight;
      avance = Math.min(1, Math.max(0, avance));

      carte.style.transform = "scale(" + (1 - avance * 0.06) + ")";
      carte.style.filter = "brightness(" + (1 - avance * 0.3) + ")";
    }
  }
  window.addEventListener("scroll", empiler, false);


  /* ---------- 6. Terminal ---------- */
  // écrit un texte lettre par lettre, puis lance la fonction "ensuite"
  function taper(element, texte, ensuite) {
    let i = 0;
    element.textContent = "";
    lettreSuivante();

    function lettreSuivante() {
      i++;
      element.textContent = texte.slice(0, i);
      if (i < texte.length) {
        setTimeout(lettreSuivante, 40);
      } else if (ensuite) {
        setTimeout(ensuite, 200);
      }
    }
  }

  let commandesLs = document.querySelectorAll(".commande[data-tape]");
  for (let i = 0; i < commandesLs.length; i++) {
    commandesLs[i].textContent = "ls";
  }

  let fichiers = document.querySelectorAll(".fichier");
  for (let i = 0; i < fichiers.length; i++) {
    fichiers[i].addEventListener("click", lireReadme, false);
  }

  // clic sur un projet : "cat …/README.md" s'écrit, puis le README s'affiche sous la ligne
  function lireReadme() {
    const fichier = this;
    const liste = fichier.parentNode;
    const contenu = liste.parentNode;
    const terminal = contenu.parentNode;
    const nom = fichier.getAttribute("data-projet");
    const cat = terminal.querySelector(".commande.cat");
    const readme = terminal.querySelector("[data-readme='" + nom + "']");

    let lignes = terminal.querySelectorAll(".fichier");
    for (let i = 0; i < lignes.length; i++) {
      lignes[i].classList.remove("choisi", "indice");
    }
    fichier.classList.add("choisi");
    let readmes = terminal.querySelectorAll(".readme");
    for (let i = 0; i < readmes.length; i++) {
      readmes[i].hidden = true;
    }

    // on déplace la commande et le README juste après la ligne cliquée
    liste.insertBefore(cat, fichier.nextSibling);
    liste.insertBefore(readme, cat.nextSibling);

    cat.hidden = false;
    taper(cat, "cat " + nom + "/README.md", afficherReadme);

    function afficherReadme() {
      readme.hidden = false;
      // si le README sort du terminal, on fait défiler le terminal
      let depasse = readme.getBoundingClientRect().bottom - contenu.getBoundingClientRect().bottom;
      if (depasse > 0) {
        contenu.scrollTo(0, contenu.scrollTop + depasse + 16);
      }
    }
  }


  /* ---------- 7. Échelle à droite ---------- */
  // un bouton par partie de la page (attribut data-etape)
  let parties = document.querySelectorAll("[data-etape]");
  let echelle = document.createElement("nav");
  echelle.className = "echelle";
  echelle.setAttribute("aria-label", "Parties de la page");

  for (let i = 0; i < parties.length; i++) {
    let bouton = document.createElement("button");
    let nomPartie = document.createElement("span");
    nomPartie.setAttribute("data-en", parties[i].getAttribute("data-etape-en"));
    nomPartie.appendChild(document.createTextNode(parties[i].getAttribute("data-etape")));
    bouton.appendChild(nomPartie);
    bouton.appendChild(document.createElement("i"));
    bouton.setAttribute("data-numero", i);
    bouton.addEventListener("click", allerPartie, false);
    echelle.appendChild(bouton);
  }
  document.body.appendChild(echelle);

  function allerPartie() {
    let partie = parties[Number(this.getAttribute("data-numero"))];
    window.scrollTo(0, partie.getBoundingClientRect().top + window.scrollY);
  }

  // le rond de la partie qu'on regarde est rempli
  function suivreEchelle() {
    let milieu = window.innerHeight / 2;
    let boutons = echelle.querySelectorAll("button");
    let actuelle = 0;

    // on garde la dernière partie qui passe au milieu (à cause des cartes empilées)
    for (let i = 0; i < parties.length; i++) {
      let zone = parties[i].getBoundingClientRect();
      if (zone.top <= milieu && zone.bottom >= milieu) {
        actuelle = i;
      }
    }

    for (let i = 0; i < boutons.length; i++) {
      boutons[i].classList.toggle("actif", i === actuelle);
    }

    // sur une partie bordeaux, l'échelle passe en clair
    if (parties.length > 0) {
      echelle.classList.toggle("sur-fonce", parties[actuelle].classList.contains("bordeaux"));
    }
  }
  window.addEventListener("scroll", suivreEchelle, false);
  suivreEchelle();


  /* ---------- 8. Lumière sur les langages ---------- */
  // on donne au CSS la position de la souris dans la case
  let casesLangage = document.querySelectorAll(".langage");
  for (let i = 0; i < casesLangage.length; i++) {
    casesLangage[i].addEventListener("mousemove", eclairer, false);
  }

  function eclairer(evt) {
    let zone = this.getBoundingClientRect();
    this.style.setProperty("--x", (evt.clientX - zone.left) + "px");
    this.style.setProperty("--y", (evt.clientY - zone.top) + "px");
  }


  /* ---------- 9. Panneau du CV ---------- */
  // seulement sur la page À propos
  const boutonCv = document.getElementById("ouvrir-cv");
  const panneauCv = document.getElementById("panneau-cv");

  if (boutonCv && panneauCv) {
    boutonCv.addEventListener("click", ouvrirCv, false);
    document.getElementById("fermer-cv").addEventListener("click", fermerCv, false);
    document.getElementById("fermer-fond").addEventListener("click", fermerCv, false);
    document.addEventListener("keydown", toucheCv, false);
  }

  function ouvrirCv(evt) {
    evt.preventDefault();   // on ouvre le panneau au lieu du PDF
    panneauCv.hidden = false;
  }

  function fermerCv() {
    panneauCv.hidden = true;
  }

  function toucheCv(evt) {
    if (evt.key === "Escape") {
      fermerCv();
    }
  }


  /* ---------- 10. Menu sur téléphone ---------- */
  const boutonMenu = document.getElementById("btn-menu");
  boutonMenu.addEventListener("click", basculerMenu, false);

  function basculerMenu() {
    html.classList.toggle("menu-ouvert");
    boutonMenu.setAttribute("aria-expanded", html.classList.contains("menu-ouvert"));
  }

  // on referme le menu quand on clique sur un lien
  let liensMenu = document.querySelectorAll(".menu a");
  for (let i = 0; i < liensMenu.length; i++) {
    liensMenu[i].addEventListener("click", fermerMenu, false);
  }

  function fermerMenu() {
    html.classList.remove("menu-ouvert");
  }


  /* ---------- 11. Bouton retour en haut ---------- */
  // il apparaît après 800 pixels de défilement
  const boutonHaut = document.getElementById("haut");
  window.addEventListener("scroll", afficherHaut, false);

  function afficherHaut() {
    boutonHaut.classList.toggle("visible", window.scrollY > 800);
  }


  /* ---------- 12. Formulaire de contact ---------- */
  // fetch envoie le message à Formspree sans quitter la page
  const formulaire = document.getElementById("formulaire");
  formulaire.addEventListener("submit", envoyer, false);

  function envoyer(evt) {
    evt.preventDefault();

    const bouton = formulaire.querySelector("button");
    const retour = formulaire.querySelector(".retour-formulaire");

    bouton.disabled = true;   // évite d'envoyer deux fois
    retour.textContent = message("Envoi en cours…", "Sending…");

    fetch(formulaire.action, {
      method: "POST",
      body: new FormData(formulaire),
      headers: { "Accept": "application/json" }
    })
      .then(lireReponse)
      .catch(pasDeConnexion)
      .finally(reactiver);

    function lireReponse(reponse) {
      if (reponse.ok) {
        formulaire.reset();
        retour.textContent = message("Merci ! Votre message a bien été envoyé.", "Thank you! Your message has been sent.");
      } else {
        retour.textContent = message("Oups, une erreur est survenue. Réessayez.", "Oops, something went wrong. Please try again.");
      }
    }

    function pasDeConnexion() {
      retour.textContent = message("Pas de connexion. Réessayez.", "No connection. Please try again.");
    }

    function reactiver() {
      bouton.disabled = false;
    }
  }

  // renvoie le texte dans la langue de la page
  function message(francais, anglais) {
    if (html.lang === "en") {
      return anglais;
    }
    return francais;
  }


  /* ---------- 13. Bouton FR / EN ---------- */
  // le texte anglais est dans data-en, on garde le français dans data-fr
  function changerLangue(langue) {
    html.lang = langue;

    let aTraduire = document.querySelectorAll("[data-en]");
    for (let i = 0; i < aTraduire.length; i++) {
      let element = aTraduire[i];
      if (!element.getAttribute("data-fr")) {
        element.setAttribute("data-fr", element.innerHTML);
      }

      if (langue === "en") {
        element.innerHTML = element.getAttribute("data-en");
      } else {
        element.innerHTML = element.getAttribute("data-fr");
      }

      // les titres en vague doivent être redécoupés
      if (element.classList.contains("vague")) {
        decouper(element);
      }
    }

    ecrire("langue", langue);
  }

  document.getElementById("btn-langue").addEventListener("click", basculerLangue, false);

  function basculerLangue() {
    if (html.lang === "en") {
      changerLangue("fr");
    } else {
      changerLangue("en");
    }
  }

  if (lire("langue") === "en") {
    changerLangue("en");
  }


  /* ---------- 14. Rideau d'ouverture (accueil) ---------- */
  // une fois par visite : le nom s'écrit, puis le rideau remonte
  const rideau = document.getElementById("rideau");

  if (rideau) {
    let dejaVu = null;
    try {
      dejaVu = sessionStorage.getItem("rideau-vu");
    } catch (erreur) {
      dejaVu = null;
    }

    if (dejaVu) {
      document.body.classList.add("entree");
    } else {
      ouvrirRideau();
    }
  }

  function ouvrirRideau() {
    try {
      sessionStorage.setItem("rideau-vu", "oui");
    } catch (erreur) {
      // pas grave, le rideau reviendra
    }
    rideau.classList.add("visible");

    const nom = rideau.querySelector(".rideau-nom");
    const texte = nom.textContent;
    nom.innerHTML = "";
    for (let i = 0; i < texte.length; i++) {
      let span = document.createElement("span");
      span.className = "lettre";
      if (texte[i] === " ") {
        span.appendChild(document.createTextNode(" "));   // garde l'espace entre les mots
      } else {
        span.appendChild(document.createTextNode(texte[i]));
      }
      nom.appendChild(span);
    }

    // une lettre toutes les 60 ms
    let lettres = nom.querySelectorAll(".lettre");
    let rang = 0;
    let minuteur = setInterval(lettreVisible, 60);

    function lettreVisible() {
      lettres[rang].classList.add("visible");
      rang++;
      if (rang === lettres.length) {
        clearInterval(minuteur);
        setTimeout(leverRideau, 700);
      }
    }

    function leverRideau() {
      rideau.classList.add("ouvert");
      document.body.classList.add("entree");
    }

    // quand le rideau est remonté, on l'enlève de la page
    rideau.addEventListener("transitionend", enleverRideau, false);

    function enleverRideau(evt) {
      if (evt.target === rideau) {
        rideau.parentNode.removeChild(rideau);
      }
    }
  }


  /* ---------- 15. Carrousels d'images (pages projets) ---------- */
  // les images défilent seules ; pause, flèches, ou on les fait glisser à la souris
  let carrousels = document.querySelectorAll(".ecrans");
  for (let i = 0; i < carrousels.length; i++) {
    creerCarrousel(carrousels[i]);
  }

  function creerCarrousel(section) {
    const cadre = section.querySelector(".ecrans-cadre");
    const boutonPause = section.querySelector(".pause");
    const fleches = section.querySelectorAll("[data-sens]");
    let enPause = false;
    let survol = false;
    let depart = null;
    let bouge = false;

    setInterval(avancer, 20);

    // les images sont en double : à la moitié, on revient au début sans que ça se voie
    function avancer() {
      if (!enPause && !survol && depart === null) {
        let position = cadre.scrollLeft + 0.75;
        let moitie = cadre.scrollWidth / 2;
        if (position >= moitie) {
          position = position - moitie;
        }
        cadre.scrollTo(position, 0);
      }
    }

    function basculer() {
      enPause = !enPause;
      if (enPause) {
        boutonPause.textContent = "Lecture";
      } else {
        boutonPause.textContent = "Pause";
      }
      boutonPause.classList.toggle("arret", enPause);
    }
    boutonPause.addEventListener("click", basculer, false);

    // pause quand la souris est sur les images
    cadre.addEventListener("mouseenter", entrer, false);
    cadre.addEventListener("mouseleave", sortir, false);
    function entrer() { survol = true; }
    function sortir() { survol = false; }

    // flèches : on avance d'une image en 20 petits pas
    for (let i = 0; i < fleches.length; i++) {
      fleches[i].addEventListener("click", glisserUneImage, false);
    }

    function glisserUneImage() {
      let sens = Number(this.getAttribute("data-sens"));
      let pas = cadre.querySelector("figure").offsetWidth + 22;
      let etapes = 0;
      let minuteur = setInterval(petitPas, 15);

      function petitPas() {
        cadre.scrollTo(cadre.scrollLeft + sens * pas / 20, 0);
        etapes++;
        if (etapes === 20) {
          clearInterval(minuteur);
        }
      }
    }

    // glisser à la souris
    cadre.addEventListener("mousedown", attraper, false);
    window.addEventListener("mousemove", deplacer, false);
    window.addEventListener("mouseup", lacher, false);

    function attraper(evt) {
      depart = { x: evt.clientX, defilement: cadre.scrollLeft };
      bouge = false;
      cadre.classList.add("attrape");
    }

    function deplacer(evt) {
      if (depart === null) {
        return;
      }
      let ecart = evt.clientX - depart.x;
      if (Math.abs(ecart) > 4) {
        bouge = true;
      }
      cadre.scrollTo(depart.defilement - ecart, 0);
    }

    // un simple clic (sans glisser) met en pause ou relance
    function lacher() {
      if (depart !== null && !bouge) {
        basculer();
      }
      depart = null;
      cadre.classList.remove("attrape");
    }
  }
}
