function mettreAJour() {

  afficherPreselection();

  afficherInfluencesPolitiques();

  if (
    preselection.length === 6
  ) {

    creerBoutons();

    afficherDuels();

    afficherCoalitions();

    afficherPotentielsSecondTour();

    calculerStrategie();

    afficherScenariosPolitiques();

    afficherAtelierAlliances();

  } else {

    ["options-institutionnelles-table", "ministrables-table", "oppositions-table"].forEach(id => {
      const container = document.getElementById(id);
      container.replaceChildren();
      delete container.dataset.signature;
    });

    document.getElementById(
      "liste-refus"
    ).innerHTML =
      "Sélectionnez exactement 6 candidats.";

    document.getElementById(
      "liste-acceptables"
    ).innerHTML =
      "";

    document.getElementById(
      "atelier-alliances"
    ).innerHTML =
      "";

    document.getElementById(
      "scenarios"
    ).innerHTML =
      "";

    document.getElementById(
      "strategie"
    ).innerHTML =
      `
      Sélectionnez exactement
      6 candidats plausibles
      pour commencer.
      `;

  }

  appliquerProgressionUX();

}

const boutonPrequalification =
  document.getElementById(
    "toggle-prequalification"
  );

initialiserSauvegarde();

const menuOutils = document.getElementById("menu-outils");

if (menuOutils) {
  document.addEventListener("click", event => {
    if (menuOutils.open && !menuOutils.contains(event.target)) {
      menuOutils.open = false;
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuOutils.open) {
      menuOutils.open = false;
      menuOutils.querySelector("summary").focus();
    }
  });
}

initialiserProgressionUX();

let dejaClique = false;

boutonPrequalification
  .addEventListener(
    "click",
    () => {

      document
        .getElementById(
          "preselection-candidats"
        )
        .scrollIntoView({
          behavior: "smooth"
        });

      if (!dejaClique) {

        boutonPrequalification
          .innerText =
            "✓ Préqualification modifiable ci-dessous";

        dejaClique = true;
      }
    }
  );

mettreAJour();
