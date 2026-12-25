// Préqualification du 25 décembre 2026 : enquêtes de premier tour à offre large
// Elabe (12/12), Ifop-Fiducial (16/12) et Toluna-Harris (21/12).
const preselection = [
  26, // Marine Le Pen
  17, // Jean-Luc Mélenchon
  6,  // David Lisnard
  23, // Raphaël Glucksmann
  8,  // Édouard Philippe
  15  // Gabriel Attal
];

const refus = [];
const acceptables = [];
const pronostics = {};
const coalitions = {};
const alliancesDynamiques = {};
const optionsInstitutionnelles = {};
const coalitionsOuvertes = {};
const porositesTactiques = {};
const potentielsSecondTour = {};
const presidentsEvalues = [];
const niveauxInfluence = [
  "faible",
  "moyenne",
  "forte"
];
const poidsInfluence = {
  faible: 1,
  moyenne: 2,
  forte: 3
};
const influencesPolitiques =
  Object.fromEntries(
    candidats.map(candidat => [
      candidat.id,
      "moyenne"
    ])
  );

let presidentActif = null;
