# A carte scoperte

## Progetto

Gioco di carte con domande da discutere a voce, per uso personale del proprietario su Android.

## Funzioni

- Si sceglie «In due» o «Gruppo», poi un livello.
- In due (flirt): 1 Aggancio, 2 Intesa, 3 Innamoramento.
- Gruppo: 1 Divertimento, 2 Conoscersi, 3 Senza filtri.
- I livelli sono selezionabili liberamente, senza passaggi obbligati.
- Il livello 3 ammette domande personali senza filtri.
- Una carta si gira al tocco; si può cambiare carta o tornare ai livelli.
- Le domande non si ripetono finché il mazzo non è esaurito.
- La struttura deve poter accogliere nuovi mazzi, livelli e domande.
- Le domande saranno originali e verranno sviluppate in seguito.

## Tecnica

- HTML, CSS e JavaScript senza framework; PWA utilizzabile offline.
- Pubblicazione su GitHub Pages; niente database né cloud; costo zero.
- `data/domande.json` contiene l'indice dei mazzi e dei livelli; ogni livello indica il proprio file di domande.
- Le domande sono in sei file separati: `data/due-1.json`, `data/due-2.json`, `data/due-3.json`, `data/gruppo-1.json`, `data/gruppo-2.json` e `data/gruppo-3.json`. Ogni file contiene un array di domande con `id` e `testo`.
- Ogni domanda ha un id fisso, che non va mai riutilizzato.
- Usare sempre percorsi relativi: il sito sarà pubblicato nella sottocartella `/a-carte-scoperte/`.

## Struttura dei file

```text
index.html
manifest.json
sw.js
README.md
AGENTS.md
css/style.css
js/app.js
data/domande.json
data/due-1.json
data/due-2.json
data/due-3.json
data/gruppo-1.json
data/gruppo-2.json
data/gruppo-3.json
icone/
docs/STATO.md
```

## Ambiente e repository

- Windows, PowerShell, VS Code e Git 2.54.
- Repository pubblico: `officina-alfred/a-carte-scoperte`.
- Non inserire dati personali nei file.

## Ruoli

- **Product Owner:** decide, approva e prova.
- **PM:** pianifica, scrive le istruzioni e controlla.
- **Sviluppatore:** scrive il codice.

## Regole per lo sviluppatore

1. Leggere `AGENTS.md` e `docs/STATO.md` prima di iniziare.
2. Lavora un solo sviluppatore alla volta.
3. Fare solo il passo richiesto e modificare solo i file indicati.
4. Aggiornare `docs/STATO.md` a fine passo.
5. Non fare commit o push: spettano al Product Owner dopo il controllo.
6. Alla fine riportare i file modificati, cosa è stato fatto e gli eventuali dubbi.