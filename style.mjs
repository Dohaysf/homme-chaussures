// Utilisation : node style.mjs            (panier, connexion, inscription, composants)
//               node style.mjs app/admin  (un autre dossier)
import fs from "node:fs";
import path from "node:path";

const couleurs = {
  "#14241f": ["#81394B", "#5A1E2E", "#29211F", "#2A1B20", "#3E1521", "#E8B4B0"],
  "#7d4f2c": ["#652A3A", "#7A2D40", "#C4877E", "#A0783F"],
  "#f7f5f0": ["#FAF7F2", "#F7F1E8", "#FCF8F0", "#FBF5F0"],
  "#ece6da": ["#F5E9E6", "#F5F0EA", "#F1E7D6", "#EADFCB", "#F3E8D9"],
  "#e3dbcd": ["#EAE0D6", "#E3D3B4", "#D8C39A", "#E8D5CE"],
  "#c4a46a": ["#B99A61", "#B8975A"],
  "#5f615b": ["#84756E", "#95857D", "#A2948C", "#6B5A5C", "#8A7A7C", "#75645A", "#B0A29B"],
};

const remplacements = [
  // Classes abîmées par le changement de nom
  [/max-w-MH/g, "max-w-md"],
  [/rounded-b-MH rounded-t-full/g, "rounded-sm"],
  // Formes plus sobres
  [/rounded-(3xl|2xl)/g, "rounded-sm"],
  [/rounded-full(?=[^"`\n]*\bpx-[4-9])/g, "rounded-sm"],
  [/ italic\b/g, ""],
  // Textes adaptés aux chaussures
  [/Taille :/g, "Pointure :"],
  [/Taille \{/g, "Pointure {"],
  [/pièces préférées/g, "paires préférées"],
  [/les pièces qui vous/g, "les paires qui vous"],
  [/Un peu de douceur vous attend/g, "Votre panier est vide"],
];

const dossiers = process.argv.slice(2);
if (dossiers.length === 0) {
  dossiers.push("app/panier", "app/connexion", "app/inscription", "app/components","app/mes-commandes");
}

function traiter(dossier) {
  if (!fs.existsSync(dossier)) return;
  for (const entree of fs.readdirSync(dossier, { withFileTypes: true })) {
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) traiter(chemin);
    else if (chemin.endsWith(".tsx")) {
      const avant = fs.readFileSync(chemin, "utf8");
      let apres = avant;
      for (const [nouvelle, anciennes] of Object.entries(couleurs)) {
        for (const ancienne of anciennes) {
          apres = apres.replace(new RegExp(ancienne, "gi"), nouvelle);
        }
      }
      for (const [motif, valeur] of remplacements) apres = apres.replace(motif, valeur);
      if (apres !== avant) {
        fs.writeFileSync(chemin, apres, "utf8");
        console.log("Modifié :", chemin);
      }
    }
  }
}

dossiers.forEach(traiter);