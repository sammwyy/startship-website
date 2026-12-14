# Shared branding snapshot

`fallback/` is an unmodified, complete snapshot of
[`sammwyy/startship-branding`](https://github.com/sammwyy/startship-branding).
`REVISION` identifies its source commit; it is an emergency offline fallback,
not a lockfile or the revision selected for normal builds.

Every Astro build and dev-server start shallow-clones `main` once into a
temporary directory. The manifest and every asset come from that checkout.
Only after validation does the complete bundle replace `public/branding/`.
If Git, the network, or the remote bundle fails, the entire checked-in fallback
is used instead; partial downloads never mix with the previous build's assets.
Temporary clones and generated assets are not committed.

The generated `/branding/source.json` and build log identify the selected
commit and whether it came from `main` or the fallback. The site only serves
local brand files (logos are inlined at build time); visitors make no branding
requests to GitHub. This is independent of the existing runtime release badge.

To refresh the fallback when desired, copy a validated checkout's `assets/`,
`manifest.json`, `manifest.schema.json`, and full commit SHA in `REVISION` into
`fallback/` and commit the snapshot together. Normal branding updates need only
the shared repo to change and the website to rebuild, not this refresh.
