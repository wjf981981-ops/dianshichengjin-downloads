# U04 canonical source

The six rollback and Setup fallback modules in this directory are the canonical U04 source inputs for `build-gpt.cjs`.

The split builder deletes and recreates `app/` from `../split-deep2/app`. After that copy it must restore these modules with `copy-u04-modules.cjs`, which validates the full source set before copying and verifies SHA-256 and size after each copy.

`hot-update.js` is not part of the U04 rollback module set. Test-only files such as `chain-upgrade-test.mjs` must not be copied into production.
