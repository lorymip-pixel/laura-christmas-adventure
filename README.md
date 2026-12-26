# La consegna dei due regali — A Laura Adventure

Piccolo RPG natalizio top-down per Laura, con atmosfera pixel art invernale ispirata ai cozy RPG 16-bit. Il progetto è statico: non richiede backend, database o installazione di dipendenze.

## Pubblicazione su GitHub Pages

1. Crea una repository GitHub, ad esempio `laura-christmas-adventure`.
2. Estrai lo ZIP e carica **tutto il contenuto della cartella** `laura-christmas-rpg` nella root della repository, mantenendo la cartella `assets`.
3. Vai in **Settings → Pages**.
4. In **Build and deployment**, seleziona **Deploy from a branch**.
5. Scegli il branch `main` e la cartella `/ (root)`, quindi salva.
6. Quando GitHub Pages ha pubblicato il sito, condividi `https://TUO-USERNAME.github.io/laura-christmas-adventure/`.

## Comandi

- Desktop: `WASD` o frecce per muoversi; `Spazio`, `Invio`, `E` o `Z` per interagire.
- Smartphone: usa il pad direzionale e il pulsante **A · AZIONE**.
- **ZAINO**: visualizza gli oggetti raccolti.
- **DIARIO**: conserva gli indizi e gli eventi scoperti.
- **MAPPA**: mostra le aree conosciute e gli indizi per raggiungerle.

## Progressione

1. Parla con Babbo Natale e Nocciolo nell'officina.
2. Vai alla forneria durante la Settimana dei Biscotti e parla con la fornaia.
3. Offri il biscotto a Polpetta per recuperare la chiave.
4. Apri l'armadietto in officina e consulta il registro delle spedizioni.
5. Mostra il registro al postino, poi cerca Brina sul sentiero della pineta.
6. Recupera il campanellino e parla con Brina.
7. Usa la corda sulla cassa del deposito per ottenere la conferma della spedizione.
8. Torna al villaggio e consegna a Laura i biglietti per Tony2Milly.

Il finale conferma che la maschera da snowboard è al sicuro e ancora in viaggio: arriverà presto.

## Struttura

- `index.html`: schermate e interfaccia.
- `style.css`: layout responsive, pannelli e controlli touch.
- `game.js`: movimento, dialoghi, NPC, inventario, diario, oggetti e progressione.
- `assets/`: ambientazioni e sprite pixel art.

Il gioco gira interamente nel browser. Le immagini e i dialoghi sono inclusi nel progetto.
