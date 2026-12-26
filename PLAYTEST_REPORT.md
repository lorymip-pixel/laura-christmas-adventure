# Playtest report — La consegna dei due regali

## Esito del test logico

La progressione completa è stata eseguita con un harness Node.js che simula le API minime di Phaser e il DOM. **Tutte le 33 asserzioni del test sono passate.** Il test copre:

- briefing iniziale con Babbo Natale;
- Settimana dei Biscotti e acquisizione del biscotto;
- uso esplicito del biscotto su Polpetta;
- recupero e uso della chiave sull'armadietto;
- acquisizione del registro e uso sul postino;
- raccolta del campanellino e uso su Brina;
- verifica del pacco al deposito;
- ritorno al villaggio e consegna dei biglietti a Laura;
- registrazione del regalo nell'inventario e del riepilogo nel diario;
- apertura dei pannelli inventario/diario;
- attivazione di tutte le transizioni tra le mappe.

Esecuzione: `node tests/playtest.cjs`.

## Esito dei controlli grafici statici

- 4 sfondi di mappa presenti, ciascuno 640×400.
- 4 spritesheet animati presenti, ciascuno 12 frame da 64×72.
- Sprite separato di Babbo Natale presente, 64×72 con trasparenza.
- Tutti i frame dei quattro spritesheet contengono pixel visibili e rientrano nella propria cella.

Esecuzione: `python tests/assets_check.py`.

## Verifica di raggiungibilità

È stato eseguito un controllo BFS su griglia a 5 px, con gli ingombri delle collisioni espansi per le dimensioni approssimative del collider del giocatore. In tutte e quattro le mappe risultano raggiungibili dal punto di spawn: ogni NPC, ogni oggetto interattivo e ogni uscita.

## Limiti del test

Non è stato possibile completare un playtest grafico end-to-end con Phaser reale in questo ambiente: la rete non risolve il CDN jsDelivr usato per caricare Phaser e il browser headless locale blocca la navigazione. Il test logico usa quindi un mock di Phaser e non può certificare il rendering effettivo, le animazioni GPU o la risposta al tocco su un iPhone fisico.

Prima di inviare il link a Laura è consigliato un controllo finale su GitHub Pages da Safari iOS, soprattutto per verificare il caricamento del CDN e la sensibilità dei controlli touch.
