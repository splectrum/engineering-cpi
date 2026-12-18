# sources

The handler that implements `cpi/plan/sources`.

## Signature

- **Function**: `sources(exec, { args, flags })`, exported by the module.

## Attachments

- **sources**: the sources, `{ code: { repositories, cloned, fetched, removed, active }, refresh, root, release, bare }`, `root` `{ workspaces, list, packages, github, addons, aliases, omit }` and `release` `{ packages, orgs, composed }`, each `null` when kept.

## Known issues

- **Known issue**: the description of the attachment is too long, the answer carrying too much in one structure.
