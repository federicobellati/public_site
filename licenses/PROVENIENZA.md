# Provenienza delle risorse

- CNR: https://www.ismar.cnr.it/wp-content/uploads/2024/04/cnr-logo.svg
- ISMAR: https://www.ismar.cnr.it/wp-content/uploads/2024/04/ismar-logo.svg
- Font Manrope: https://github.com/google/fonts/tree/main/ofl/manrope — SIL Open Font License, vedere Manrope-OFL.txt.
- Icone Tabler: https://github.com/tabler/tabler-icons — MIT, vedere Tabler-MIT.txt. File SVG originali della collezione outline.
- Icona `chart-data.svg`: disegnata localmente nello stesso stile outline; un grafico a barre rappresenta la visualizzazione dei dati nella tile Dashboard.
- Icona `file-check.svg`: disegnata localmente nello stesso stile outline; un documento con segno di spunta rappresenta la tile Data Policy e Data Management Plan.
- Icona `toolbox.svg`: disegnata localmente nello stesso stile outline; una cassetta degli attrezzi rappresenta la tile Altre risorse.
- Icona `git-branch.svg`: disegnata localmente nello stesso stile outline; rami e commit rappresentano la tile Git repositories.
- Icone `network.svg` e `aaot.svg`: disegnate localmente con lo stesso tratto outline delle altre icone. L'icona AAOT è una stilizzazione originale della piattaforma Acqua Alta, con cabina, antenna, sostegni a traliccio e onde; riferimento istituzionale: https://www.ismar.cnr.it/cosa-facciamo/infrastrutture-oceanografiche/piattaforma-oceanografica-acqua-alta/. Nessuna fotografia incorporata.
- Base cartografica del Mediterraneo: Natural Earth, land 1:110m, ritaglio geografico locale. Dati di pubblico dominio: https://www.naturalearthdata.com/about/terms-of-use/. Sorgente: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson. Le posizioni animate sono illustrative e non costituiscono un catalogo di stazioni reali.

I loghi sono forniti esclusivamente per questa pagina istituzionale CNR ISMAR. I diritti sui marchi restano ai rispettivi titolari.

- Contorni italiani di Facilities (`assets/maps/italy-outline.svg`): Natural Earth, admin 0 countries 1:10m, estrazione della sola Italia e proiezione di Mercatore. Dati di pubblico dominio: https://www.naturalearthdata.com/about/terms-of-use/. Sorgente: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson.
- Posizione reale AAOT: 45.3142467 N, 12.5082483 E, dalla pagina istituzionale ISMAR https://www.ismar.cnr.it/en/what-we-do/oceanographic-infrastructures/acqua-alta-oceanographic-tower/. Nessun servizio esterno viene contattato dalla pagina.

- Contorni della Laguna di Venezia di Network status (`assets/maps/venice-lagoon-outline.svg`): © OpenStreetMap contributors, dati ODbL 1.0 (https://www.openstreetmap.org/copyright). Esportazione GeoJSON tramite Overpass Turbo del 22 dicembre 2026 (timestamp dati `2026-12-22T14:51:04Z`). Geometrie semplificate, proiettate in Mercatore e ritagliate per l'uso cartografico. Il file SVG è locale e non richiede chiamate a servizi esterni. Query sorgente: `[out:json][timeout:60];(way["natural"="coastline"](45.18,12.10,45.60,12.66);nwr["natural"="water"]["water"="lagoon"](45.18,12.10,45.60,12.66););out geom;`. Dati originali e script di generazione in `../verifica-portale/venice-lagoon-osm.geojson` e `../verifica-portale/prepara-laguna.mjs` (cartella di lavoro locale non pubblicata).
