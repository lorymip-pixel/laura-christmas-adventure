# La consegna dei due regali — RPG di Natale per Laura

Avventura top-down per browser basata su Phaser 3.80.1. Tutti i dialoghi, lo zaino, il diario, la mappa e gli obiettivi sono visualizzati all'interno della schermata di gioco.

## Pubblicazione su GitHub Pages
1. Crea una repository GitHub, ad esempio `laura-christmas-rpg`.
2. Carica tutto il contenuto di questa cartella nella root della repository.
3. Vai in **Settings → Pages**.
4. Seleziona **Deploy from a branch**, branch `main`, cartella `/ (root)` e salva.
5. Attendi il deploy e condividi `https://TUO-USERNAME.github.io/laura-christmas-rpg/`.

Phaser 3.80.1 viene caricato da jsDelivr e i font da Google Fonts: per la prima apertura è necessaria una connessione internet. Il gioco non usa backend o database.

## Comandi
- Desktop: WASD o frecce per muoversi; Spazio o Z per interagire.
- Smartphone: D-pad virtuale e pulsante A.
- Pulsanti in alto: Zaino, Diario e Mappa.
- Per usare un oggetto, apri lo Zaino e premi **USA** sull'oggetto; poi avvicinati al personaggio o all'elemento giusto e premi A.

## Progressione
1. Parla con Babbo Natale nell'officina.
2. Vai alla bottega e ricevi un biscotto durante la Settimana dei Biscotti.
3. Seleziona il biscotto nello zaino e offrilo a Polpetta: restituisce la chiave.
4. Torna all'officina, seleziona la chiave e apri l'armadietto.
5. Mostra il registro a Piuma, il postino.
6. Cerca il campanellino nella pineta e mostrallo a Brina.
7. Raggiungi il deposito di montagna per verificare che la maschera sia al sicuro e in viaggio.
8. Torna al villaggio e consegna a Laura i biglietti per Tony2Milly.

## Test
- `node tests/playtest.cjs` — test logico della progressione, dell'inventario, del diario e delle transizioni.
- `python tests/assets_check.py` — controllo di dimensioni e celle degli asset grafici.
- Vedi `PLAYTEST_REPORT.md` per risultati e limiti del test.

## Note tecniche
Le mappe sono sfondi pixel-art e i personaggi sono entità separate con corpi di collisione più piccoli delle immagini. Il depth sorting segue la coordinata Y. Le aree di blocco sono definite per ciascuna mappa e sono state controllate per la raggiungibilità di NPC, oggetti e uscite. Il gioco è statico e pubblicabile su GitHub Pages.
