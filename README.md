# engineering-cpi

Continuous platform improvement: where the platform's engineering is planned and recorded.

## Layers

- `main`: where the work stands (`where-it-stands.md`), the backlog of
  tasks (`backlog/`), the record of the work.
- `template`: the model task, the skeleton a task layer is made from.
- `task/<label>`: a work in progress, made from `template`.

## A task layer

1. Made from `template`; its work is written in the layer only.
2. Nothing outside the layer depends on its files, paths or commits.
3. What leaves it names where it lands: code goes to its package's or
   module's repository; a record copied into `main` names the task,
   the packages and their commits there.
4. On completion: its record copied into `main`, the layer deleted.

## The sources

Each package and module in its own repository (`haiccing/…`,
`splectrum/…`, `pear-full-square/…`); the rules in
`haiccing/base-docs-hdlc`.
