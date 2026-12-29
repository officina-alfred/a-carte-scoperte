const schermata = document.querySelector("#schermata");
const prefissoMemoria = "a-carte-scoperte:viste:";
let mazzi = [];
const domandePerLivello = new Map();
const vistePerLivello = new Map();
let memoriaDisponibile = true;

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

function recordLivello(idLivello) {
  if (vistePerLivello.has(idLivello)) {
    return vistePerLivello.get(idLivello);
  }

  const record = { viste: new Set(), ultima: null };
  if (memoriaDisponibile) {
    try {
      const valoreSalvato = window.localStorage.getItem(
        `${prefissoMemoria}${idLivello}`
      );
      if (valoreSalvato !== null) {
        const datiSalvati = JSON.parse(valoreSalvato);
        const datiValidi =
          datiSalvati !== null &&
          typeof datiSalvati === "object" &&
          !Array.isArray(datiSalvati) &&
          Array.isArray(datiSalvati.viste) &&
          datiSalvati.viste.every(
            (id) => typeof id === "string" && id.length > 0
          ) &&
          (datiSalvati.ultima === null ||
            (typeof datiSalvati.ultima === "string" &&
              datiSalvati.ultima.length > 0));
        if (!datiValidi) {
          throw new Error("Dati delle carte viste non validi.");
        }
        record.viste = new Set(datiSalvati.viste);
        record.ultima = datiSalvati.ultima;
      }
    } catch (errore) {
      memoriaDisponibile = false;
      console.warn("Memoria locale non disponibile; uso la memoria in pagina.", errore);
    }
  }

  vistePerLivello.set(idLivello, record);
  return record;
}

function salvaRecord(idLivello, record) {
  vistePerLivello.set(idLivello, record);
  if (!memoriaDisponibile) {
    return;
  }

  try {
    window.localStorage.setItem(
      `${prefissoMemoria}${idLivello}`,
      JSON.stringify({
        viste: Array.from(record.viste),
        ultima: record.ultima
      })
    );
  } catch (errore) {
    memoriaDisponibile = false;
    console.warn("Memoria locale non disponibile; uso la memoria in pagina.", errore);
  }
}

function segnaVista(idLivello, domanda) {
  const record = recordLivello(idLivello);
  record.viste.add(domanda.id);
  record.ultima = domanda.id;
  salvaRecord(idLivello, record);
}

function scegliDomanda(livello) {
  const domande = domandePerLivello.get(livello.id) || [];
  if (domande.length === 0) {
    return null;
  }

  const record = recordLivello(livello.id);
  let disponibili = domande.filter(
    (domanda) => !record.viste.has(domanda.id)
  );

  if (disponibili.length === 0) {
    record.viste.clear();
    salvaRecord(livello.id, record);
    disponibili = domande;
  }

  if (record.viste.size === 0 && domande.length > 1) {
    const senzaUltima = disponibili.filter(
      (domanda) => domanda.id !== record.ultima
    );
    if (senzaUltima.length > 0) {
      disponibili = senzaUltima;
    }
  }

  return disponibili[Math.floor(Math.random() * disponibili.length)];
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

function mostraErrore(errore) {
  console.error("Errore nel caricamento dei dati:", errore);
  schermata.replaceChildren(
    creaElemento("p", errore.message, "errore")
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
      aggiungiPulsante(elenco, `${mazzo.emoji} ${mazzo.nome}`, () => {
        impostaHash(`#livelli/${encodeURIComponent(mazzo.id)}`);
      });
    });
    contenuto.append(elenco);
  } else if (percorso.tipo === "livelli") {
    contenuto.append(creaElemento("h2", "Scegli il livello"));
    contenuto.append(creaElemento("p", percorso.mazzo.nome, "sottotitolo"));
    const elenco = creaElemento("div", null, "scelte");
    percorso.mazzo.livelli.forEach((livello) => {
      aggiungiPulsante(elenco, `${livello.emoji} ${livello.nome}`, () => {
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
    contenuto.append(
      creaElemento("h2", `${percorso.livello.emoji} ${percorso.livello.nome}`)
    );
    const domandaIniziale = scegliDomanda(percorso.livello);
    if (!domandaIniziale) {
      contenuto.append(
        creaElemento("p", "Nessuna domanda disponibile.", "sottotitolo")
      );
    } else {
      let domandaCorrente = domandaIniziale;
      let girata = false;
      const testoDomanda = creaElemento("span", null, "domanda-testo");
      const fronte = creaElemento("span", null, "carta-fronte");
      fronte.setAttribute("aria-hidden", "true");
      const contenutoFronte = creaElemento("span", null, "fronte-contenuto");
      const etichettaFronte = creaElemento(
        "span",
        "A CARTE SCOPERTE",
        "etichetta-fronte"
      );
      contenutoFronte.append(testoDomanda, etichettaFronte);
      fronte.append(contenutoFronte);

      const retro = creaElemento("span", null, "carta-retro");
      retro.setAttribute("aria-hidden", "true");
      retro.innerHTML = `
        <svg class="logo-carte" viewBox="0 0 96 84" aria-hidden="true" focusable="false">
          <rect x="13" y="13" width="47" height="62" rx="5" transform="rotate(-12 36.5 44)" />
          <rect x="38" y="9" width="47" height="62" rx="5" transform="rotate(10 61.5 40)" />
          <path d="M49 42 56 35 63 42 56 49Z" />
        </svg>
        <span class="titolo-retro">A carte scoperte</span>
        <span class="invito-retro">Tocca per girare</span>
      `;

      const internoCarta = creaElemento("span", null, "carta-interno");
      internoCarta.append(retro, fronte);
      const carta = creaElemento("button", null, "carta");
      carta.type = "button";
      carta.setAttribute("aria-label", "Carta coperta. Tocca per girare");
      carta.setAttribute("aria-pressed", "false");
      carta.append(internoCarta);
      carta.addEventListener("click", () => {
        if (girata) {
          return;
        }
        girata = true;
        segnaVista(percorso.livello.id, domandaCorrente);
        testoDomanda.textContent = domandaCorrente.testo;
        carta.setAttribute("aria-label", domandaCorrente.testo);
        carta.classList.add("girata");
        carta.setAttribute("aria-pressed", "true");
      });
      contenuto.append(carta);
      aggiungiPulsante(contenuto, "Cambia carta", () => {
        segnaVista(percorso.livello.id, domandaCorrente);
        domandaCorrente = scegliDomanda(percorso.livello);
        girata = false;
        testoDomanda.textContent = "";
        carta.setAttribute("aria-label", "Carta coperta. Tocca per girare");
        carta.classList.remove("girata");
        carta.setAttribute("aria-pressed", "false");
      });
    }
    aggiungiPulsante(contenuto, "Torna ai livelli", () => {
      tornaIndietro(`#livelli/${encodeURIComponent(percorso.mazzo.id)}`);
    });
  }

  schermata.replaceChildren(contenuto);
}

window.addEventListener("popstate", mostraSchermata);
window.addEventListener("hashchange", mostraSchermata);

async function caricaJson(file) {
  let risposta;
  try {
    risposta = await fetch(file);
  } catch (errore) {
    throw new Error(`${file}: ${errore.message}`);
  }
  if (!risposta.ok) {
    throw new Error(`${file}: errore HTTP ${risposta.status}.`);
  }

  try {
    return await risposta.json();
  } catch {
    throw new Error(`${file}: JSON non valido.`);
  }
}

function indiceValido(indice) {
  return (
    indice !== null &&
    typeof indice === "object" &&
    Array.isArray(indice.mazzi) &&
    indice.mazzi.length > 0 &&
    indice.mazzi.every(
      (mazzo) =>
        mazzo !== null &&
        typeof mazzo === "object" &&
        typeof mazzo.id === "string" &&
        mazzo.id.length > 0 &&
        typeof mazzo.nome === "string" &&
        mazzo.nome.length > 0 &&
        typeof mazzo.emoji === "string" &&
        mazzo.emoji.length > 0 &&
        Array.isArray(mazzo.livelli) &&
        mazzo.livelli.every(
          (livello) =>
            livello !== null &&
            typeof livello === "object" &&
            typeof livello.id === "string" &&
            livello.id.length > 0 &&
            typeof livello.nome === "string" &&
            livello.nome.length > 0 &&
            typeof livello.emoji === "string" &&
            livello.emoji.length > 0 &&
            typeof livello.file === "string" &&
            livello.file.length > 0
        )
    )
  );
}

function domandeValide(domande) {
  return (
    Array.isArray(domande) &&
    domande.every(
      (domanda) =>
        domanda !== null &&
        typeof domanda === "object" &&
        !Array.isArray(domanda) &&
        typeof domanda.id === "string" &&
        domanda.id.trim().length > 0 &&
        typeof domanda.testo === "string" &&
        domanda.testo.trim().length > 0
    )
  );
}

async function caricaDati() {
  const fileIndice = "data/domande.json";
  const indice = await caricaJson(fileIndice);
  if (!indiceValido(indice)) {
    throw new Error(`${fileIndice}: indice non valido.`);
  }

  const livelli = indice.mazzi.flatMap((mazzo) => mazzo.livelli);
  const contenuti = await Promise.all(
    livelli.map(async (livello) => {
      const domande = await caricaJson(livello.file);
      if (!domandeValide(domande)) {
        throw new Error(`${livello.file}: formato non valido.`);
      }
      return [livello.id, domande];
    })
  );

  mazzi = indice.mazzi;
  contenuti.forEach(([idLivello, domande]) => {
    domandePerLivello.set(idLivello, domande);
  });

  if (!window.location.hash) {
    impostaHash("#mazzi", true);
  } else {
    mostraSchermata();
  }
}

caricaDati().catch(mostraErrore);