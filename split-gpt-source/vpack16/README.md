# vpack16 V05 function omission/duplication mapping
Baseline clean clone 4c3e3e0b577588982977b980cb4dc5cf541b039b (vpack15, V04 PASS limited scope).
Run: node split-gpt-source/vpack16/gate-v05.cjs
     node split-gpt-source/vpack16/neg-test.cjs
     python3 split-gpt-source/vpack16/verify-hashes.py
Regenerate CSVs: node split-gpt-source/vpack16/build-inventory.cjs
