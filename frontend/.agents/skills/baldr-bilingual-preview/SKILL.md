---
name: baldr-bilingual-preview
description: Verify changed Baldr pages in a browser across Persian RTL and English LTR, especially shared routes, product navigation, showroom redirects and consultation forms.
---

# Verify a bilingual Baldr preview

Identify the changed journey and the preview URL. For local work, start the existing Next.js app from `frontend` if needed. Read the corresponding route under `frontend/src/app` and its `en` entry. English pages commonly re-export the Persian route component, so shared changes can affect both.

Open the same route and product or project slug in both languages. Check the language switch destination, visible language, reading direction, alignment and mixed-direction technical values such as SKU, CCT or IP rating. At a narrow viewport, exercise the affected controls and check overflow. For a showroom change, verify the final localized about route and the visible showroom anchor after navigation.

For a data-dependent change, inspect the actual homepage, list or detail response in the browser. Distinguish first paint with bundled data from the rendered state after the response. For a form change, use an isolated local backend or mocked responses for success, validation failure and offline behavior. Compare each visible outcome with the HTTP result. Use synthetic input and reserve real consultation submissions for an explicitly requested live test.

Record the tested URLs, viewport, API state and observed outcomes. State which checks were static if an interactive browser or backend was unavailable.
