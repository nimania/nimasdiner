# Kerman CSR historical archive — 1402

The 1402 edition corresponds to «دومین همایش توسعهٔ پایدار در صنعت معدن‌کاری؛ دریچه‌ای نو به مسئولیت اجتماعی شرکتی». Do not rename the historic event to the 1405 symposium name.

Source: the nine archived posters in `kerman-csr/1402/*.webp`. The seven sessions describe the **announced program**, not confirmed attendance or transcripts. Names/titles are historical. One announced representative of MATMA is unnamed; the green logo in the partners poster is unresolved. Topic summaries and connections to the 1405 draft agenda are clearly marked analysis, not attributed remarks.

Run from the repository root:

```sh
python3 tools/kerman-csr-archive/build.py
```

This generates the edition landing page, five directories (program, people, topics, organizations, documents), seven session pages, 27 person/representative dossiers and structured JSON. Change source records and generating metadata together; stable IDs are referenced by existing links. CSS and search JS live under the existing archive route. Design and local fonts follow the 1405 symposium workbench. The 1402 route and historic fragment IDs are preserved; noindex remains in force. For additional editions, create a sibling year route after obtaining primary evidence.

## Source-only reference images and extracted assets
The nine submitted images are working references, not festival posters for display. Visitor pages show actual individual portrait crops and organization marks extracted from those references (no redrawing or AI face reconstruction). Raw references remain at their prior file URLs for provenance; no full reference sheet is embedded or linked in visitor HTML. The documents directory presents extracted records and methodology. ImageMagick deterministic crops can be reproduced after building with:

```sh
python3 tools/kerman-csr-archive/crop_assets.py
```

The quality of portraits and logo marks is limited by the source resolution. The unnamed green mark remains unassigned pending confirmation. The organizer marks in the historical masthead are Payam Ma and the CSR/corporate governance commission of the Iran Chamber.
