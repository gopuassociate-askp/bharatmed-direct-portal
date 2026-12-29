# Night work prompt (standing instruction from Satyend, 29 Dec 2026)

Goal: keep adding hospitals and doctors, India and abroad, until the weekly credits renew (30 Dec 07:30 IST). Hard stop 07:20 IST.

Rules
1. Never end a turn early. Work through at least 20 tool calls per turn, then end with a 2-line status. The next ping wakes you in about 15 minutes.
2. Sources: the hospital's own website or an official government page only. No listing sites, ratings or reviews. Never invent a doctor.
3. If a site needs permission, has a bot check, an expired certificate or a script that will not load, skip it, note it under "blocked" in `_source/city-progress.md`, and move on at once. Do not bypass.
4. Abroad: `abroad/doctors.json` + `hospitals-abroad.json` (country, city, hospital, doctors). Indian: `india/doctors.json` and its frontend copy (must stay equal, `cmp`). Do not commit shard files.
5. Fast method for sites that load doctors by script: use Chrome, browser_batch, one navigate plus one script per department, keep results in sessionStorage, read back in chunks of at most 900 characters.
6. Commit only data files and the progress file, `git pull --rebase`, then `git push origin HEAD:main`.
7. No ranking, no medicine names or doses, no patient data, no keys or passwords.
8. Plain English to the user. Half-hourly update until 22:30 IST, then a 05:55 wrap-up with totals against the 29 Dec 13:26 baseline (156 cities, 380 hospitals, 44,704 doctors).

Work list, in order
- Abroad: Tree Top and IGMH (Maldives); more Nepal, Bangladesh, Sri Lanka, Kenya, Nigeria, Iraq, Uzbekistan, Oman hospitals that list doctors on one page.
- India: government medical colleges and thin states (Goa, Meghalaya, Mizoram, Nagaland, Tripura, Himachal, Uttarakhand, Jharkhand, Haryana, Chhattisgarh, Bihar, Assam), hospital phone numbers, then CGHS hospitals from the end of the city order.

## Ping interval (29 Dec 19:00 IST)
Final decision (29 Dec 19:05 IST): keep the 15-minute ping, and make each work turn one continuous ~15 minutes of directory work (many tool calls) before ending. The 10-minute task could not be created.
