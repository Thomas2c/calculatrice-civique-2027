function exporterConfiguration() {

  const configuration =
    construireConfiguration({
      inclurePreferences:
        true
    });

  const contenu =
    JSON.stringify(
      configuration,
      null,
      2
    );

  telechargerFichier(
    "simulateur-politique-2027-configuration.json",
    contenu,
    "application/json"
  );

  afficherMessageSauvegarde(
    "Configuration sauvegardée sur votre ordinateur."
  );

}

function construireConfiguration(
  options = {}
) {

  const inclurePreferences =
    options.inclurePreferences !== false;

  const configuration = {
    version: 1,
    sauvegardeLe:
      new Date().toISOString(),
    preselection:
      [...preselection],
    pronostics:
      { ...pronostics },
    coalitions:
      { ...coalitions },
    alliancesDynamiques:
      { ...alliancesDynamiques },
    optionsInstitutionnelles:
      { ...optionsInstitutionnelles },
    porositesTactiques:
      { ...porositesTactiques },
    potentielsSecondTour:
      { ...potentielsSecondTour },
    presidentsEvalues:
      [...presidentsEvalues],
    influencesPolitiques:
      { ...influencesPolitiques },
    presidentActif
  };

  if (inclurePreferences) {

    configuration.refus =
      [...refus];

    configuration.acceptables =
      [...acceptables];

  }

  return configuration;

}

function telechargerFichier(
  nom,
  contenu,
  type
) {

  const blob =
    new Blob(
      [contenu],
      {
        type
      }
    );

  const lien =
    document.createElement("a");

  lien.href =
    URL.createObjectURL(blob);

  lien.download =
    nom;

  lien.click();

  URL.revokeObjectURL(
    lien.href
  );

}

function importerConfigurationDepuisFichier(
  fichier
) {

  if (!fichier) {
    return;
  }

  const lecteur =
    new FileReader();

  lecteur.onload = () => {

    try {

      const configuration =
        JSON.parse(
          lecteur.result
        );

      appliquerConfiguration(
        configuration
      );

      afficherMessageSauvegarde(
        "Configuration chargée."
      );

    } catch (erreur) {

      afficherMessageSauvegarde(
        "Impossible de charger ce fichier de configuration."
      );

    }

  };

  lecteur.readAsText(
    fichier
  );

}

function appliquerConfiguration(
  configuration,
  options = {}
) {

  const mettreAJourApres =
    options.mettreAJourApres !== false;

  // Les anciens fichiers et liens peuvent contenir des candidats retirés.
  // Ne jamais réattribuer leur identifiant à une autre personnalité.
  const idsValides = new Set(candidats.map(c => c.id));
  const filtrerIds = valeurs => Array.isArray(valeurs)
    ? [...new Set(valeurs.filter(id => idsValides.has(id)))]
    : [];
  const filtrerCles = (valeurs, paire = false) => Object.fromEntries(
    Object.entries(valeurs || {}).filter(([cle]) => {
      const [id, autreId] = cle.split("-").map(Number);
      return idsValides.has(id) && (!paire || idsValides.has(autreId));
    })
  );
  configuration = {
    ...configuration,
    preselection: filtrerIds(configuration.preselection),
    refus: filtrerIds(configuration.refus),
    acceptables: filtrerIds(configuration.acceptables),
    presidentsEvalues: filtrerIds(configuration.presidentsEvalues),
    pronostics: Object.fromEntries(Object.entries(filtrerCles(configuration.pronostics, true))
      .filter(([, id]) => idsValides.has(id))),
    coalitions: filtrerCles(configuration.coalitions, true),
    alliancesDynamiques: filtrerCles(configuration.alliancesDynamiques, true),
    optionsInstitutionnelles: filtrerCles(configuration.optionsInstitutionnelles),
    porositesTactiques: filtrerCles(configuration.porositesTactiques, true),
    potentielsSecondTour: filtrerCles(configuration.potentielsSecondTour),
    influencesPolitiques: {
      ...Object.fromEntries(candidats.map(c => [c.id, "moyenne"])),
      ...filtrerCles(configuration.influencesPolitiques)
    },
    presidentActif: idsValides.has(configuration.presidentActif) ? configuration.presidentActif : null
  };

  remplacerTableau(
    preselection,
    configuration.preselection
  );

  remplacerTableau(
    refus,
    configuration.refus || []
  );

  remplacerTableau(
    acceptables,
    configuration.acceptables || []
  );

  remplacerTableau(
    presidentsEvalues,
    configuration.presidentsEvalues
  );

  remplacerObjet(
    pronostics,
    configuration.pronostics
  );

  remplacerObjet(
    coalitions,
    configuration.coalitions
  );

  remplacerObjet(
    alliancesDynamiques,
    configuration.alliancesDynamiques
  );

  remplacerObjet(
    optionsInstitutionnelles,
    configuration.optionsInstitutionnelles
  );

  remplacerObjet(
    porositesTactiques,
    configuration.porositesTactiques
  );

  remplacerObjet(
    potentielsSecondTour,
    configuration.potentielsSecondTour
  );

  remplacerObjet(
    influencesPolitiques,
    configuration.influencesPolitiques
  );

  presidentActif =
    configuration.presidentActif ?? null;

  if (mettreAJourApres) {

    mettreAJour();

  }

}

function remplacerTableau(
  cible,
  valeurs
) {

  cible.splice(
    0,
    cible.length,
    ...(
      Array.isArray(valeurs)
        ? valeurs
        : []
    )
  );

}

function remplacerObjet(
  cible,
  valeurs
) {

  Object.keys(cible).forEach(
    cle => {

      delete cible[cle];

    }
  );

  Object.assign(
    cible,
    valeurs || {}
  );

}

function afficherMessageSauvegarde(
  message
) {

  const element =
    document.getElementById(
      "message-sauvegarde"
    );

  if (!element) {
    return;
  }

  element.innerText =
    message;

}

function initialiserSauvegarde() {

  const boutonSauvegarder =
    document.getElementById(
      "sauvegarder-configuration"
    );

  const fichierConfiguration =
    document.getElementById(
      "charger-configuration"
    );

  const boutonPartager =
    document.getElementById(
      "partager-previsions"
    );

  const boutonBilan =
    document.getElementById(
      "generer-bilan"
    );

  if (boutonSauvegarder) {

    boutonSauvegarder.onclick =
      exporterConfiguration;

  }

  if (fichierConfiguration) {

    fichierConfiguration.onchange =
      event => {

        importerConfigurationDepuisFichier(
          event.target.files[0]
        );

        event.target.value = "";

      };

  }

  if (boutonPartager) {

    boutonPartager.onclick =
      partagerPrevisions;

  }

  if (boutonBilan) {

    boutonBilan.onclick =
      genererBilanInstitutionnel;

  }

  importerConfigurationDepuisUrl();

}

async function partagerPrevisions() {

  const configurationPublique =
    construireConfiguration({
      inclurePreferences:
        false
    });

  const lien =
    await construireLienPartage(
      configurationPublique
    );

  if (
    navigator.clipboard
    && navigator.clipboard.writeText
  ) {

    navigator.clipboard
      .writeText(lien)
      .then(() => {

        afficherMessageSauvegarde(
          "Lien de partage copié sans vos acceptables ni vos refus."
        );

      })
      .catch(() => {

        afficherMessageSauvegarde(
          "Lien de partage généré : " + lien
        );

      });

    return;

  }

  afficherMessageSauvegarde(
    "Lien de partage généré : " + lien
  );

}

async function importerConfigurationDepuisUrl() {

  const parametres =
    new URLSearchParams(
      window.location.search
    );

  const configCompressee =
    parametres.get("s");

  const config =
    configCompressee
    || parametres.get("c")
    || parametres.get("config");

  if (!config) {
    return;
  }

  try {

    appliquerConfiguration(
      configCompressee
        ? await decoderConfigurationCompressee(
          configCompressee
        )
        : decoderConfiguration(config),
      {
        mettreAJourApres:
          true
      }
    );

    afficherMessageSauvegarde(
      "Prévisions partagées chargées. Les préférences privées ne sont pas incluses."
    );

  } catch (erreur) {

    afficherMessageSauvegarde(
      "Impossible de charger le lien de partage."
    );

  }

}

async function construireLienPartage(
  configuration
) {

  const base =
    window.location.href.split("?")[0];

  if (
    typeof CompressionStream === "undefined"
  ) {

    return base
      + "?c="
      + encoderConfiguration(
        configuration
      );

  }

  return base
    + "?s="
    + await encoderConfigurationCompressee(
      configuration
    );

}

async function encoderConfigurationCompressee(
  configuration
) {

  const texte =
    JSON.stringify(
      compacterConfigurationPourLien(
        configuration
      )
    );

  const flux =
    new Blob([texte])
      .stream()
      .pipeThrough(
        new CompressionStream("gzip")
      );

  const buffer =
    await new Response(flux)
      .arrayBuffer();

  return bytesVersBase64Url(
    new Uint8Array(buffer)
  );

}

async function decoderConfigurationCompressee(
  contenu
) {

  const donnees =
    base64UrlVersBytes(
      contenu
    );

  const flux =
    new Blob([donnees])
      .stream()
      .pipeThrough(
        new DecompressionStream("gzip")
      );

  const texte =
    await new Response(flux)
      .text();

  return decompacterConfigurationDepuisLien(
    JSON.parse(texte)
  );

}

function bytesVersBase64Url(
  bytes
) {

  let texteBinaire = "";

  for (
    let index = 0;
    index < bytes.length;
    index += 0x8000
  ) {

    texteBinaire +=
      String.fromCharCode(
        ...bytes.subarray(
          index,
          index + 0x8000
        )
      );

  }

  return btoa(texteBinaire)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

}

function base64UrlVersBytes(
  contenu
) {

  const contenuBase64 =
    contenu
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(
        Math.ceil(contenu.length / 4) * 4,
        "="
      );

  const texteBinaire =
    atob(contenuBase64);

  return Uint8Array.from(
    texteBinaire,
    caractere =>
      caractere.charCodeAt(0)
  );

}

function encoderConfiguration(
  configuration
) {

  const configurationCompacte =
    compacterConfigurationPourLien(
      configuration
    );

  const donnees =
    new TextEncoder().encode(
      JSON.stringify(
        configurationCompacte
      )
    );

  let texteBinaire = "";

  donnees.forEach(octet => {

    texteBinaire +=
      String.fromCharCode(octet);

  });

  return btoa(
    texteBinaire
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

}

function decoderConfiguration(
  contenu
) {

  const contenuBase64 =
    contenu
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(
        Math.ceil(contenu.length / 4) * 4,
        "="
      );

  const texteBinaire =
    atob(contenuBase64);

  const donnees =
    Uint8Array.from(
      texteBinaire,
      caractere =>
        caractere.charCodeAt(0)
    );

  const configuration =
    JSON.parse(
    new TextDecoder().decode(
      donnees
    )
  );

  return decompacterConfigurationDepuisLien(
    configuration
  );

}

function compacterConfigurationPourLien(
  configuration
) {

  const compacte = {
    v: 2,
    p: configuration.preselection || [],
    d: objetVersListeCompacte(
      configuration.pronostics
    ),
    co: objetVraiVersListe(
      configuration.coalitions
    ),
    ad: objetBooleenVersListeCompacte(
      configuration.alliancesDynamiques
    ),
    oi: objetVraiVersListe(
      configuration.optionsInstitutionnelles
    ),
    po: objetVraiVersListe(
      configuration.porositesTactiques
    ),
    pt: objetVersListeCompacte(
      configuration.potentielsSecondTour
    ),
    pe: configuration.presidentsEvalues || [],
    i: compacterInfluences(
      configuration.influencesPolitiques
    )
  };

  if (
    configuration.presidentActif !== null
    && configuration.presidentActif !== undefined
  ) {
    compacte.pa =
      configuration.presidentActif;
  }

  if (configuration.refus) {
    compacte.r =
      configuration.refus;
  }

  if (configuration.acceptables) {
    compacte.a =
      configuration.acceptables;
  }

  return compacte;

}

function decompacterConfigurationDepuisLien(
  configuration
) {

  if (
    !configuration
  ) {
    return {};
  }

  if (
    configuration.p !== undefined
  ) {

    return {
      version:
        configuration.v || 2,
      preselection:
        configuration.p || [],
      refus:
        configuration.r || [],
      acceptables:
        configuration.a || [],
      pronostics:
        listeCompacteVersObjet(
          configuration.d
        ),
      coalitions:
        listeVersObjetVrai(
          configuration.co
        ),
      alliancesDynamiques:
        listeCompacteVersObjetBooleen(
          configuration.ad
        ),
      optionsInstitutionnelles:
        listeVersObjetVrai(
          configuration.oi
        ),
      porositesTactiques:
        listeVersObjetVrai(
          configuration.po
        ),
      potentielsSecondTour:
        listeCompacteVersObjet(
          configuration.pt
        ),
      presidentsEvalues:
        configuration.pe || [],
      influencesPolitiques:
        decompacterInfluences(
          configuration.i
        ),
      presidentActif:
        configuration.pa ?? null
    };

  }

  return configuration;

}

function objetVersListeCompacte(
  objet
) {

  return Object.entries(
    objet || {}
  )
    .filter(([, valeur]) =>
      valeur !== false
      && valeur !== null
      && valeur !== undefined
    )
    .map(([cle, valeur]) =>
      cle + ":" + valeur
    );

}

function listeCompacteVersObjet(
  liste
) {

  const objet = {};

  (liste || []).forEach(element => {

    const separateur =
      element.lastIndexOf(":");

    if (separateur === -1) {
      return;
    }

    const cle =
      element.slice(
        0,
        separateur
      );

    const valeur =
      element.slice(
        separateur + 1
      );

    const nombre =
      Number(valeur);

    objet[cle] =
      Number.isNaN(nombre)
        ? valeur
        : nombre;

  });

  return objet;

}

function objetVraiVersListe(
  objet
) {

  return Object.keys(
    objet || {}
  ).filter(cle =>
    objet[cle] === true
  );

}

function listeVersObjetVrai(
  liste
) {

  const objet = {};

  (liste || []).forEach(cle => {

    objet[cle] =
      true;

  });

  return objet;

}

function objetBooleenVersListeCompacte(
  objet
) {

  return Object.keys(
    objet || {}
  ).map(cle =>
    objet[cle] === false
      ? "!" + cle
      : cle
  );

}

function listeCompacteVersObjetBooleen(
  liste
) {

  const objet = {};

  (liste || []).forEach(element => {

    if (
      typeof element === "string"
      && element.startsWith("!")
    ) {

      objet[
        element.slice(1)
      ] = false;

      return;

    }

    objet[element] =
      true;

  });

  return objet;

}

function compacterInfluences(
  influences
) {

  const correspondance = {
    faible: "f",
    forte: "F"
  };

  const compactes = {};

  Object.entries(
    influences || {}
  ).forEach(([id, niveau]) => {

    if (
      niveau !== "moyenne"
      && correspondance[niveau]
    ) {

      compactes[id] =
        correspondance[niveau];

    }

  });

  return compactes;

}

function decompacterInfluences(
  influencesCompactes
) {

  const correspondance = {
    f: "faible",
    F: "forte"
  };

  return Object.fromEntries(
    candidats.map(candidat => [
      candidat.id,
      correspondance[
        influencesCompactes?.[
          candidat.id
        ]
      ] || "moyenne"
    ])
  );

}

function genererBilanInstitutionnel() {

  const contenu =
    construireBilanInstitutionnel();

  telechargerFichier(
    "simulateur-politique-2027-bilan.html",
    contenu,
    "text/html"
  );

  afficherMessageSauvegarde(
    "Bilan institutionnel généré sans préférences privées."
  );

}

function construireBilanInstitutionnel() {

  const candidatsPresidentiables =
    candidats.filter(candidat =>
      preselection.includes(
        candidat.id
      )
    );

  const indicateurs =
    calculerIndicateursInstitutionnels(
      candidats
    );

  const lignesScenarios =
    candidatsPresidentiables.map(president => {

      const analyse =
        analyserScenarioInstitutionnel(
          president,
          candidats,
          indicateurs
        );

      return `
        <tr>
          <td>${president.nom}</td>
          <td>${analyse.situation}</td>
          <td>${analyse.pivot ? analyse.pivot.candidat.nom : "Aucun"}</td>
          <td>${analyse.stable ? "Stable" : "Instable ou censurable"}</td>
        </tr>
      `;

    }).join("");

  const lignesScores =
    candidatsPresidentiables.map(candidat => {

      const donnees =
        indicateurs[candidat.id];

      return `
        <tr>
          <td>${candidat.nom}</td>
          <td>${donnees.influence}</td>
          <td>${donnees.nombreAllies}</td>
          <td>${donnees.poidsTotalAllies}</td>
          <td>${donnees.alliancesReciproques}</td>
          <td>${Math.round(donnees.densiteMutuelle * 100)}%</td>
          <td>${donnees.continuiteSoutiens.toFixed(1)}</td>
          <td>${donnees.hostiliteAgregee}</td>
          <td>${donnees.scorePivot.toFixed(1)}</td>
        </tr>
      `;

    }).join("");

  const lignesDuels =
    Object.keys(pronostics).map(cle => {

      const gagnant =
        candidats.find(candidat =>
          candidat.id === pronostics[cle]
        );

      return `
        <li>${cle} : ${gagnant ? gagnant.nom : "non renseigné"}</li>
      `;

    }).join("");

  const lignesAlliances =
    [
      ...new Set(
        Object.keys(coalitions)
          .filter(cle => coalitions[cle])
          .concat(
            Object.keys(alliancesDynamiques)
              .filter(cle => alliancesDynamiques[cle])
          )
      )
    ]
      .map(cle => {

        const [
          gauche,
          droite
        ] = cle.split("-").map(Number);

        const candidatA =
          candidats.find(candidat =>
            candidat.id === gauche
          );

        const candidatB =
          candidats.find(candidat =>
            candidat.id === droite
          );

        return `
          <li>${candidatA?.nom || gauche} → ${candidatB?.nom || droite}</li>
        `;

      }).join("");

  return `
    <!doctype html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <title>Bilan institutionnel 2027</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 32px;
          color: #111;
          line-height: 1.45;
        }
        h1, h2 {
          margin-bottom: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 14px 0 28px;
          font-size: 13px;
        }
        th, td {
          border-bottom: 1px solid #ddd;
          padding: 7px;
          text-align: left;
        }
        th {
          background: #f2f2f2;
        }
        .notice {
          padding: 12px;
          background: #f6f6f6;
          border-left: 4px solid #777;
          margin-bottom: 22px;
        }
        @media print {
          body {
            margin: 18mm;
          }
        }
      </style>
    </head>
    <body>
      <h1>Bilan institutionnel du simulateur politique 2027</h1>
      <div class="notice">
        Ce bilan est descriptif et neutre. Il ne contient pas
        les préférences privées de l’utilisateur : ni acceptables,
        ni refusés.
      </div>

      <h2>Candidats plausibles et scores institutionnels</h2>
      <table>
        <tr>
          <th>Candidat</th>
          <th>Influence</th>
          <th>Alliés</th>
          <th>Poids alliés</th>
          <th>Réciproques</th>
          <th>Densité</th>
          <th>Continuité</th>
          <th>Hostilité</th>
          <th>Score pivot</th>
        </tr>
        ${lignesScores}
      </table>

      <h2>Scénarios institutionnels</h2>
      <table>
        <tr>
          <th>Président élu</th>
          <th>Conséquence plausible</th>
          <th>Pivot gouvernemental</th>
          <th>Stabilité</th>
        </tr>
        ${lignesScenarios}
      </table>

      <h2>Duels renseignés</h2>
      <ul>${lignesDuels || "<li>Aucun duel renseigné.</li>"}</ul>

      <h2>Alliances gouvernementales et dynamiques</h2>
      <ul>${lignesAlliances || "<li>Aucune alliance renseignée.</li>"}</ul>

      <h2>Seuils de gouvernabilité</h2>
      <p>
        Une opposition coordonnable sur deux tiers du spectre
        politique pondéré est considérée comme capable de rendre
        un gouvernement censurable. Les continuités indirectes
        sont pondérées par la distance dans le réseau.
      </p>
    </body>
    </html>
  `;

}
