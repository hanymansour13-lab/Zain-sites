# Zain Sites (web app)

Offline phone app for Zain FLM site search, filters, map and directions.
This repository holds only the app. It contains no site data: each phone
loads the data file (zain-sites.html from the FLM portal, Sites > Offline
maps) into its own storage, and the data never leaves the phone.

iPhone: open https://hanymansour13-lab.github.io/Zain-sites/ in Safari,
Share > Add to Home Screen, open Zain Sites from the Home Screen, then
choose the data file (saved to Files).

Source of truth: mobile/www in the portal repository. Bump VERSION in sw.js
when any file changes so phones pick up the new app.
