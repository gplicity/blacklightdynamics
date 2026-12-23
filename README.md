# Black Light Dynamics

This repository contains the corporate website for Black Light Dynamics. The site introduces the company and its approach, showcases Cascade as a product in development, and provides a way to get in touch.

## Editing the info bubbles

The small "i" bubbles on each icon read their wording from `bubbles.json`. To change a bubble, edit its `text` there. Each entry is matched to its icon by `label`, which must match the label on the page exactly; `.github/scripts/check-site.py` fails if it does not. Nothing in `bubbles.js` needs to change.
