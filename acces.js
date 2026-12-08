// Accès au site Planning Événements — configuration Supabase et utilitaires partagés.
// La clé « publishable » est conçue pour être dans le navigateur : l'accès réel est
// protégé par les règles de sécurité (Row-Level Security) côté base de données.
const SUPABASE_URL = "https://jejuvdsqkqdwawjukgzj.supabase.co";
const SUPABASE_KEY = "sb_publishable_-eKhg31SdrBLV1qAlTMzAQ_UkxHlCBL";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Liste des centres (doit rester alignée avec la configuration de l'application).
const CENTRES = [
  { id: "lecourbe", nom: "Paris 15 – Lecourbe" },
  { id: "porte-de-chatillon", nom: "Paris – Porte de Châtillon" },
  { id: "gaite-montparnasse", nom: "Paris – Gaîté Montparnasse" },
  { id: "bercy", nom: "Paris – Bercy 2" },
  { id: "cergy", nom: "Cergy – Les 3 Fontaines" },
  { id: "montigny", nom: "Montigny-le-Bretonneux" },
  { id: "creteil", nom: "Créteil Soleil" },
  { id: "levallois", nom: "Levallois-Perret (bientôt)" },
  { id: "montmartre", nom: "Montmartre (bientôt)" },
  { id: "rueil", nom: "Rueil-Malmaison (bientôt)" },
  { id: "velizy", nom: "Vélizy 2 (bientôt)" },
];

function nomCentre(id) {
  const c = CENTRES.find((c) => c.id === id);
  return c ? c.nom : id;
}

// Icônes œil (ligne fine) et activation du bouton afficher/masquer le mot de passe.
const SVG_OEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const SVG_OEIL_BARRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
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
