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
