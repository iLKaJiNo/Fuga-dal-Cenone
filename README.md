# Fuga dal Cenone

Napoli, 24 dicembre. Nonna Assunta ha appena cominciato a servire: scappa, schiva i piatti e arriva a mezzanotte senza scoppiare.

**Gioca:** https://ilkajino.github.io/Fuga-dal-Cenone/

- Di lato: cambi corsia
- In su: salti
- In giù: scivoli

Su computer si usano le frecce; Esc mette in pausa.

Si installa come app dal tasto nella schermata iniziale (su Android da Chrome, su iPhone da Safari) e poi funziona anche senza rete.

Ci sono tre modalità: la fuga, la corsa senza fine e «Assettate!», dove si resta a tavola e si fa sparire il cibo quando Nonna è girata.

Si può giocare con Ciro, Nunzia, Zio Tonino o Pulcinella: ognuno ha un pregio e un difetto.

## Modificarlo

I sorgenti sono in `src/`; `index.html` è generato e contiene tutto.

```
npm install
npm run build
```

A ogni pubblicazione si alza `version` in `package.json`: da lì arrivano il numero visibile e il nome della cache.

Usa [three.js](https://threejs.org) (MIT) e i caratteri Chango e Barlow Condensed (SIL OFL).

Made by iLKaJiNo
