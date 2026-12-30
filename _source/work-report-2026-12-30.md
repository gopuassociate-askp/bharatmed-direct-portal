# BharatMed Direct: directory work report
Period: 29 Dec 2026, 13:24 to 30 Dec 2026, about 07:20 (IST). Counts come from the repository history. Commits signed "Claude" are this session; commits signed gopuassociate-askp are Duet. The "bharatmed-bot" commits only rebuild the shard files and add no data.

## India (india/doctors.json)
| | Hospitals | Doctors | Cities |
|---|---|---|---|
| Start (29 Dec 13:24) | 380 | 44,704 | 156 |
| Now | 506 | 58,910 | 192 |
| Added | +126 | +14,206 | +36 |

Who added what (net change in doctors.json):
- This session: +73 hospitals, +8,078 doctors, in 97 commits touching the file.
- Duet: +53 hospitals, +6,128 doctors, in 20 commits touching the file.

This session: medical-college faculty lists from each college's own pages (GMCH Chandigarh, GMC Haldwani, RIMS Ranchi, CIMS Bilaspur, GMC Anantnag and Srinagar, SMIMS Gangtok, Zoram MC, AGMC Agartala, Safdarjung, JIPMER, Grant GMC/Sir JJ, Bharati Pune and Sangli, MGM Kamothe, RGCI Delhi, Aravind Madurai, GITAM Visakhapatnam, Dr. Vasantrao Pawar Nashik, Yenepoya, KMC Mangaluru, Al-Ameen, Navodaya, Ramaiah, Amala, SDM Dharwad, Amrita Faridabad and Kochi), plus the Apollo official lists (about 35 units).
Duet: Manipal group (about 18 hospitals incl. Bengaluru units, Gurugram, Mysuru), Believers Church Thiruvalla, Aster Kottakkal and Ongole, PIN-blank districts (Kurnool, Srikakulam, Vizianagaram, Nizamabad, Anantapur), PMCH and IGIMS Patna, AIIMS Bhubaneswar and Bibinagar, NIMS Hyderabad, SCB Cuttack, MKCG Berhampur, NSCB Jabalpur, RCC Thiruvananthapuram, KMC Warangal, short-list fills (about 24 hospitals, doctor-list parts 65 to 68), new Gangtok and Port Blair entries.

Known problem: three Manipal Bengaluru entries (Kanakapura Road, Electronic City, Yelahanka) have empty ids, so the site shows no doctors for them.

## Abroad (abroad/doctors.json, hospitals-abroad.json)
| | Hospitals with doctors | Doctors | Countries |
|---|---|---|---|
| Start | 5 | 559 | not recorded |
| Now | 100 | 14,617 | 21 |

All abroad commits are from this session (63 commits to hospitals-abroad.json, 67 to abroad/doctors.json); Duet made none.
Doctors by country: UAE 4,563; Turkey 1,906; Malaysia 1,543; Saudi Arabia 1,193; Pakistan 1,140; Sri Lanka 1,019; Bangladesh 571; Nepal 565; Maldives 426; Qatar 340; Singapore 254; UK 231; Bahrain 175; Oman 151; Kenya 129; Jordan 117; Uzbekistan 115; Kuwait 82; Thailand 81; Iraq 9; Uganda 7.
Listed abroad hospitals: 118 in 25 countries and 52 cities; 18 of them have no doctor list yet (Iraq, Uzbekistan, Oman, Kenya, Somalia, Turkmenistan, Nigeria, Yemen).

## Postal codes (this session)
- postal/systems.json: 195 countries; 140 with a national code format, 49 with no national code, 6 blank. Formats come from general knowledge and are not verified.
- postal/india-pin-prefix.json: all 411 three-digit PIN prefixes have hospitals; 285 have no doctors (Duet is filling these).
- postal/abroad-city.json: 52 cities, 26 with a postal code.
- Abroad hospitals with a postal code: 40 of 118. Malaysia is complete; Turkey 5 of 20.
- postal.html: search page by code, not tested on a phone.

## Contribution window (this session)
- contribute.html (form), _source/contribute-check.js (checker), server receiver in _source/doctor-finder/web.mjs and switch-on script contribute.sh. Not switched on yet: it needs the one-line script run on the Sada Sneha server. The site does not yet display accepted names.

## Blocked or skipped
Sites that were unreadable (JavaScript-only or robots-blocked), such as Bumrungrad, Shifa Islamabad, Evercare Lekki, Kenyatta National: see _source/city-progress.md. Aggregator sites were not used.

## Still open before launch
Freshness system (checked dates, monthly check, report button); the server step above; the three empty-id Manipal entries; doctor review of knowledge pages; separate Razorpay live key; repo is public (decide on private); new Play Store signing key; Vercel deploy status not verified from here; postal.html and contribute.html phone tests; legal review of consent wording; Hindi strings for CGHS.
