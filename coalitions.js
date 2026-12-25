// Comparer les six présidents possibles sans ouvrir une fiche à la fois.
const optionsInstitutionnellesTableau = [
  { cle: "sansDissolution", texte: "Gouverner avec l’Assemblée actuelle sans dissolution" },
  { cle: "coalitionDissolution", texte: "Former une coalition après dissolution" },
  { cle: "majoriteAbsolue", texte: "Obtenir une majorité absolue après dissolution" }
];

function afficherCoalitions() {
  const presidents = candidats.filter(c => preselection.includes(c.id));
  const signature = presidents.map(c => c.id).join(",");

  afficherMatricePolitique(
    "options-institutionnelles-table", signature,
    "Options institutionnelles par président",
    "Président possible", optionsInstitutionnellesTableau.map(o => o.texte),
    presidents.map(p => ({
      titre: p.nom,
      cellules: optionsInstitutionnellesTableau.map(o => ({
        cle: p.id + "-" + o.cle,
        etiquette: p.nom + " : " + o.texte
      }))
    })),
    optionsInstitutionnelles
  );

  const relations = [
    { id: "ministrables-table", titre: "Ministrables par président", etat: coalitions, verbe: "pourrait gouverner avec" },
    { id: "oppositions-table", titre: "Oppositions parlementaires par président", etat: porositesTactiques, verbe: "pourrait faire opposition à" }
  ];

  relations.forEach(relation => {
    afficherMatricePolitique(
      relation.id, signature, relation.titre,
      "Personnalité", presidents.map(p => p.nom),
      candidats.map(personne => ({
        titre: personne.nom,
        cellules: presidents.map(p => p.id === personne.id ? null : ({
          cle: p.id + "-" + personne.id,
          etiquette: personne.nom + " " + relation.verbe + " " + p.nom
        }))
      })),
      relation.etat
    );
  });
}

function afficherMatricePolitique(id, signature, titre, titreLignes, colonnes, lignes, etat) {
  const container = document.getElementById(id);
  if (!container) return;

  // Conserver les cases dans le DOM pendant les recalculs (focus et défilement).
  if (container.dataset.signature !== signature || !container.querySelector("table")) {
    container.dataset.signature = signature;
    const defilement = document.createElement("div");
    defilement.className = "matrice-defilement";
    defilement.tabIndex = 0;
    defilement.setAttribute("role", "region");
    defilement.setAttribute("aria-label", titre);

    const table = document.createElement("table");
    table.className = "matrice-politique" + (id === "options-institutionnelles-table" ? " matrice-institutions" : "");
    table.setAttribute("aria-label", titre);

    const entete = table.createTHead().insertRow();
    [titreLignes, ...colonnes].forEach(texte => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = texte;
      entete.appendChild(th);
    });

    const corps = table.createTBody();
    lignes.forEach(ligne => {
      const tr = corps.insertRow();
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = ligne.titre;
      tr.appendChild(th);

      ligne.cellules.forEach(cellule => {
        const td = tr.insertCell();
        if (!cellule) {
          td.className = "matrice-sans-objet";
          td.textContent = "·";
          td.setAttribute("aria-label", "Sans objet");
          return;
        }

        const label = document.createElement("label");
        label.className = "matrice-case";
        label.title = cellule.etiquette;

        const input = document.createElement("input");
        input.type = "checkbox";
        input.dataset.cle = cellule.cle;
        input.setAttribute("aria-label", cellule.etiquette);
        input.addEventListener("change", () => {
          etat[cellule.cle] = input.checked;
          mettreAJour();
        });
        label.appendChild(input);
        td.appendChild(label);
      });
    });

    defilement.appendChild(table);
    container.replaceChildren(defilement);
  }

  container.querySelectorAll("input[data-cle]").forEach(input => {
    input.checked = Boolean(etat[input.dataset.cle]);
    input.closest("td").classList.toggle("matrice-cochee", input.checked);
  });
}
