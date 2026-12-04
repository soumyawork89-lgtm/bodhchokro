# BodhChokro v61 — Linguistic refinement and regression audit
4 December 2026. Local reconstructed v60 baseline (v59 linguistic engines), v61 candidate.

## 1. Original 1,000-case browser regression
| Analyzer | Trials | Baseline pass | v61 pass | Unresolved | Mismatch | Fixture limit |
|---|---:|---:|---:|---:|---:|---:|
| POS | 80 | 80 | 80 | 0 | 0 | 0 |
| NER | 80 | 79 | 79 | 0 | 1 | 0 |
| Nominal | 80 | 80 | 80 | 0 | 0 | 0 |
| Verb | 80 | 52 | 57 | 0 | 3 | 20 |
| Compound | 50 | 26 | 29 | 21 | 0 | 0 |
| Derivation | 60 | 53 | 57 | 3 | 0 | 0 |
| Sandhi | 60 | 49 | 51 | 9 | 0 | 0 |
| Karak | 60 | 54 | 58 | 0 | 2 | 0 |
| Phrase | 60 | 60 | 60 | 0 | 0 | 0 |
| Sentence | 60 | 40 | 58 | 0 | 2 | 0 |
| Syntax | 80 | 72 | 76 | 4 | 0 | 0 |
| Semantic parser | 80 | 44 | 68 | 8 | 4 | 0 |
| Semantic lab | 60 | 47 | 60 | 0 | 0 | 0 |
| Pragmatics | 60 | 60 | 60 | 0 | 0 | 0 |
| Bodhi | 50 | 46 | 49 | 1 | 0 | 0 |
| Total | 1000 | 842 | 922 | 46 | 12 | 20 |

80 previously nonpassing cases now pass; no previously passing assertion regressed. 92.2% is a targeted regression assertion rate, not overall linguistic accuracy.

## 2. Expanded benchmark
| Analyzer | Assertions / trials | Baseline | v61 | Coverage type |
|---|---:|---:|---:|---|
| POS | 3000 | 3000 | 3000 | 3000 constructed sentences, shared engine |
| Syntax | 3000 | 1800 | 2050 | 3000 constructed sentences, shared engine |
| Semantic parser | 3000 | 1095 | 1810 | 3000 constructed sentences, shared engine |
| NER | 3000 | 2880 | 2880 | 3000 name-context sentences |
| Verb | 3000 | 2992 | 2997 | 2940 source retrieval + 60 curated form assertions |
| Nominal | 3000 | 3000 | 3000 | 80 curated seeds; repeated whitespace/Unicode trials |
| Compound | 3000 | 1560 | 1740 | 50 curated seeds; repeated whitespace/Unicode trials |
| Derivation | 3000 | 2650 | 2850 | 60 curated seeds; repeated whitespace/Unicode trials |
| Sandhi | 3000 | 2450 | 2550 | 60 curated seeds; repeated whitespace/Unicode trials |
| Phrase | 3000 | 3000 | 3000 | 60 curated seeds; repeated whitespace/Unicode trials |

30,000 assertions/trials per build across ten analyzers (not 30,000 unique sentences). The three sentence assertions reuse the same 3,000 constructed inputs. NER has 3,000 positive name-context inputs; 2,940 verb checks measure retrieval of source-record lemmas and 60 check curated lemmas. Word robustness repeats the earlier 50–80 seeds per analyzer with Unicode normalization and whitespace variants; some variants are identical. These are not independent linguistic examples. All 14 routes and Bodhi have the 1,000-case form-level regression coverage; 3,000 expanded trials each are not yet completed for Karak, Sentence Analyzer, Semantic Lab, Pragmatics Lab and Bodhi. No false claim of 45,000 distinct inputs. Expanded tests call the actual shared/specialist APIs; original regression submits real forms in Chromium.

## 3. Changes made
- Curated standard finite lemma mappings for selected verbs; retained source CSV. Selected common nonstandard/misidentified source mappings are filtered at runtime; this is not a general morphological correction of every dialect.
- Added typed lexical evidence and three supported compound candidates (জলস্থল, আলোছায়া, মাতৃভাষা).
- Improved subject reporting for supported polar-question structures; tree retains the particle.
- Added a restricted beverage-object reading of খাওয়া for common explicit beverage objects.
- Public aggregate report loads automatically; privacy choices in collapsed footer; Google tracking remains opt-in. Existing measurement ID and reporting URL retained in HTML.

## 4. Remaining problems
- 1,190/3,000 semantic inputs remain unresolved: motion-verb valency, তো-host composition and question-force coverage are important gaps. 950/3,000 subject-span assertions still miss.
- 120/3,000 positive NER assertions miss; NER was not modified in this patch. The new set does not measure false-positive rate.
- শুনি, শুনছি, শুনেছেন still miss the expected lemma. Source retrieval is not independent ground truth.
- Compound and Sandhi coverage remains incomplete. Some candidates are project annotations rather than expert-reviewed dictionary entries.
- 20 original verb-frame checks remain resource-limited.

## 5. Checks appended after results
| Check | Result | Evidence |
|---|---|---|
| JS syntax: linguistic-v61.js | PASS | node --check passed |
| JS syntax: app-semantics-v44.js | PASS | node --check passed |
| JS syntax: grammar-v36.js | PASS | node --check passed |
| JS syntax: pos-v50.js | PASS | node --check passed |
| JS syntax: syntax-v49-generator.js | PASS | node --check passed |
| JS syntax: semantics-v49-generator.js | PASS | node --check passed |
| JS syntax: rule-validation-v52.js | PASS | node --check passed |
| JS syntax: analytics-v60.js | PASS | node --check passed |
| Route pos | PASS | Workspace open / route selection |
| Route ner | PASS | Workspace open / route selection |
| Route nominal | PASS | Workspace open / route selection |
| Route analyzer | PASS | Workspace open / route selection |
| Route compound | PASS | Workspace open / route selection |
| Route derivation | PASS | Workspace open / route selection |
| Route sandhi | PASS | Workspace open / route selection |
| Route karak | PASS | Workspace open / route selection |
| Route phrase | PASS | Workspace open / route selection |
| Route sentence | PASS | Workspace open / route selection |
| Route syntax-v34 | PASS | Workspace open / route selection |
| Route semantic-parser | PASS | Workspace open / route selection |
| Route semantic-lab | PASS | Workspace open / route selection |
| Route lab | PASS | Workspace open / route selection |
| Public stats automatic iframe | PASS | https://script.google.com/macros/s/AKfycbwIyhAgrri1yQp_XR4OGUslvgp8DWixQI6O9lBUtaUml60aliXuJFZpGd17DoajSGqGug/exec |
| Correct measurement identifier | PASS | G-T98Y2W86KN |
| Privacy controls collapsed | PASS | {'cfg': {'measurementId': 'G-T98Y2W86KN', 'publicStatsUrl': 'https://script.google.com/macros/s/AKfycbwIyhAgrri1yQp_XR4OGUslvgp8DWixQI6O9lBUtaUml60aliXuJFZpGd17DoajSGqGug/exec'}, 'src': 'https://script.google.com/macros/s/AKfycbwIyhAgrri1yQp_XR4OGUslvgp8DWixQI6O9lBUtaUml60aliXuJFZpGd17DoajSGqGug/exec', 'privacy': False, 'gtag': 'undefined', 'old': False} |
| No analytics startup without consent | PASS | undefined |
| Consent enable / revoke | PASS | {'enabled': True, 'events': [['event', 'bc_analysis_pos', {'send_to': 'G-T98Y2W86KN', 'page_location': 'https://soumyawork89-lgtm.github.io/bodhsutra/', 'page_referrer': 'https://soumyawork89-lgtm.github.io/bodhsutra/', 'page_title': 'BodhChokro'}]], 'disabled': True} |
| Fixed category event, no submitted text | PASS | [['event', 'bc_analysis_pos', {'send_to': 'G-T98Y2W86KN', 'page_location': 'https://soumyawork89-lgtm.github.io/bodhsutra/', 'page_referrer': 'https://soumyawork89-lgtm.github.io/bodhsutra/', 'page_title': 'BodhChokro'}]] |
| Shared core invariant sample | PASS | 60/60 no issue in implemented checks; not linguistic validation |
| No captured page exceptions | PASS | [] |

30/30 post-test checks passed. The invariant check used 60 sampled sentences, not all possible linguistic properties. Google tag request mocked for privacy/event checks; iframe configuration verified, actual remote data and deployment not verified.

## 6. Reproduction and limitations
Use archived v49/v50 packages and all v50–v60 patches, original verbs.csv and complex_predicates.csv, and the v60 counter hotfix. The test harness preserves HTML script order using data URLs; live lexical-sense file lexicon.js is replaced by an empty test-only fixture, missing sequence_verbs.csv and grammar-lexicon-v33.json receive 404. Live inventory searches, microphone, actual analytics, and full expert semantic equivalence remain untested. Some prior archive metadata and source data are incomplete. No fixture or test dataset is included in the runtime update. This is exploratory regression engineering, not a held-out accuracy benchmark. See scripts and JSONL logs for exact case outcomes.
