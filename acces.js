// Accès au site Planning Événements — configuration Supabase et utilitaires partagés.
// La clé « publishable » est conçue pour être dans le navigateur : l'accès réel est
// protégé par les règles de sécurité (Row-Level Security) côté base de données.
const SUPABASE_URL = "https://jejuvdsqkqdwawjukgzj.supabase.co";
const SUPABASE_KEY = "sb_publishable_-eKhg31SdrBLV1qAlTMzAQ_UkxHlCBL";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Liste des centres (doit rester alignée avec la configuration de l'application).
const CENTRES = [
  { id: "lecourbe", nom: "Paris 15 – Lecourbe", marque: "smile" },
  { id: "porte-de-chatillon", nom: "Paris – Porte de Châtillon", marque: "smile" },
  { id: "gaite-montparnasse", nom: "Paris – Gaîté Montparnasse", marque: "smile" },
  { id: "bercy", nom: "Paris – Bercy 2", marque: "smile" },
  { id: "cergy", nom: "Cergy – Les 3 Fontaines", marque: "smile" },
  { id: "montigny", nom: "Montigny-le-Bretonneux", marque: "smile" },
  { id: "creteil", nom: "Créteil Soleil", marque: "smile" },
  { id: "levallois", nom: "Levallois-Perret (bientôt)", marque: "smile" },
  { id: "montmartre", nom: "Montmartre (bientôt)", marque: "smile" },
  { id: "rueil", nom: "Rueil-Malmaison (bientôt)", marque: "smile" },
  { id: "velizy", nom: "Vélizy 2 (bientôt)", marque: "smile" },
  { id: "laser-montparnasse", nom: "Laser World – Montparnasse", marque: "laser" },
  { id: "laser-defense", nom: "Laser World – La Défense (La Garenne)", marque: "laser" },
];

function nomCentre(id) {
  const c = CENTRES.find((c) => c.id === id);
  return c ? c.nom : id;
}

// Cases à cocher des centres, regroupées par marque (Smile World / Laser World).
// `coches` : ids déjà sélectionnés. `editable` : false => cases désactivées.
function casesCentres(coches = [], editable = true) {
  const dispo = CENTRES.filter((c) => !/bientôt/i.test(c.nom));
  const groupes = [
    { marque: "smile", titre: "Smile World" },
    { marque: "laser", titre: "Laser World" },
  ];
  return groupes
    .map((g) => {
      const liste = dispo.filter((c) => (c.marque || "smile") === g.marque);
      if (!liste.length) return "";
      const cases = liste
        .map((c) => {
          const ok = coches.includes(c.id);
          return `<label class="centre-case ${ok ? "coche" : ""}" data-marque="${c.marque || "smile"}"><input type="checkbox" value="${c.id}" ${ok ? "checked" : ""} ${editable ? "" : "disabled"}>${c.nom}</label>`;
        })
        .join("");
      return `<div class="centres-groupe" data-marque="${g.marque}"><span class="centres-titre">${g.titre}</span><div class="centres-cases">${cases}</div></div>`;
    })
    .join("");
}

// Sélecteur en deux temps pour la page de demande : on choisit d'abord une MARQUE
// (carte Smile World / Laser World), puis un menu déroulant animé révèle les centres
// de cette marque à cocher. Les cases restent des <input type=checkbox> dans #centres.
// `ouvrir` : déplie d'office les marques qui ont déjà des centres cochés.
function selecteurCentres(coches = [], { ouvrir = true } = {}) {
  const dispo = CENTRES.filter((c) => !/bientôt/i.test(c.nom));
  const groupes = [
    { marque: "smile", titre: "Smile World", acc: "#ffc31e" },
    { marque: "laser", titre: "Laser World", acc: "#70a7f9" },
  ];
  const blocs = groupes
    .map((g) => {
      const liste = dispo.filter((c) => (c.marque || "smile") === g.marque);
      if (!liste.length) return "";
      const n = liste.filter((c) => coches.includes(c.id)).length;
      const cases = liste
        .map((c) => {
          const ok = coches.includes(c.id);
          return `<label class="centre-opt ${ok ? "coche" : ""}"><input type="checkbox" value="${c.id}" ${ok ? "checked" : ""}><span class="co-nom">${c.nom}</span></label>`;
        })
        .join("");
      const ouvert = n > 0 && ouvrir;
      return `<div class="marque-bloc ${n ? "rempli" : ""} ${ouvert ? "ouvert" : ""}" data-m="${g.marque}" style="--acc:${g.acc}">
        <button type="button" class="marque-carte" aria-expanded="${ouvert ? "true" : "false"}">
          <span class="marque-pastille"></span>
          <span class="marque-nom">${g.titre}</span>
          <span class="marque-badge" ${n ? "" : "hidden"}>${n}</span>
          <span class="marque-chevron" aria-hidden="true"></span>
        </button>
        <div class="marque-centres"><div class="marque-centres-in">${cases}</div></div>
      </div>`;
    })
    .join("");
  return `<div class="marques">${blocs}</div>`;
}

// Branche le sélecteur de marques/centres sur un conteneur (#centres) : ouverture/
// fermeture animée des marques et mise à jour des badges au cochage.
function brancherSelecteurCentres(hote) {
  const majBadge = (bloc) => {
    const n = bloc.querySelectorAll('input:checked').length;
    const badge = bloc.querySelector('.marque-badge');
    badge.textContent = n;
    badge.hidden = n === 0;
    bloc.classList.toggle('rempli', n > 0);
  };
  hote.addEventListener('click', (e) => {
    const carte = e.target.closest('.marque-carte');
    if (!carte) return;
    const bloc = carte.closest('.marque-bloc');
    const ouvert = bloc.classList.toggle('ouvert');
    carte.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  });
  hote.addEventListener('change', (e) => {
    const opt = e.target.closest('.centre-opt');
    if (!opt) return;
    opt.classList.toggle('coche', e.target.checked);
    majBadge(opt.closest('.marque-bloc'));
  });
}

// Icônes œil (ligne fine) et activation du bouton afficher/masquer le mot de passe.
const SVG_OEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const SVG_OEIL_BARRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
// ── Marque active (Smile World / Laser World) : charte graphique + logo ──
const MARQUES = {
  smile: { nom: "Smile", lettre: "S", icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>' },
  laser: { nom: "Laser", lettre: "L", icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>' },
};
function marqueActuelle() {
  try { return localStorage.getItem("pe_marque") === "laser" ? "laser" : "smile"; } catch (e) { return "smile"; }
}
function logoHTML(m) {
  return '<img src="logo-' + m + '.png" alt="' + MARQUES[m].nom + ' World" class="logo-img">';
}
function appliquerMarque(m) {
  document.body.dataset.marque = m;
  try { localStorage.setItem("pe_marque", m); } catch (e) {}
  document.querySelectorAll(".logo-marque").forEach((el) => { el.innerHTML = logoHTML(m); });
  document.querySelectorAll(".bascule .cote").forEach((c) => c.classList.toggle("on", c.dataset.m === m));
  // Le curseur glissant porte le logo de la marque active (il change à chaque bascule).
  document.querySelectorAll(".bascule .logo-cur").forEach((img) => {
    img.src = "logo-" + m + ".png";
    img.alt = MARQUES[m].nom + " World";
  });
  document.dispatchEvent(new CustomEvent("marque", { detail: m }));
}
function activerBascule() {
  document.querySelectorAll(".bascule").forEach((b) => {
    b.innerHTML = '<div class="curseur"><img class="logo-cur" alt=""></div>'
      + '<span class="cote" data-m="smile">Smile</span>'
      + '<span class="cote" data-m="laser">Laser</span>';
    b.setAttribute("role", "switch"); b.tabIndex = 0;
    b.setAttribute("aria-label", "Basculer entre Smile World et Laser World");
    b.addEventListener("click", () => appliquerMarque(marqueActuelle() === "smile" ? "laser" : "smile"));
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } });
  });
  appliquerMarque(marqueActuelle());
}

function activerOeils() {
  document.querySelectorAll(".oeil").forEach((btn) => {
    btn.innerHTML = SVG_OEIL;
    btn.addEventListener("click", () => {
      const champ = document.getElementById(btn.dataset.cible);
      const visible = champ.type === "text";
      champ.type = visible ? "password" : "text";
      btn.innerHTML = visible ? SVG_OEIL : SVG_OEIL_BARRE;
      btn.setAttribute("aria-label", visible ? "Afficher le mot de passe" : "Masquer le mot de passe");
    });
  });
}

// Profil de l'utilisateur connecté (null si non connecté).
// Jauge de robustesse + vérification de la confirmation d'un nouveau mot de passe.
// Champs attendus : #mdp, #mdp2, #force-barre, #force-txt, #match-txt.
function forceMdp(mdp) {
  let s = 0;
  if (mdp.length >= 6) s++;
  if (mdp.length >= 10) s++;
  if (/[a-z]/.test(mdp) && /[A-Z]/.test(mdp)) s++;
  if (/\d/.test(mdp)) s++;
  if (/[^A-Za-z0-9]/.test(mdp)) s++;
  return Math.min(s, 4);
}
function activerJaugeMdp() {
  const q = (s) => document.querySelector(s);
  const NIVEAUX = [
    { t: 'Trop court', c: '#d64545', w: '15%' },
    { t: 'Faible', c: '#d64545', w: '33%' },
    { t: 'Moyen', c: '#e8902e', w: '55%' },
    { t: 'Bon', c: '#7cb342', w: '80%' },
    { t: 'Fort', c: '#2f7d4a', w: '100%' },
  ];
  const majForce = () => {
    const v = q('#mdp').value, barre = q('#force-barre'), txt = q('#force-txt');
    if (!v) { barre.style.width = '0'; txt.textContent = ''; return; }
    const n = NIVEAUX[forceMdp(v)];
    barre.style.width = n.w; barre.style.background = n.c;
    txt.textContent = 'Robustesse : ' + n.t; txt.style.color = n.c;
  };
  const majMatch = () => {
    const a = q('#mdp').value, b = q('#mdp2').value, txt = q('#match-txt');
    if (!b) { txt.textContent = ''; return; }
    const ok = a === b;
    txt.textContent = ok ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas';
    txt.style.color = ok ? '#2f7d4a' : '#d64545';
  };
  q('#mdp').addEventListener('input', () => { majForce(); majMatch(); });
  q('#mdp2').addEventListener('input', majMatch);
}

async function monProfil() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("profils").select("*").eq("id", user.id).maybeSingle();
  return data;
}

// L'accès est-il ouvert (validé et non expiré) ?
function accesOuvert(p) {
  return !!p && p.statut === "actif" &&
    (!p.acces_expire_le || new Date(p.acces_expire_le) > new Date());
}

async function deconnexion() {
  await sb.auth.signOut();
  location.href = "connexion.html";
}

// Formate une date ISO en JJ/MM/AAAA (vide si absente).
function dateFr(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// Jours restants avant expiration (null si pas d'expiration).
function joursRestants(iso) {
  if (!iso) return null;
  return Math.ceil((new Date(iso) - new Date()) / 86400000);
}
