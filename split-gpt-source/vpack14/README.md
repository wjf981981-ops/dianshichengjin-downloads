# vpack14 V03 P0 P14/P15 six-log on-disk evidence
Fixed clone HEAD 82de193a5ecc9601d57b0603545d6ba76d2a7676 (vpack13).
P14 --log-dir DIR no positionals, P15 --log-dir=DIR no positionals.
Each: logs/p14logs|p15logs/{probe-run1,probe-run2,gate}.log = 6 files,
verified exist/nonempty/content-corresponding, manifest path/bytes/sha256 in
logs/p14p15-verify.stdout.log. Param regression P1-P15 15/15.
NO-GO maintained; V04 paused; not packaged/deployed.
