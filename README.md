# L'Ultimo Tesoro — Assegnazione segreta delle fazioni

Web app mobile-first per distribuire in modo casuale e segreto le fazioni durante una partita dal vivo. Funziona su GitHub Pages senza backend, account o database.

## Regole di distribuzione

A 25 partecipanti vengono assegnati 18 Esploratori e 7 Guardiani. Per gli altri numeri (5–24) i Guardiani sono calcolati proporzionalmente con arrotondamento all'intero più vicino, garantendo almeno un membro per fazione.

| Partecipanti | Esploratori | Guardiani |
|---:|---:|---:|
| 5 | 4 | 1 |
| 10 | 7 | 3 |
| 15 | 11 | 4 |
| 20 | 14 | 6 |
| 25 | 18 | 7 |

La distribuzione usa `crypto.getRandomValues` con Fisher–Yates e rejection sampling per evitare bias modulo. Se il generatore casuale sicuro non è disponibile, l'app interrompe l'assegnazione invece di ricorrere a un generatore prevedibile.

## Uso

1. Apri la pagina su smartphone.
2. Scegli da 5 a 25 partecipanti.
3. Inserisci facoltativamente un nome per riga; i nomi mancanti vengono generati automaticamente.
4. Controlla il riepilogo numerico delle due fazioni e premi **Inizia assegnazione**.
5. Ogni giocatore prende il telefono solo quando compare il proprio nome, preme **Sono pronto**, memorizza la carta e preme **Nascondi carta**.
6. La schermata successiva è neutra; nessun riepilogo pubblico delle fazioni viene mostrato.

La distribuzione è mantenuta esclusivamente in memoria JavaScript e non viene scritta in URL, localStorage, sessionStorage o console. Se la pagina viene ricaricata, la partita viene persa e va ricominciata. Quando la pagina passa in background, l'app nasconde e scarta la carta corrente.

## Carte originali

Inserire i due file originali senza modificarli in:
- `assets/esploratore.png`
- `assets/guardiano.png`

I file delle carte non erano presenti tra gli allegati disponibili durante la preparazione di questo commit; fino al loro inserimento, l'app mostra un fallback tipografico coerente con il tema pergamena. Non sono state create immagini sostitutive spacciandole per originali.

## Pubblicazione su GitHub Pages

Il workflow `.github/workflows/pages.yml` pubblica automaticamente la root della repository su GitHub Pages quando viene aggiornato `main`.

1. Apri **Settings → Pages** nella repository.
2. In **Build and deployment**, seleziona **GitHub Actions**.
3. Unisci la PR del nuovo progetto in `main`.
4. Attendi il workflow **Deploy to GitHub Pages**.
5. Apri: https://lorymip-pixel.github.io/laura-christmas-adventure/

I percorsi degli asset sono relativi alla root della repository e funzionano anche sotto il sottopercorso GitHub Pages.

## Test

Richiede Node.js 20 o superiore. Non servono dipendenze esterne.

```bash
npm test
```

La suite controlla sintassi e 500 distribuzioni randomizzate sui numeri 5, 10, 15, 20 e 25, verificando conteggi, validità delle fazioni e unicità dei partecipanti.

## Privacy e limiti

La verifica automatica viene eseguita dal workflow **Faction app checks** su ogni Pull Request e push su `main`.

Questa app è progettata per passarsi un unico dispositivo: non è un protocollo crittografico contro una persona che ispeziona DevTools o il codice sorgente. Non lasciare il telefono incustodito durante la partita. Su iOS Safari, per un'esperienza standalone, usa **Condividi → Aggiungi alla schermata Home**; una normale scheda Safari non può essere forzata in fullscreen dal sito.
