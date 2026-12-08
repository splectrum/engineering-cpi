# backlog/

The tasks that have come up and need doing, a line each, the first the next.

- `tools-into-packages`: `sources/` in CPI, ignored, filled by `scripts/sources.js` from the repositories; the build chain (assembly, bundle, release, the Platform State Report) run against it, without dev-env-3.
- `identical-copies`: a package's module copies identical to the module, state included (`package-assemble.js`, `platform-state.js`).
- `engineering-cpi-package`: `haiccing/base-engineering-cpi` (its module `pear-full-square/base-engineering-cpi`), CPI's functionality as a package, invoked through its entries; its first entry `/next` (on `main`: the tasks in progress and their next action, else the backlog's first; on a task layer: the step in hand and its next action), run at each transition; developed, signed off, released. The lifecycle tools (the Platform State Report, the testing flow, the task layers, release) join it as they move.
- `engineering-platform`: `haiccing/base-engineering-platform` (its module `pear-full-square/base-engineering-platform`), the SPLectrum engineering platform as data: every organisation, package and module and its state, loaded into an mrepo and selected with XPath; the Platform State Report a selection over it; the builder and CPI ask it rather than carrying `tools/lib/orgs.js` and `ours.js`.
- `environment-setup`: the environment's setup script building the tool packages at their release commits, so every session starts with them.
- `task-layer-tools`: the scripts not yet written or not yet complete: `ripple.js` (step 14); `push.js` checking each module's repository against its base; the Bare runtime in `scripts/`' dependencies, so a session needs no other repository.
- `working-setup-rules`: `base-docs-hdlc` given the working setup (CPI, its layers, `model-task/`'s steps, `scripts/`); its pages naming the old setup brought to it: products changed in a layer and pushed by local; the change in the package's module copy; `signoff.package` the package's pushed commit; a clear at step 0, a digest a task.
- `package-builder`: `haiccing/base-package-builder`, the one-package tools (a new package from its criteria, the template kept, modules assembled, the dispatcher, the bundle, the generic checks); `pkgm-base-manager`'s used part moved in.
- `testing-tools`: the testing flow (development within the principal package, integration over the packages whose minimal install includes it, regression), reading the Platform State Report; `ring-test.js` replaced; "Branches" rewritten.
- `roadmap-into-cpi`: `base-docs-roadmap`'s plan, tasks and backlog moved here; the roadmap package keeps the aim, the phases, the product.
- `decentralising`: the research's `pending` entries written into their packages; `known-issues` moved into them; the documentation packages' work state removed (`splectrum-dev-env-3-mycelium`, `steps/2-rebuild/research-*.md`).
- `template-facets`: the template listing every facet a package can have and the tools for each; the how-tos of one package moved to it.
- `dev-on-haicc`: CPI run on the platform: deployed from its package as an mrepo, its layers the mrepo's, its entries protocol actions, its records typed.
- `mrepo-git-exchange`: import and export between an mrepo and a plain git repository: the repository's permanent branch (`main`) mounted at a position in the mrepo's `main`, its history merged in and split back out (as `tools/products.sh` splits a folder today), the commit hashes changing; its transient branches (task layers) not carried; the mount point's variant naming a repository; what makes CPI's move onto the platform an import.
- `vision-working-setup`: `base-docs-vision` given the direction: the lifecycle package, CPI, a task layer per work in progress.
- `packages-and-modules`: the principal of a module carried ahead of its package; 13 modules without one.
- `uri-deploy`: its remaining steps: `base-docs-uri` deployed with the runtime, `base-request-read-only`, `base-protocol-info`.
- `processing-core`: `base-docs-vision`'s processing core: the interfaces the constant layer, request engines their implementations.
