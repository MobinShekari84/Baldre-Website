---
name: baldr-catalog-parity
description: Diagnose differences between Baldr products in Django, the seed command and the Next.js fallback when catalog changes appear missing, duplicated or different between environments.
---

# Compare the Baldr catalog

From the repository root, identify which API the affected browser actually requested. Check the network response for `/products/` or `/homepage/` and the configured `NEXT_PUBLIC_API_URL`. A populated initial screen may come from the bundled fallback even when the request fails.

Compare product slugs and SKUs across these sources, recording the source of each value.

- Read `frontend/src/data/baldrData.ts` at `FALLBACK_HOMEPAGE_DATA.products`. Distinguish product SKUs from nested variant SKUs.
- Read the product rows and update logic in `backend/catalog/management/commands/seed_baldr.py`. Inspect how existing slugs are handled before predicting the result of reseeding.
- For the local database, use a read-only query from the repository root.

```sh
python3 -c "import sqlite3; db=sqlite3.connect('file:backend/db.sqlite3?mode=ro', uri=True); print(*db.execute('SELECT slug, sku FROM catalog_product ORDER BY slug'), sep='\\n')"
```

If identifiers agree but a detail page differs, compare the affected fields in `backend/catalog/serializers.py` to the nested frontend product shape. Follow media paths into `frontend/public` and check alternate finishes only for affected products. Report the mismatched records and which user-visible route consumes them. For a requested repair, preserve admin-created records and verify both API-backed and fallback rendering. Exercise migrations or seed changes against a disposable copy first.
