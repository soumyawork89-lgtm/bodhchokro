# v63.4 correction and checks

POS: known supported lexical categories are separated from statistical guesses; a small reviewed noun supplement includes পতাকা. Unknown forms retain ranked estimates, not verified finite-verb tags. Modifier display separates category from syntactic function; determiner, numeral and genitive are not automatically adjectives.

Sandhi: six reversible, restricted constituent-class transformations plus two exceptional pairs. Generated forms are candidates, not proof of lexical attestation. Exact গিরীশ = গিরি + ঈশ is retained, গিরিশ receives a spelling hint rather than a fabricated split. The anusvara treatment is a subset of ব্যঞ্জনসন্ধি. Sources consulted: https://zntext.com/learn/nctb/c7/bangla-grammar/ch04 ; https://www.chakribangla.com/bcs-preliminary-preparation/bangla-bhasha-o-shahityo/shondhi.html ; https://wbpanchayat.dascoaching.in/2026/07/bangla-byakaran-shondhi.html?m=1 . Rules independently implemented; no source corpus copied.

## Results
Original 1000 assertions: 922 passed, 46 unresolved, 12 mismatches, 20 fixture-limited. Changes versus v63.3: 0 individual statuses.

## Post-test checks
102/102 targeted local browser assertions: 30 split submissions, 30 join submissions, 30 shared API checks, 12 POS/modifier/uncertainty/spelling checks. Zero captured browser exceptions. Six changed/new JS runtime files passed Node syntax checks.

Limitations: fixture-based browser run using recovered local resources; not live deployment. Not exhaustive Sandhi or POS coverage, not gold-standard accuracy. No full 30,000 assertion rerun. Some generated combinations may be unattested; reviewed constituent lists restrict inference.
