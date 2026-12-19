# City data: master record (read this first, update it last)

One place that shows what is added, what is pending and who is working on what, so no run repeats another.
Start of every run: `git pull`, read this file. End of every batch: update it, commit, push.

## Two jobs, two files (never mix them)

| Job | Writes only to | Detail record | Runs |
|---|---|---|---|
| Doctor lists (names from each hospital's own site) | `india/doctors.json` | `_source/metro-doctor-lists.md`, `_source/nagpur-doctor-lists.md` | the nightly round (about 22:47 IST) |
| Facility cards (5 to 8 main hospitals per city: phone, facilities, source) | `india/city-hospitals.json` (and its copy in `_source/swasthya-map/frontend/public/`) | `_source/city-queue.json` (done and todo) | the Tuesday night run, 20:47 IST |

A run that is doing one job does not edit the other job's file. Both jobs use the same hospital websites, so check the other job's column before searching a hospital again.

## Counts (rewritten by `python3 _source/city-progress.py`, do not edit by hand)

<!-- COUNTS-START -->
Totals: 21 cities, 122 hospitals with doctor lists, 14259 doctors.

| City | Doctor lists: hospitals | Doctors | Facility card (city-hospitals.json) |
|---|---|---|---|
| Nagpur | 20 | 1128 | yes |
| Jabalpur | 8 | 186 | yes |
| Bhopal | 1 | 151 | yes |
| Indore | 4 | 209 | yes |
| Mumbai | 11 | 2129 | no |
| Delhi | 8 | 2043 | no |
| Chennai | 6 | 970 | no |
| Bengaluru | 6 | 806 | no |
| Hyderabad | 5 | 510 | no |
| Kolkata | 10 | 922 | no |
| Pune | 5 | 767 | no |
| Ahmedabad | 4 | 191 | no |
| Lucknow | 5 | 681 | no |
| Jaipur | 5 | 571 | no |
| Chandigarh | 2 | 145 | no |
| Raipur | - | - | no |
| Varanasi | - | - | no |
| Patna | 4 | 256 | no |
| Bhubaneswar | 5 | 635 | no |
| Guwahati | - | - | no |
| Surat | - | - | no |
| Vadodara | - | - | no |
| Visakhapatnam | - | - | no |
| Kochi | 5 | 896 | no |
| Coimbatore | 4 | 570 | no |
| Madurai | - | - | no |
| Vellore | 2 | 265 | no |
| Puducherry | - | - | no |
| Mohali | 2 | 228 | no |
<!-- COUNTS-END -->

## Cities with no doctor list yet (start here, nightly round)

Raipur, Varanasi, Guwahati, Surat, Vadodara, Visakhapatnam, Madurai, Puducherry.

## Pending in cities already started (doctor lists)

- Mumbai: Reliance P to Z, Lilavati, Jaslok, Hinduja smaller specialities; Hinduja Khar, Kokilaben Navi Mumbai, Fortis Hiranandani Vashi.
- Delhi: complete Apollo, Max Saket, Manipal Dwarka; Medanta Gurugram, Fortis Memorial Gurugram, Max Patparganj, RML, LNJP.
- Bengaluru, Chennai, Hyderabad, Kolkata: partial lists to fill with a browser (Apollo, MIOT, Manipal, AIG, CARE).
- Pune: Deenanath Mangeshkar, Sahyadri Deccan (pages blocked or script-only), Sassoon (not tried).
- Ahmedabad: CIMS, Shalby, Civil Hospital.
- Patna: IGIMS, PMCH. Bhubaneswar: AIIMS. Bhopal: AIIMS, Bansal, Chirayu. Jaipur: SMS Hospital. Kochi: Renai Medicity. Coimbatore: Ganga. Jabalpur: NSCB. Indore: MY Hospital.
- Continental Hyderabad, Rajiv Gandhi Government General Hospital Chennai.
- Nagpur: GMC super-speciality pages not published yet; other branches (NewEra, Midas, Suretech) not matched.

Full lists with reasons are in the two detail records above. Move an item out of this list only when its doctors are in `india/doctors.json`.

## Pending (facility cards)

Every city still in `todo` of `_source/city-queue.json` has no card yet. Done so far: Nagpur, Jabalpur, Bhopal, Indore.

## Claims (so two runs never take the same item)

Before starting a hospital or a city, add one line below, commit and push it to main first. Remove the line when the batch is merged.
Ignore a claim older than 3 hours (that run probably stopped). Format: `date time IST | job | city or hospital | who`.

(no active claims)

## Rules

1. Take only things that are not in the counts table, not under Pending as done, and not claimed.
2. Doctor names only from the hospital's own website. Never a listing site, no stored ratings, no invented doctors.
3. After every batch of about 3 hospitals or cities: validate the JSON, update this file, commit, push, check the Vercel status.
4. If a step is refused or needs approval, write `WAITING FOR APPROVAL: ...` in the detail record and carry on.
