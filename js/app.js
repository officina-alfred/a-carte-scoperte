const schermata = document.querySelector("#schermata");
let mazzi = [];

function creaElemento(tag, testo, classe) {
  const elemento = document.createElement(tag);
  if (testo) {
    elemento.textContent = testo;
  }
  if (classe) {
    elemento.className = classe;
  }
  return elemento;
}

function aggiungiPulsante(contenitore, testo, azione) {
  const pulsante = creaElemento("button", testo, "pulsante");
  pulsante.type = "button";
  pulsante.addEventListener("click", azione);
  contenitore.append(pulsante);
}

function impostaHash(hash, sostituisci = false) {
  const indirizzo = `${window.location.pathname}${window.location.search}${hash}`;
  if (sostituisci) {
    window.history.replaceState(null, "", indirizzo);
  } else {
    window.history.pushState({ interno: true }, "", indirizzo);
  }
  mostraSchermata();
}

function tornaIndietro(hashPrecedente) {
  if (window.history.state?.interno === true) {
    window.history.back();
  } else {
    impostaHash(hashPrecedente, true);
  }
}

function leggiPercorso() {
  const parti = window.location.hash.slice(1).split("/");
  if (parti.length === 1 && parti[0] === "mazzi") {
    return { tipo: "mazzi" };
  }

  if (parti.length === 2 && parti[0] === "livelli") {
    const mazzo = mazzi.find(
      (elemento) => encodeURIComponent(elemento.id) === parti[1]
    );
    if (mazzo) {
      return { tipo: "livelli", mazzo };
    }
  }

  if (parti.length === 3 && parti[0] === "carte") {
    const mazzo = mazzi.find(
      (elemento) => encodeURIComponent(elemento.id) === parti[1]
    );
    const livello = mazzo?.livelli.find(
      (elemento) => encodeURIComponent(elemento.id) === parti[2]
    );
    if (mazzo && livello) {
      return { tipo: "carte", mazzo, livello };
    }
  }

  return null;
}

function mostraErrore() {
  schermata.replaceChildren(
    creaElemento("p", "Impossibile caricare i dati delle domande.", "errore")
  );
}

function mostraSchermata() {
  const percorso = leggiPercorso();
  if (!percorso) {
    impostaHash("#mazzi", true);
    return;
  }

  const contenuto = document.createElement("section");

  if (percorso.tipo === "mazzi") {
    contenuto.append(creaElemento("h2", "Scegli il mazzo"));
    const elenco = creaElemento("div", null, "scelte");
    mazzi.forEach((mazzo) => {
      aggiungiPulsante(elenco, mazzo.nome, () => {
        impostaHash(`#livelli/${encodeURIComponent(mazzo.id)}`);
      });
    });
    contenuto.append(elenco);
  } else if (percorso.tipo === "livelli") {
    contenuto.append(creaElemento("h2", "Scegli il livello"));
    contenuto.append(creaElemento("p", percorso.mazzo.nome, "sottotitolo"));
    const elenco = creaElemento("div", null, "scelte");
    percorso.mazzo.livelli.forEach((livello) => {
      aggiungiPulsante(elenco, livello.nome, () => {
        impostaHash(
          `#carte/${encodeURIComponent(percorso.mazzo.id)}/${encodeURIComponent(livello.id)}`
        );
      });
    });
    contenuto.append(elenco);
    aggiungiPulsante(contenuto, "Indietro", () => {
      tornaIndietro("#mazzi");
    });
  } else {
    contenuto.append(creaElemento("h2", percorso.livello.nome));
    contenuto.append(creaElemento("p", "Carte in arrivo", "sottotitolo"));
    aggiungiPulsante(contenuto, "Torna ai livelli", () => {
      tornaIndietro(`#livelli/${encodeURIComponent(percorso.mazzo.id)}`);
    });
  }

  schermata.replaceChildren(contenuto);
}

window.addEventListener("popstate", mostraSchermata);
window.addEventListener("hashchange", mostraSchermata);

fetch("data/domande.json")
  .then((risposta) => {
    if (!risposta.ok) {
      throw new Error(`Caricamento JSON non riuscito: ${risposta.status}`);
    }
    return risposta.json();
  })
  .then((dati) => {
    if (!Array.isArray(dati.mazzi) || dati.mazzi.length === 0) {
      throw new Error("Il file JSON non contiene mazzi validi.");
    }
    mazzi = dati.mazzi;
    if (!window.location.hash) {
      impostaHash("#mazzi", true);
    } else {
      mostraSchermata();
    }
  })
  .catch((errore) => {
    console.error("Errore nel caricamento dei dati:", errore);
    mostraErrore();
  });