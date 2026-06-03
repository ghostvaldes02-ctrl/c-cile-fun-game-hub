// Éléments DOM
const musicJeu = document.getElementById("musicJeu");
const victoireSon = document.getElementById("victoireSon");
const musicDefaite = document.getElementById("musicDefaite");

// Pages
const niveauPage = document.getElementById("niveauPage");
const accueil = document.getElementById("accueil");
const jeu = document.getElementById("jeu");
const victoirePage = document.getElementById("victoirePage");
const defaitePage = document.getElementById("defaitePage");

// Éléments jeu
const scoreSpan = document.getElementById("score");
const tempsSpan = document.getElementById("temps");
const essaisSpan = document.getElementById("essais");
const resultatDiv = document.getElementById("resultat");
const nombreInput = document.getElementById("nombre");
const verifierBtn = document.getElementById("verifierBtn");
const niveauActuelSpan = document.getElementById("niveauActuel");

// Variables globales
let nombreSecret;
let essais = 2;
let score = 0;
let temps = 60;
let timer = null;
let maxNombre = 5;      // défaut facile
let niveau = "Facile";  // "Facile" ou "Difficile"
let enAttente = false;  // pour éviter clics multiples après victoire

// --- Initialisation des événements ---
document.getElementById("btnFacile").addEventListener("click", () => choisirNiveau("facile"));
document.getElementById("btnDifficile").addEventListener("click", () => choisirNiveau("difficile"));
document.getElementById("jouerBtn").addEventListener("click", commencerJeu);
document.getElementById("changerNiveauBtn").addEventListener("click", () => afficherNiveauPage());
document.getElementById("rejouerVictoireBtn").addEventListener("click", recommencerVictoire);
document.getElementById("accueilVictoireBtn").addEventListener("click", retourAccueil);
document.getElementById("rejouerDefaiteBtn").addEventListener("click", recommencerVictoire);
document.getElementById("accueilDefaiteBtn").addEventListener("click", retourAccueil);
verifierBtn.addEventListener("click", verifier);

// --- Gestion du clavier (touche Entrée) ---
nombreInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !enAttente) verifier();
});

// --- Fonctions d'écran ---
function afficherNiveauPage() {
  // Arrêter toute musique en cours
  musicJeu.pause();
  musicJeu.currentTime = 0;
  if (timer) clearInterval(timer);
  // Cacher toutes les pages
  accueil.style.display = "none";
  jeu.style.display = "none";
  victoirePage.style.display = "none";
  defaitePage.style.display = "none";
  niveauPage.style.display = "block";
}

function choisirNiveau(difficulte) {
  if (difficulte === "facile") {
    maxNombre = 5;
    niveau = "Facile";
  } else {
    maxNombre = 10;
    niveau = "Difficile";
  }
  // Réinitialiser le score
  score = 0;
  scoreSpan.innerText = "0";
  // Afficher accueil
  niveauPage.style.display = "none";
  accueil.style.display = "block";
}

function commencerJeu() {
  accueil.style.display = "none";
  jeu.style.display = "block";
  niveauActuelSpan.innerText = niveau;
  nombreInput.placeholder = `Entre 1 et ${maxNombre}`;
  // Lancer la partie (génération, musique, timer)
  recommencer();
}

function demarrerTemps() {
  if (timer) clearInterval(timer);
  temps = 60;
  tempsSpan.innerText = temps;
  timer = setInterval(() => {
    if (temps <= 1) {
      clearInterval(timer);
      if (!enAttente) afficherDefaite();
    } else {
      temps--;
      tempsSpan.innerText = temps;
    }
  }, 1000);
}

function verifier() {
  if (enAttente) return; // Bloque pendant animation victoire
  
  const proposition = Number(nombreInput.value);
  // Validation
  if (isNaN(proposition) || proposition < 1 || proposition > maxNombre) {
    resultatDiv.innerHTML = `❌ Entre un nombre entre 1 et ${maxNombre}`;
    nombreInput.value = "";
    nombreInput.focus();
    return;
  }
  
  if (proposition === nombreSecret) {
    // VICTOIRE
    enAttente = true;
    // Arrêter musique fond et jouer son victoire
    musicJeu.pause();
    victoireSon.currentTime = 0;
    victoireSon.play().catch(e => console.log("Son victoire bloqué"));
    clearInterval(timer);
    score++;
    scoreSpan.innerText = score;
    resultatDiv.innerHTML = "🏆 FÉLICITATIONS !!!";
    verifierBtn.disabled = true;
    
    setTimeout(() => {
      jeu.style.display = "none";
      victoirePage.style.display = "block";
      verifierBtn.disabled = false;
      enAttente = false;
    }, 1500);
  } 
  else {
    // Mauvaise réponse
    essais--;
    essaisSpan.innerText = essais;
    
    if (proposition < nombreSecret) {
      resultatDiv.innerHTML = "⬆️ Le nombre est plus grand";
    } else {
      resultatDiv.innerHTML = "⬇️ Le nombre est plus petit";
    }
    
    if (essais === 0) {
      afficherDefaite();
    } else {
      nombreInput.value = "";
      nombreInput.focus();
    }
  }
}

function afficherDefaite() {
  if (enAttente) return;
  enAttente = true;
  musicJeu.pause();
  musicDefaite.currentTime = 0;
  musicDefaite.play().catch(e => console.log("Son défaite bloqué"));
  clearInterval(timer);
  
  document.getElementById("nombreSecretTexte").innerHTML = `Le nombre secret était : ${nombreSecret}`;
  jeu.style.display = "none";
  defaitePage.style.display = "block";
  enAttente = false;
}

function recommencer() {
  enAttente = false;
  // Arrêter tous les sons sauf musique de fond
  victoireSon.pause();
  musicDefaite.pause();
  musicJeu.pause();
  musicJeu.currentTime = 0;
  // Jouer musique fond (autorisé car déclenché par clic utilisateur)
  musicJeu.play().catch(e => console.log("Musique bloquée"));
  
  // Génération nombre secret (sans console.log)
  nombreSecret = Math.floor(Math.random() * maxNombre) + 1;
  
  essais = 2;
  essaisSpan.innerText = essais;
  nombreInput.value = "";
  resultatDiv.innerHTML = "";
  nombreInput.focus();
  demarrerTemps();
}

function recommencerVictoire() {
  victoirePage.style.display = "none";
  defaitePage.style.display = "none";
  jeu.style.display = "block";
  recommencer();
}

function retourAccueil() {
  // Arrêter tous les sons
  musicJeu.pause();
  victoireSon.pause();
  musicDefaite.pause();
  if (timer) clearInterval(timer);
  // Cacher jeu, victoire, défaite
  jeu.style.display = "none";
  victoirePage.style.display = "none";
  defaitePage.style.display = "none";
  // Afficher accueil sans recharger la page
  accueil.style.display = "block";
  enAttente = false;
  // Réinitialiser le score si on revient à l'accueil (cohérent)
  // Mais le score reste visible dans l'écran accueil ? On le garde en mémoire.
  // Option: afficher score dans accueil ? Pas demandé, simple.
}
