# vpack6 — V03 gate fixes (default path / Git verify / log metadata / negatives)
Run from repo root (any cwd works, defaults resolve from script location):
  node split-gpt-source/vpack6/gate-v03.cjs --require-git --log-dir split-gpt-source/vpack6/logs
--require-git: live `git ls-tree <fixed-commit>` blob check for all 8 bound files
(omit only outside a git checkout; embedded git_blob check always runs).
