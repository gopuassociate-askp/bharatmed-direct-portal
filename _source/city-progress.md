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
Totals: 181 cities, 475 hospitals with doctor lists, 54919 doctors.

| City | Doctor lists: hospitals | Doctors | Facility card (city-hospitals.json) |
|---|---|---|---|
| Nagpur | 23 | 1214 | yes |
| Jabalpur | 10 | 416 | yes |
| Bhopal | 5 | 908 | yes |
| Indore | 7 | 656 | yes |
| Mumbai | 20 | 3886 | yes |
| Delhi | 22 | 3839 | yes |
| Chennai | 21 | 2386 | yes |
| Bengaluru | 15 | 1588 | no |
| Hyderabad | 16 | 1689 | no |
| Kolkata | 13 | 1820 | no |
| Pune | 13 | 1909 | no |
| Ahmedabad | 11 | 1024 | no |
| Lucknow | 7 | 1046 | no |
| Jaipur | 11 | 949 | no |
| Chandigarh | 2 | 145 | no |
| Raipur | 5 | 463 | no |
| Varanasi | 2 | 278 | no |
| Patna | 9 | 899 | no |
| Bhubaneswar | 8 | 1291 | no |
| Guwahati | 7 | 778 | no |
| Surat | 3 | 271 | no |
| Vadodara | 5 | 442 | no |
| Visakhapatnam | 3 | 95 | no |
| Kochi | 6 | 1015 | no |
| Coimbatore | 4 | 570 | no |
| Madurai | 4 | 358 | no |
| Vellore | 2 | 297 | no |
| Puducherry | 3 | 630 | no |
| Mohali | 2 | 228 | no |
| Thiruvananthapuram | 5 | 495 | no |
| Ludhiana | 3 | 357 | no |
| Dehradun | 4 | 486 | no |
| Mangaluru | 2 | 310 | no |
| Mysuru | 2 | 250 | no |
| Srinagar | 2 | 299 | no |
| Jammu | 2 | 100 | no |
| Vijayawada | 3 | 250 | no |
| Ranchi | 4 | 361 | no |
| Gurugram | 6 | 693 | no |
| Navi Mumbai | 2 | 180 | no |
| Faridabad | 4 | 356 | no |
| Bathinda | 2 | 99 | no |
| Kanpur | 2 | 223 | no |
| Noida | 3 | 271 | no |
| Ghaziabad | 1 | 223 | no |
| Amritsar | 2 | 185 | no |
| Kalyan | 1 | 64 | no |
| Greater Noida | 1 | 46 | no |
| Rishikesh | 1 | 140 | no |
| Jodhpur | 1 | 154 | no |
| Kozhikode | 2 | 311 | no |
| Thrissur | 3 | 848 | no |
| Gorakhpur | 2 | 218 | no |
| Mangalagiri | 1 | 146 | no |
| Bilaspur (HP) | 1 | 65 | no |
| Panaji | 2 | 215 | no |
| Tiruchirappalli | 5 | 390 | no |
| Salem | 1 | 33 | no |
| Deoghar | 1 | 66 | no |
| Kottayam | 2 | 305 | no |
| Shimla | 1 | 139 | no |
| Dharwad | 1 | 168 | no |
| Manipal | 1 | 152 | no |
| Wardha | 2 | 408 | no |
| Karad | 1 | 197 | no |
| Tirupati | 2 | 530 | no |
| Imphal | 1 | 142 | no |
| Shillong | 1 | 63 | no |
| Aligarh | 1 | 183 | no |
| Udaipur | 1 | 62 | no |
| Nashik | 2 | 57 | no |
| Aurangabad | 2 | 133 | no |
| Thane | 3 | 290 | no |
| Kolhapur | 1 | 65 | no |
| Solapur | 1 | 396 | no |
| Agra | 2 | 249 | no |
| Meerut | 3 | 405 | no |
| Prayagraj | 1 | 152 | no |
| Rajkot | 3 | 170 | no |
| Ujjain | 1 | 160 | no |
| Bareilly | 1 | 130 | no |
| Moradabad | 1 | 21 | no |
| Jhansi | 1 | 113 | no |
| Bhavnagar | 1 | 288 | no |
| Jalandhar | 1 | 72 | no |
| Kalaburagi | 1 | 119 | no |
| Tirunelveli | 1 | 75 | no |
| Tiruppur | 1 | 41 | no |
| Warangal | 3 | 228 | no |
| Jamshedpur | 2 | 62 | no |
| Dhanbad | 1 | 41 | no |
| Durgapur | 1 | 108 | no |
| Asansol | 1 | 47 | no |
| Howrah | 1 | 53 | no |
| Nellore | 2 | 291 | no |
| Guntur | 2 | 278 | no |
| Cuttack | 2 | 282 | no |
| Bilaspur (CG) | 2 | 94 | no |
| Muzaffarpur | 1 | 98 | no |
| Amravati | 1 | 212 | no |
| Akola | 1 | 214 | no |
| Loni | 1 | 165 | no |
| Latur | 1 | 94 | no |
| Miraj | 1 | 83 | no |
| Nanded | 1 | 52 | no |
| Ratlam | 1 | 68 | no |
| Rewa | 1 | 92 | no |
| Kollam | 2 | 349 | no |
| Kannur | 1 | 108 | no |
| Thanjavur | 1 | 121 | no |
| Bagalkot | 1 | 423 | no |
| Kolar | 1 | 255 | no |
| Davangere | 1 | 313 | no |
| Tumakuru | 1 | 161 | no |
| Shivamogga | 1 | 347 | no |
| Kakinada | 2 | 171 | no |
| Rajahmundry | 1 | 30 | no |
| Karimnagar | 2 | 118 | no |
| Haldwani | 1 | 73 | no |
| Ambala | 1 | 197 | no |
| Karnal | 1 | 54 | no |
| Muzaffarnagar | 1 | 202 | no |
| Aizawl | 1 | 66 | no |
| Agartala | 2 | 235 | no |
| Gandhinagar | 1 | 66 | no |
| Burla | 1 | 133 | no |
| Darbhanga | 1 | 134 | no |
| Rajnandgaon | 1 | 48 | no |
| Durg | 1 | 89 | no |
| Kokrajhar | 1 | 67 | no |
| Barpeta | 1 | 85 | no |
| North Lakhimpur | 1 | 71 | no |
| Jorhat | 1 | 55 | no |
| Kohima | 1 | 37 | no |
| Kangra | 1 | 210 | no |
| Srinagar (Garhwal) | 1 | 51 | no |
| Kathua | 1 | 47 | no |
| Anantnag | 1 | 50 | no |
| Chamba | 1 | 38 | no |
| Balasore | 1 | 74 | no |
| Gwalior | 1 | 246 | no |
| Chhindwara | 1 | 39 | no |
| Siddipet | 1 | 194 | no |
| Bankura | 1 | 116 | no |
| Bardhaman | 1 | 68 | no |
| Ambedkar Nagar | 1 | 47 | no |
| Kannauj | 1 | 45 | no |
| Azamgarh | 1 | 56 | no |
| Talcher | 1 | 69 | no |
| Cooch Behar | 1 | 62 | no |
| Purulia | 1 | 74 | no |
| Diamond Harbour | 1 | 102 | no |
| Patiala | 1 | 143 | no |
| Faridkot | 1 | 115 | no |
| Nuh | 1 | 48 | no |
| Berhampur | 1 | 150 | no |
| Bibinagar | 1 | 73 | no |
| Raebareli | 1 | 66 | no |
| Rourkela | 1 | 27 | no |
| Karur | 1 | 10 | no |
| Aragonda | 1 | 2 | no |
| Dibrugarh | 1 | 76 | no |
| Silchar | 1 | 79 | no |
| Tezpur | 1 | 57 | no |
| Sasaram | 1 | 246 | no |
| Katihar | 1 | 169 | no |
| Hapur | 1 | 271 | no |
| Vijayapura | 1 | 165 | no |
| Udhampur | 1 | 34 | no |
| Solan | 1 | 138 | no |
| Raichur | 1 | 39 | no |
| Sangli | 1 | 192 | no |
| Handwara | 1 | 25 | no |
| Gangtok | 1 | 53 | no |
| Port Blair | 1 | 48 | no |
| Puri | 1 | 62 | no |
| Namakkal | 1 | 48 | no |
| Ariyalur | 1 | 35 | no |
| Theni | 1 | 71 | no |
| Dharmapuri | 1 | 91 | no |
| Dindigul | 1 | 19 | no |
<!-- COUNTS-END -->

## Priority now (from 24 Dec 2026 2:42 PM, replaces the order below until done)

The user's words: "Priority now: doctor lists of government hospitals. Start with the government medical colleges and district hospitals of cities that already have lists. Examples: NSCB and the district hospital in Jabalpur, Hamidia and AIIMS in Bhopal, MY Hospital in Indore. Then do government hospitals of other state capitals. Use only each hospital's own website, and write to india/doctors.json as before."

1. Government medical colleges and district hospitals in cities that already have lists. Start: NSCB Medical College and the district hospital (Victoria) in Jabalpur; AIIMS Bhopal (Hamidia is already live with 151); MY Hospital / MGM Medical College Indore. Then the other covered cities, using the NMC list to find each government college.
2. Government hospitals in the other state capitals.
3. Then back to the order below: left-out cities, towns, abroad.

Done 25 Dec 2026 (part 26): MGM/MY Indore, LTMG Sion, Nair, JJ Mumbai (KEM Mumbai filled to 259), MAMC/LNJP, RML, LHMC, UCMS-GTB, GIPMER Delhi, NRS Kolkata (SSKM filled to 287), RIMS Ranchi, Gandhi and Osmania Hyderabad, Stanley Chennai, BJMC Civil Ahmedabad, GMC Surat, SSG Vadodara, GSVM Kanpur.
Still partial (add only missing doctors): MGM/MY Indore (radiology and super-specialities; MYH roster PDF is in an old Hindi font), LTMG (pulmonary, paediatric surgery, radiology, surgical gastro, urology), Nair (OBGY onward), JJ (cardiology, nephrology, neurosurgery, plastic, skin, ENT, dental, chest), KEM (dental, transfusion), NRS (11 departments), SSKM (other departments on ipgmer.gov.in), LHMC (surgery onward), Stanley (most departments), BJMC Civil (psychiatry, skin, anaesthesia, radiology, chest, emergency), GMC Surat (only medicine and paediatrics), SSG Vadodara (eye, ENT, psychiatry, skin, chest, anaesthesia, radiology, dental), Osmania (paediatrics, OBG, eye, ENT, psychiatry, chest and cancer units work at other hospitals; names are on the same PDF).
Done 25 Dec 2026 (part 27): GMC Amritsar, GMC Jammu, PDU Rajkot, GMC Thrissur, GMC Kottayam, Rajaji Madurai, GGH Vijayawada, GMCH Guwahati, Ambedkar/JNM Raipur, Doon Dehradun; state capitals Zoram Aizawl, AGMC Agartala, GMERS Gandhinagar.
Also partial: GMC Jammu (most department pages did not answer), PDU Rajkot (cardiology, neurology, urology, plastic, emergency say coming soon), GMC Kottayam and Rajaji Madurai (about 15 departments each not read), GGH Vijayawada (ortho, psychiatry, radiology, super-specialities), AGMC Agartala and GMERS Gandhinagar (several pages refused).
Done 25 Dec 2026 (part 28): NMCH Patna, GMC Srinagar/SMHS, CNCI Kolkata, SVMC Ruia Tirupati, Jayadeva Bengaluru, Kilpauk and Omandurar Chennai. Partial: Tirupati (eye, ENT, anaesthesia, radiology, skin, psychiatry, emergency, paediatric surgery), Kilpauk (about 20 departments at kilpaukmedicalcollege.ac.in/departments.php), Omandurar (super-speciality departments not on the college site).
Filled 25 Dec (part 29): Kilpauk (still unread: dentistry, diabetology, rheumatology, emergency, PMR, microsurgery, anaesthesia, radiology), Stanley (still unread: OBG PDF has no text, second ENT page, emergency, paediatric neurology, anaesthesia; cardiology, neurology, nephrology, medicine unreadable), NRS (still unread: cardiac anaesthesia, PMR). Kottayam missing departments collected (110 names) but held back: several pages say last updated 12-06-2023.
Filled 25 Dec (part 30): Nair (still unread: radiation oncology, rheumatology), JJ (still unread: cardiology, skin, ENT; pages need JavaScript), Rajaji Madurai (still unread: anaesthesia, radiology, chest, emergency, vascular, neonatology, PMR), BJMC Civil Ahmedabad (anaesthesia shows 25 of 34).
Done 25 Dec (part 31): KAPV Tiruchirappalli, Guntur GMC (partial: ENT, eye, skin, psychiatry, chest, anaesthesia, radiology, dental not taken), CIMS Bilaspur (partial: ortho and paediatrics staff lists are scanned images; surgery head differs between the site's own pages).
Done 29 Dec night (part 67, Part C missing departments, in his Chrome): SS Medical College Rewa +48 (surgery with urology, plastic, neuro and paediatric surgeons, orthopaedics, OBG, anaesthesia, neurology); Tripura Medical College Agartala +43 (anaesthesia, dentistry, dermatology, OBG, eye, paediatrics, radiology). PGIMER Chandigarh: the OPD schedule comes only as a PDF after a form, and no faculty list was found, so it stays partial. NIMSR Kohima and GMC Jammu not tried. WAITING: Vercel answered "Deployment rate limited, retry in 24 hours" for commit 8f6724c (29 Dec about 11:15 PM IST), after many pushes today; the data is in git and goes live with the next deployment that Vercel accepts. Fewer, larger pushes would help until then.
Tried 29 Dec night (main chat, in his Chrome), nothing added: NMCH Patna (its listed site nmchpatna.org is now an unrelated guide site, no official site found); MGMCRI Puducherry (faculty pages show an unfilled template, no names); Mahavir Hospital Surat (no own website found, only listing sites); Goa Medical College (gmc.goa.gov.in does not answer; Goa Dental College's own list has only 9 doctors); JNIMS Imphal (no own website found). RIMS Imphal checked against its Sept 2025 list: already complete. Abroad left alone tonight because another run added abroad hospitals this evening.
Done 30 Dec early morning (part 68, main chat round in his Chrome, his plan credit allowed until 7 AM): 2,104 doctors. Short lists and missing departments filled (24): Nagaland Institute of Medical Science and Research Kohima +7; All India Institute of Medical Sciences Guwahati +15; Sterling Hospital Ahmedabad +36; Continental Hospitals Hyderabad +129; CARE Hospitals Bhubaneswar +51; CARE Hospitals Hyderabad +83; CARE Hospitals Visakhapatnam +31; Ramkrishna CARE Hospitals Raipur +60; Manipal Hospitals Salt Lake Kolkata +135; Manipal Hospitals Dhakuria Kolkata +133; Manipal Hospitals Broadway Kolkata +145; Manipal Hospitals EM Bypass Kolkata +98; Sree Chitra Tirunal Institute for Medical Sciences and Technology Thiruvananthapuram +34; Meenakshi Mission Hospital and Research Centre Madurai +38; Zydus Hospital Ahmedabad +129; Paras HEC Hospital Ranchi +17; KIMS Hospital Rajahmundry +2; VPS Lakeshore Hospital Kochi +75; Bhailal Amin General Hospital Vadodara +17; Aster Ramesh Hospital Vijayawada +4; Naruvi Hospitals Vellore +32; Medicover Hospitals Warangal +11; Sunshine Global Hospital Surat +41; Nemcare Hospital Guwahati +72. New hospitals (13): Central Referral Hospital Gangtok 53; G B Pant Hospital Port Blair 48; Paras Hospital Gurugram 79; Marengo Asia Hospitals Gurugram 40; Marengo Asia Hospitals Faridabad 38; Asian Hospital Faridabad 83; Marengo CIMS Hospital Ahmedabad 85; HCG Hospitals Ahmedabad 19; KD Hospital Ahmedabad 121; Sterling Hospital Vadodara 38; Sterling Hospital Rajkot 31; Sterling Cancer Hospital Vadodara 24; Manipal Hospital Mysuru 50. Balco Raipur and Manipal Jaipur and Bhubaneswar checked: already complete.
Done 30 Dec 6:25 to 7:30 AM (part 69, main chat round in his Chrome, his plan credit allowed until 7:30 AM): 1,944 doctors in 25 new hospitals. From each unit's own Manipal Hospitals doctor list (17 hospitals, 1,470 doctors): Manipal Hospital Whitefield Bengaluru 121; Yeshwanthpur Bengaluru 96; Hebbal Bengaluru 114; Sarjapur Road Bengaluru 107; Varthur Road Bengaluru 107; Malleshwaram Bengaluru 78; Jayanagar Bengaluru 76 (page 4 of its list shows no doctors on the site); Millers Road Bengaluru 95; Kanakapura Road Bengaluru 115; Electronic City Bengaluru 68; Yelahanka Bengaluru 120; Manipal Hospital Gurugram 69; Manipal Hospital Mangaluru (KMC Hospital Ambedkar Circle) 132; Manipal Hospital Ghaziabad 55; Manipal Hospital Patiala 47; Manipal Hospital Siliguri 43; Manipal Hospital Doddaballapur 27. Checked, nothing added: Manipal Goa (already complete); Manipal Rangapani Siliguri (13 doctors, under the size limit). PIN code check (his ask, 30 Dec 6:56 AM): see _source/pin-blank-check.md. Of 411 PIN prefixes in india/hdata/pin3.json, none is blank for hospitals; 268 show no doctors. 40 of those have doctors under another city name (for example Gurgaon district and Gurugram), which needs a district-to-city match in the app, not new data; 228 PIN prefixes (213 districts) have no doctor list yet. Filling the biggest of these districts is the next round's first job; Filled so far: Malappuram (Aster MIMS Hospital Kottakkal 108, from the Aster group's own doctor pages), which fixes PIN 676 and 679; Prakasam district (Aster Ramesh Hospital Ongole 25), listed under Ongole, so PIN 523 still needs the district-to-city match. Then Kurnool (Medicover Hospitals Kurnool 26), Srikakulam (Medicover Hospitals Srikakulam 34), Vizianagaram (Tirumala Medicover Hospitals 24), Nizamabad (Medicover Hospitals Nizamabad 25), all from medicoverhospitals.in city doctor pages, and Anantapur (KIMS Saveera Hospital 71, from its own KIMS Anantapur speciality pages). After these, 261 PIN prefixes still show no doctors once the city files rebuild. Tried, not added: Anand (Shree Krishna Hospital Karamsad, no own doctor list found); Kanniyakumari (KIMSHEALTH Nagercoil shows 11 doctors, under the size limit); Mandya (Aster G Madegowda Hospital page lists no doctors). Also tried for PIN gaps: Kadapa and Khammam (no own doctor list found). Pathanamthitta district: Believers Church Medical College Hospital Thiruvalla 161, from its own bcmch.org speciality pages, listed under Thiruvalla, so PIN 689 needs the district-to-city match; its cardiology, nephrology and other departments linked only by single doctor pages are still to add.
Fixed 30 Dec 8:05 AM (his ask): four hospitals added by Duet had no record in the hospital register, so they could not link. Added register records x8 Manipal Hospital Kanakapura Road (560062), x9 Manipal Hospital Electronic City (560100), x10 Manipal Hospital Yelahanka (560064), all Bengaluru Urban, and x11 Aster Ramesh Hospital Ongole (Prakasam, 523001), with name, address and PIN from each hospital's own website (no phone given on the sites, left out), in india/hdata/index.json and india/hdata/states/karnataka.json and andhra-pradesh.json (public copies kept equal), and linked their doctors. Aster MIMS Kottakkal also got register id ow592223841.
Done 30 Dec about 8:00 AM (blank PIN areas): Kauvery Hospital Hosur 38 (Krishnagiri district, PIN 635 still needs a district alias since the doctor city is Hosur), KLES Dr. Prabhakar Kore Hospital Belagavi 197, KLE Centenary Charitable Hospital Belagavi 20 (Belagavi PIN 590 and 591). KLE Cancer Hospital Belagavi had only 12 doctors on the site, skipped. All from each hospital's own site.
Done 30 Dec about 8:05 AM (blank PIN areas): Livasa Hospital Hoshiarpur 18, Park Hospital Panipat 17, Park Nidaan Hospital Sonipat 19, Paras Health Panchkula 60, all from each hospital's own site. Tried: Medway Hospital Erode (only 12 doctors on its Erode page, skipped), Sparsh Hassan (page gone), Park Hospital Behror (13 clinical doctors, skipped). Park Hospital Panchkula has 39 doctors on its own site but no record in the hospital register to link to, so not added (would need a new register record).
Done 30 Dec about 8:10 AM (blank PIN areas): Zydus Hospital Anand 45 (own site, by department). Tried: Dr. Ulhas Patil Medical College Jalgaon (faculty lists are only pictures on its own site; its 2024 NMC form link is gone), KMCH Erode (14 doctors shown, skipped), Apex Hospitals Bikaner (site would not load), Fortis OP Jindal Raigarh (not in the Fortis doctor finder).
Done 30 Dec about 8:15 AM (blank PIN areas): JMF's ACPM Medical College and Hospital Dhule 58 and Mamata Medical College (Mamata General Hospital) Khammam 185, teaching faculty from each college's own department pages, senior residents and tutors left out.
Done 30 Dec about 8:25 AM (blank PIN areas): Jindal Institute of Medical Sciences (N. C. Jindal) Hisar 66, from its own departments page. Tried: Karuna Medical College Palakkad and J P Hospital Yamunanagar (sites do not load), Apollo medical college Chittoor (its faculty page embeds a broken document), Jindal Hospital Yamunanagar (small brain and spine centre).
His decision 30 Dec 8:40 AM: "Yes, add them" (district hospital doctors from the Shri Amarnathji Shrine Board official 2026 list of authorised doctors, jksasb.nic.in, for blank districts). Each such entry is named "District Hospital, <district>" with that list as its source, so it can be told apart from own-website lists. Own-website lists still come first where a hospital has one.
Done 30 Dec about 8:45 AM: Madhya Pradesh, 23 district hospitals, 83 doctors from that list (Balaghat, Betul, Bhind, Burhanpur, Chhatarpur, Datia, Dewas, Dhar, Guna, Katni, Khargone, Morena, Hoshangabad (Narmadapuram), Narsinghpur, Neemuch, Panna, Sagar, Satna, Sehore, Shahdol, Shajapur, Tikamgarh, Vidisha).
Done 30 Dec about 8:55 AM: Bihar, 17 sadar (district) hospitals, 31 doctors from the same 2026 list (Banka, Begusarai, Bhagalpur, Buxar, Vaishali (Hajipur), Jehanabad, Kaimur (Bhabua), Kishanganj, Madhubani, East Champaran (Motihari), Munger, Nalanda (Bihar Sharif), Nawada, Saharsa, Samastipur, Sitamarhi, Siwan). Gaya and Purnia had only a college or health-centre names, skipped.
Done 30 Dec about 8:49 AM (city names for Hoshangabad, Motihari, Hajipur, Bihar Sharif and Ferozepur now put the district first, e.g. "Vaishali (Hajipur)", because the site ignores words in brackets when it matches a PIN's district): from the same 2026 list, Punjab district hospitals Barnala 3, Gurdaspur 1, Moga 6, Firozpur (Ferozepur) 3; General Hospital Kasaragod 1; Civil Hospital Bongaigaon 1. Haryana (same list, 8:52 AM): Civil Hospital Bhiwani, Kurukshetra, Rohtak and Rewari, 1 principal medical officer each; Jind's district hospital is not in the register and Yamunanagar's entry has a single name. Chhattisgarh (same list, 8:53 AM): District Hospital Bastar (Jagdalpur) 1 and District Hospital Surguja (Ambikapur) 1; Korba and Raigarh entries are community or mother-and-child hospitals, so left out. Kerala (same list): General Hospital, Ernakulam 1, added under the city Ernakulam so the Ernakulam PINs show it. Tried and skipped 8:55 AM: Dr. Jeyasekharan Hospital Nagercoil (its doctor finder shows 0 doctors), MGM Hospital Kamothe (certificate error). Odisha (same list, 8:56 AM, read by row position): 13 district headquarters hospitals, 1 doctor each: Balangir (Bolangir), Baleswar (Balasore), Dhenkanal, Jajapur, Kalahandi (Bhawanipatna), Kandhamal (Phulbani), Kendujhar (Keonjhar), Khordha, Koraput, Mayurbhanj (Baripada), Rayagada, Sambalpur, Sundargarh. Ganjam's district hospital could not be matched in the register. Not usable from that list: Maharashtra, Gujarat, West Bengal, Jharkhand and Rajasthan give no doctor names for their district hospitals; Uttar Pradesh's list is a scanned picture; Tamil Nadu, Telangana and Andhra Pradesh name only government medical college hospitals (his own Claude's area), so left out.
WAITING FOR APPROVAL (30 Dec): two hospitals have full doctor lists on their own sites but no record in the hospital register, so they cannot link: Aster MIMS Hospital Kasaragod (54 doctors, Indira Nagar, Chengala, 671541) and Park Hospital Panchkula (39 doctors, Site No. 1, Sector 5). Adding them needs two new register records like x8 to x11. Also tried and skipped: Metro Hospital Haridwar (12 doctors) and Rewari (4), KMCH Erode (14).
Option for his decision (30 Dec): the Shri Amarnathji Shrine Board's official 2026 list of authorised doctors (jksasb.nic.in) names 2 to 6 doctors (mostly medicine) at the district hospital of most blank districts in MP, Rajasthan, Bihar, Maharashtra, Gujarat, West Bengal and others (UP's list is a scanned picture). Not added yet: each list would be short and is a certificate list, not a full staff list.
Tried 30 Dec early morning (main chat, in his Chrome), nothing added: GMC Jammu (gmcjammu.nic.in does not resolve); GMC Surat (site does not load); Gleneagles Lakdi-ka-pul Hyderabad (page never loads in Chrome); MIOT Chennai (speciality pages load by script, no Meet the Doctors links readable); MGM Medical College Jamshedpur (faculty only in downloadable PDFs, directory page has empty tables); Ruban Memorial Patna (certificate error, not bypassed); Narayana Jaipur, Guwahati and Ahmedabad (finder shows only a few cards, names not tied to the unit); Wockhardt Nagpur (site shows 12, fewer than listed); Tata Main Hospital Jamshedpur (MTMC faculty page redirects to the college home page); TRIHMS Naharlagun and SNM Leh (no own doctor list found); Sarvodaya Faridabad and Shalby Ahmedabad (group lists do not say which hospital each doctor is at); Apollo Health City Visakhapatnam (search shows 20 of 84); Eternal Sanganer, HCG Nagpur, CARE Nagpur, Kauvery Heartcity Trichy (already complete); Medicover Visakhapatnam (no city page found) and Medipulse Jodhpur not reached.
Done 29 Dec day (part 66, Part A in his Chrome): PMCH Patna 136 (department pages on patnamedicalcollege.edu.in; endocrinology list left out, it repeats other departments' names); RCC Thiruvananthapuram 56 (Doctors Profile pages on rcctvm.gov.in); IGIMS Patna 180 (each department's page on igims.org); AIIMS Bibinagar 73 (Faculty page on aiimsbibinagar.edu.in); KMC and MGM Hospital Warangal 182 (KMC's Integrated Faculty Directory, a live page, replaces the old 2022 list); MKCG Medical College Berhampur 150 (Faculties Details page on mkcgmch.odisha.gov.in); SCB Medical College Cuttack 244 (each department's faculty page on scbmch.odisha.gov.in); AIIMS Bhubaneswar 153 (each department's faculty page on aiimsbhubaneswar.nic.in); NIMS Hyderabad 186 (each department's Faculty tab on nims.edu.in); NSCB Medical College Jabalpur 180, from the college's own live department pages (current). Dermatology and Paediatric Surgery pages did not load correctly; still to add. Still missing: GMC Sagar (Bundelkhand Medical College), whose own site shows an expired security certificate even in his Chrome, so it was not opened; only listing sites carry its faculty. AIIMS Kalyani: its new site lists no departments or faculty yet (its own department list is empty). SMS Medical College Jaipur: no working address for its own site was found (the old domains do not resolve) and only listing sites carry its faculty. Kidwai Bengaluru (kmio.karnataka.gov.in): department pages mix staff with publication authors and addresses, and the surgical and medical oncology pages list no names, so nothing was added. PGIMS Rohtak: pgimsrohtak.ac.in now redirects to the university home page (uhsr.ac.in), which has no PGIMS faculty list. KLE JNMC Belagavi (jnmc.edu): department pages give history only, with no faculty list. NMCH Patna not tried this round.
Done 29 Dec day (part 65, CGHS hospitals, collected just before the CGHS cities were handed to his own Claude): Golden Heart Jabalpur 50, SevenHills Mumbai 97, Zynova Shalby Mumbai 129, Horizon Prime Thane 125, Kaizen Thane 48. Already listed: Fortis Mulund. Tried and missing, so no need to try again: Jabalpur Anant Nursing Home, Bhandari, Nema Heart, Kothari, Laxmi Narayan, Naik, Seth Mannulal, Swastik, Triveni, Adi Shankar (no own website found); Indore Medisquare (only 4 doctors named); Hiranandani Powai (doctors page gives a server error); Apex Mulund (Mulund page refused; group page has no branch); Terna Nerul and MPCT Sanpada (only per-speciality pages, about 20 each). From now on the CGHS cities are his own Claude's; the main chat works Part A, thin states and abroad.
Done 29 Dec night (part 64, Part B, Ahmedabad): GCS Medical College Hospital 173 (college's live faculty page, undated), SAL Hospital 44 (Load More not opened, maybe a few short), Narayana Multispeciality Ahmedabad 20 (partial: list loads on scrolling, about 140 on the site). Missing: HCG Mithakhali and Marengo CIMS (lists need a browser).
Done 29 Dec night (part 63): Omega Hospitals Gachibowli Hyderabad 49; DY Patil Pimpri +78 (now 360; only Endocrinology page left). Missing: Kamineni King Koti (Load More needs a browser), Omega Banjara Hills (only 9 doctors), Renova Century (group list of 19 pages with no branch split).
Done 29 Dec night (part 62): Hamdard Institute (HIMSR / HAHC Hospital) Delhi 98 (July 2026 and June 2025 faculty PDFs), Action Cancer Hospital Delhi 56, Sri Balaji Action Medical Institute Delhi 122; DY Patil Pimpri +216 (still left: nephrology, urology, neurosurgery, gastro, oncology, CTVS and other super-speciality pages), Apollo Sage Bhopal +8 (about 11 still missing). Eternal Sanganer is complete. Missing in Delhi: Holy Family, Aakash Dwarka, Venkateshwar Dwarka (lists need a browser), Moolchand (names without departments).
Done 28 Dec night (part 61, Part B): DY Patil Pimpri Pune 66 (partial: only General Medicine and General Surgery pages read; 29 clinical department pages left on medical.dpu.edu.in), Eternal Hospital Sanganer Jaipur 27 (partial; not in the hospital directory, so its id is the HFR id IN0810046896 from the CGHS list; full list at eternalhospital.com/sanganer/doctors.php not read yet), Indus Jaipur Hospital 34, Marudhar Hospital Jaipur 24.
Done 28 Dec night (part 60, Part B): Bharati Hospital Pune 379 (college faculty list of 27 Feb 2026; partial: no neurosurgery, nephrology or oncology in it), Era's Lucknow Medical College 147 (faculty list of 5 Feb 2026; partial: no super-speciality departments), Virinchi Hospitals Hyderabad 42. Missing: DY Patil Pimpri (one more fetch: medical.dpu.edu.in teaching-staff page), Medicover Pune, Chandan Lucknow, Star Hospitals and Medicover Hitec City Hyderabad (lists need a browser), Charak Lucknow (no own website found). Already on the site: Gleneagles Chennai, Kauvery Chennai.
Done 28 Dec night (part 59, Part B, CGHS NABH hospitals): Arihant Multispeciality Hospital Nagpur 24 (not in the hospital directory, so its id is the HFR id IN2710025057 from the CGHS list), Hope Hospital Nagpur 23, Asha Hospital Kamptee Nagpur 39, Apollo Sage Bhopal 39 (partial: about 58 on the site, page 2 not read). Missing, no doctor list on an own website: Kunal, Shri Radhakrishna (Nagpur); Aditya, Galaxy, Life Medicity, Ashish (Jabalpur); Bhandari, V One (Indore); Noble, Sagar Multi Speciality, Synergy (Bhopal). Orange City Nagpur: own site could not be read. Shalby Indore: list needs a browser. Siddhanta Bhopal: only 7 doctors listed.
Tried 28 Dec 2026 (his Dec 28 brief, Part A, in his Chrome): AIIMS Bhopal still missing. In Chrome the site opens only in Hindi; its Faculty page (संकाय) shows no names, and the department pages under Details?did= give no doctor names in the page text. NSCB Jabalpur not reached this round (budget). Round stopped at $275 used, 5-hour 6%.
Tried 28 Dec 2026 (private): Sahara Hospital Lucknow is now Max Super Speciality Hospital, Gomti Nagar (same id h29479, already listed). Sahyadri Deccan Gymkhana Pune is missing: its doctor pages need a browser.
Done 27 Dec night (part 58, private): CK Birla RBH Jaipur 59, Bhagwan Mahaveer Cancer Hospital Jaipur 46; Vishesh Jupiter Indore +9 (still partial). Missing: Santokba Durlabhji Jaipur (doctor list needs a browser).
Done 27 Dec night (part 57, private): Utkal Hospital Bhubaneswar 111, SUM Ultimate Medicare Bhubaneswar 69, Vishesh Jupiter Indore 48 (partial: 14 of about 36 speciality pages), Balco Raipur +1. Missing: Aditya Care Bhubaneswar (no own list), Hi-Tech MC Bhubaneswar (faculty PDFs fail at the site).
Done 27 Dec night (part 56, private): Balco Medical Centre Raipur 29 (partial: 12 of 16 speciality pages), Suyash Raipur 29, SAIMS Indore 183. Missing: Choithram Indore (refuses automated reading), Vishesh Jupiter Indore (list loads by script; about 36 speciality pages, next round).
Done 27 Dec (part 55, private): Shri Mahant Indiresh Hospital Dehradun 170 (SGRRIM&HS faculty list, Oct 2025); Medanta Patna +36, now complete at 143. Missing: Synergy Dehradun and Shree Narayana Raipur (lists load by script; need a browser), Balco Medical Centre Raipur (names spread over 16 speciality pages; next round).
Done 27 Dec (part 54, private): Chirayu MC Bhopal 507 (college faculty list, about Apr 2026), Medanta Ranchi 41; Medanta Patna +71 (pages 14-19 still to read), AJ Mangaluru +50 (no obs-gyn or paediatrics pages on its site).
Done 27 Dec (part 53, his order f, private): Jay Prabha Medanta Patna 36 (partial: 4 of 19 list pages), Ford Patna 33, GNRC Dispur Guwahati 53, Down Town Guwahati 94, Nemcare Guwahati 19 (partial). Held back: Chirayu Bhopal (only radiology read; its April 2026 faculty PDF is next). Missing: Bansal Bhopal (doctor search refuses automated reading), Raj Hospital Ranchi (needs a browser), Orchid Ranchi (no own site). Sahara Lucknow is already live as Max Gomti Nagar. Next leads: rest of Medanta Patna, Medanta Ranchi, Chirayu faculty PDF, AJ Mangaluru broad specialities.
Done 27 Dec (part 52, thin lists): aj-mangaluru +11, brahmananda +2, manipal-saltlake +8, manipal-broadway +14. Thin lists that need a browser (names load by script): Manipal Salt Lake and Broadway, Brahmananda Jamshedpur, Sterling Gurukul, CARE Bhubaneswar, CARE Visakhapatnam, Continental Hyderabad. MIOT Chennai has no doctor directory on its site. AJ Mangaluru's other broad-speciality pages are readable and are next.
Groups d and e are worked through as of 27 Dec 2026, so private hospitals (group f) start now.
Group e status, 27 Dec 2026: every government hospital with missing departments has been worked; what is left is recorded above as blocked, scanned, out of date or needing a browser.
Done 27 Dec (part 51, missing departments): aiims-raipur +19, kgmu +24, sgpgi +11, aiims-patna +5, hamidia +7, kem-pune +41, kilpauk +8, guntur-ggh +17. Held back: JIPMER clinical immunology and nuclear medicine (pages last updated June 2022), AIIMS Patna nuclear medicine (named only in department history). Still missing departments: AIIMS Raipur (neonatology, haematology), KGMU (PMR, paediatric ortho, dental), SGPGI (paediatric gastro), JIPMER (radiodiagnosis, PMR), Hamidia (nephrology, urology, CTVS, gastro, plastic surgery; neurosurgery refuses), Kilpauk (medical oncology).
Done 27 Dec (part 50, missing departments): guntur-ggh +74, svmc-tirupati +65, thanjavur +20, kilpauk +57, nrs +8, kem-pune +49. Held back: BYL Nair radiation oncology, psychiatry and radiology (6 names, only on a list dated 15 Jan 2022). Still missing departments: Guntur (psychiatry, chest, dental), SVMC Tirupati (emergency, paediatric surgery), Thanjavur (obs-gyn, paediatrics, ortho, eye, psychiatry, plastic surgery: no readable links), Kilpauk (urology, plastic surgery, medical oncology, ENT, dental), NRS (anaesthesia, eye, haematology, paediatric surgery not re-read), KEM Pune (letters F, I, L, O, Z and later pages of J, P, S), Nair (rheumatology has no names).
Done 27 Dec (part 49, missing departments): stanley +35, ssg-vadodara +88, jj +20, safdarjung +5, llrm +5, mln +7. Stanley medicine names held back (the table on that page is headed Forensic Medicine). MLN: four radiation oncology doctors moved out of radiology to match the college's site. Still missing departments: Stanley (obs-gyn, cardiology, nephrology, gastro, neurology files are scans), Sion (faculty page cut off after neurosurgery; urology shown as images), JJ (faculty pages show a loading error), Safdarjung (anaesthesia, critical care, neurology only as scanned files), BJMC Ahmedabad (no super-speciality pages), GMC Kottayam (department pages say last updated June 2023; 59 names held back).
Done 27 Dec (part 48, missing departments): skmch +0, aiims-raipur +29, hamidia +22, my-indore +45, sgpgi +25, kgmu +36, jipmer +65. Hamidia plastic and paediatric surgery names held back (seen only in search titles; the list page refused). Still missing departments: AIIMS Patna (nuclear medicine, trauma, neonatology; emergency and radiology tables empty), AIIMS Raipur (obs-gyn, plastic surgery, trauma, PMR, endocrinology), Hamidia (dermatology and super-specialities), MY Indore (super-specialities not on the college site), SGPGI (nuclear medicine, paediatric sub-specialities), KGMU (pulmonary, rheumatology, surgical oncology, trauma, PMR, dental), JIPMER (radiodiagnosis, clinical immunology, PMR, nuclear medicine), AIIMS Rishikesh (trauma surgery page not linked; endocrinology table empty).
Done 27 Dec (part 47, missing departments): karnal-kcgmc +23, aiims-bathinda +16, aiims-jammu +12, omandurar +21, surat-gmc +4, ladyhardinge +13, bilaspur-cims +22, agartala-agmc +86, sctimst +1. Agartala GMC from its Aug 2025 faculty list (two doctors moved to ophthalmology to match it). CIMS Bilaspur eye, radiology and ortho names held back (undated older files). Still missing departments: RMLIMS (site now refuses automated reading), GMC Tiruppur (refuses), GMC Nanded (other staff files fail), GMC Surat (other departments not found), Lady Hardinge (charter cut off after paediatrics; surgery, radiology, urology faculty not read), SCTIMST (cardiology, neurosurgery pages need a browser), AIIMS Bathinda (obs-gyn, paediatrics and others: page addresses not found).
Done 27 Dec (part 46): Sir Sunderlal Hospital, IMS BHU Varanasi 126 (OPD schedule dated 4 Sep 2025; orthopaedics, psychiatry, plastic surgery, radiology not in it). Missing departments added: AIIMS Jammu +23, AIIMS Guwahati +12, RMLIMS Lucknow +8. Still missing: NSCB Jabalpur and KMC/MGM Warangal (current faculty pages load by script; need a browser), PGIMER Chandigarh departments (no current department faculty pages found; only heads listed), SS Rewa departments (department page addresses hidden by script).
Group d status (his 26 Dec 3:56 PM order), checked 26 Dec 2026 night:
- Live: BHU Varanasi 126 (added 27 Dec), SGPGI Lucknow 182, KGMU Lucknow 252, AIIMS Gorakhpur 77, LLRM Meerut 156, MLN Prayagraj 145, GSVM Kanpur 141, SN Agra 185, Osmania 221, Gandhi Hyderabad 193, MY Indore 162, SS Rewa 44 (thin, group e), GMCH Chandigarh 100, GMC Patiala 143, GMC Amritsar 118.
- Missing: NIMS Hyderabad (refuses automated reading), KMC/MGM Warangal (only a list from about early 2022), NSCB Jabalpur (only 2018-19 lists), AIIMS Bhopal (refuses automated reading), BMC Sagar (refuses automated reading), AIIMS Bhubaneswar (refuses automated reading), SCB Cuttack (refuses automated reading), MKCG Berhampur (needs a browser), PGIMS Rohtak (refuses automated reading).
- Next: group e (hospitals with missing departments or very few doctors), then private.
Done 26 Dec night (part 45): DMGMC Purulia +14 (ENT, eye, psychiatry, from its Aug 2025 faculty list). Missing: BPS GMC Khanpur Kalan (still only 11 full names, undated; site stops answering automated reading after 3 pages).
Done 26 Dec evening (part 44, missing departments): SHKM GMC Nuh +8 (psychiatry, eye, skin, dentistry), Diamond Harbour GMC +5 (radiotherapy, dentistry, PMR), Jorhat MC +8 (anaesthesia; ophthalmology page refuses automated reading).
Done 26 Dec evening (part 43): SHKM GMC Nuh 40 (Find-a-doctor page and department pages updated Aug-Dec 2024). Still partial: Nuh (ENT, eye, skin, psychiatry, dentistry pages not read; radiology names no one). Missing: BPS GMC Khanpur Kalan (only 11 full names read before the site stopped answering; retry later).
Done 26 Dec evening (part 42, his order d): GMC Patiala and Rajindra Hospital 143 (live departments page), GGS MC Faridkot 110 (faculty list as on 29 Nov 2024). Missing: ESIC MC Faridabad (refuses automated reading), SHKM GMC Nuh and BPS GMC Khanpur Kalan (only separate department pages, no combined list; next round), GMC Khandwa (only scanned lists; department pages give counts, no names).
Done 26 Dec evening (part 41, his 26 Dec 3:56 PM order): Diamond Harbour GMC 68 more doctors (paediatrics, ortho, eye, ENT, psychiatry, skin, radiology, chest, anaesthesia; radiotherapy not read). Held back: VIMS Pawapuri (70 names, staff page undated and the college's faculty page says last updated 2019). Missing, Bihar: GMC Bettiah (college web address now points to an unrelated site), GMCH Purnea (only heads of department named), JNKTMCH Madhepura (needs a browser), ESIC MC Bihta (refuses automated reading), AIIMS Darbhanga (not built yet). Missing, Rajasthan: GMC Alwar, Bharatpur, Kota, Bhilwara, Pali, Barmer, Churu, Dungarpur (no own sites; the state portals refuse automated reading). Missing, MP: GMC Khandwa (Oct and Nov 2025 lists are scanned images; its HTML faculty pages are next to try).
Done 26 Dec afternoon (part 40, group e part 3): PMPMCH Talcher 69 (live faculty page, undated), MJN MC Cooch Behar 62, DMGMC Purulia 60 (May 2025 pro forma), DHGMC Diamond Harbour 29 (June 2025 pages). Still partial: Cooch Behar (page shows only 100 entries), Purulia (no ENT, eye, psychiatry in the pro forma), Diamond Harbour (only medicine, surgery, obs-gyn read; other department pages exist). Missing, MP: GMC Khandwa (Nov 2025 list found, not yet read), GMC Shahdol and GMC Mandsaur (college domains now show unrelated spam or redirect; not used), GMC Neemuch (refuses automated reading), GMC Satna (no own site). Missing, Odisha: DMCH Keonjhar (committee lists only), JKMCH Jajpur (no own site), SRMMCH Kalahandi (no names). Missing, West Bengal: Raiganj GMC (no own site), Rampurhat GMC (needs a browser).
Done 26 Dec afternoon (part 39): GMC Azamgarh 56 (department pages plus its 2024 NMC list). Missing departments added: GRMC Gwalior +181 (now 246; nephrology, paediatric surgery, radiotherapy, emergency still not read), RPGMC Tanda +107 (now 210; neurology, radiology, emergency not read, site often does not answer), NIMSR Kohima +9 (radiology, respiratory, dentistry not read), Jorhat MC +7 (paediatrics; other pages failed), Tripura MC +5 (ENT; other page addresses not found). Missing: UPUMS Saifai (department pages load names by script; needs a browser).
Done 26 Dec afternoon (part 38, group e part 2): GMC Siddipet 196 (Jul 2024 sheet), Bankura Sammilani MC 117, Burdwan MC 68, MRAMC Ambedkar Nagar 47 (page dated 25 Dec 2026), GMC Kannauj 45 (Faculty 2024 sheet). Still partial: Burdwan (most departments show only their head; surgery and obs-gyn full), Bankura (paediatrics only its head, radiotherapy no names), Kannauj (only one medicine teacher on the sheet). Held back: GMC Orai/Jalaun (about 50 names, undated, site's newest item 2023), KMC/MGM Warangal (list from about early 2022), Midnapore MC (undated, out of date). Missing, UP: UPUMS Saifai, GMC Azamgarh, RDMC Banda (only per-department pages, too many to read in one go), ASMC Ayodhya (refuses automated reading), ASMC Basti (2019-21 lists only). Missing, Telangana: RIMS Adilabad (no names), GMC Nizamabad and GMC Suryapet (need a browser), GMC Mahabubnagar (site did not answer). Missing, West Bengal: Malda MC (10 names, no departments), Murshidabad MC (refuses automated reading), North Bengal MC Siliguri (site hosting expired).
Done 26 Dec afternoon (part 37, group e part 1): FM Medical College Balasore 74 (Jul 2024 list), GRMC Gwalior 65, CIMS Chhindwara 39. Still partial: GRMC Gwalior (only medicine, surgery, obs-gyn, eye read; about 18 department pages left). Held back: PRM Baripada (about 105 names, undated page from about 2023-24). Missing, MP: BMC Sagar and GMC Vidisha (sites refuse automated reading), GMC Shivpuri (needs a browser), GMC Datia (July 2024 list, but its department column is lost in the text; needs reading by eye). Missing, Odisha: SCB Cuttack and BB Bolangir (sites refuse automated reading), MKCG Berhampur (needs a browser), SLN Koraput (no list). Missing, Rajasthan: RNT Udaipur, SN Jodhpur, JLN Ajmer, SP Bikaner (the state education portal refuses automated reading, same as SMS Jaipur), Jhalawar (no own site). Leads for later: GMCH Keonjhar and PMPMCH Talcher pages list doctors.
Done 26 Dec afternoon (part 36, group d): RPGMC Tanda (Kangra) 103, VCSG GIMSR Srinagar Garhwal 51, GMC Kathua 45 (Jul 2025 list), GMC Anantnag 44 (Apr 2026 list), JLNGMC Chamba 38; SKIMS Soura 30 more. Still partial: Tanda (orthopaedics, ENT, eye, anaesthesia, cardiology, neurology, skin, psychiatry, radiology, emergency pages not read), SKIMS (anaesthesia, paediatrics, nuclear medicine, radiotherapy, obs-gyn, paediatric surgery, emergency not read), GMC Jammu (other departments' pages do not answer). Held back: GMC Rajouri (42 names, undated page that still says Nov 2022), GMC Jammu endocrinology and neurology (4 names, pages undated, newest items 2021), Goa Medical College names on the state transplant page (dated 2021-22). Missing: SLBSGMC Mandi, YSPGMC Nahan, RKGMC Hamirpur, Goa Medical College, SSJGIMSR Almora (sites refuse automated reading); GMC Haridwar (too few doctors per page), GMC Rudrapur (no own list), GMC Baramulla (heads only), GMC Doda (site refuses), SKIMS MC Bemina (no own list).
Done 26 Dec afternoon (part 35, group c): Kokrajhar MC 67 (Jan 2026 list), FAAMC Barpeta 85 (Aug 2025 list), Lakhimpur MC 71 (Jul 2024 list), Jorhat MC 40, Tripura MC Agartala 39, NIMSR Kohima 21; NEIGRIHMS Shillong 3 more. Still partial: Jorhat (only medicine, surgery, obs-gyn, ENT read), Tripura MC (only medicine, surgery, ortho, psychiatry read), NIMSR Kohima (8 department pages not read), NEIGRIHMS (cardiology, neurosurgery, radiology, paediatrics, ENT, eye pages not read). Missing: AMCH Dibrugarh (no list dated 2024 or later), Silchar MC (undated, out-of-date department pages), Tezpur MC (no dated list), Diphu MC (pages from 2020), Dhubri MC (out of date), Nagaon MC (no list), JNIMS Imphal (only 2022 lists), Civil Hospital Aizawl (refuses automated reading), Tripura DME site (refuses automated reading).
Done 26 Dec afternoon (part 34, groups a and b): Rajnandgaon ABV Memorial GMC 47, Durg CCM GMC 89 (both from the colleges' NMC faculty lists, 2024-25). Missing, Bihar: IGIMS Patna and ANMMC Gaya refuse automated reading; PMCH Patna and JLNMCH Bhagalpur load their staff lists by script (need a browser). Missing, Jharkhand: MGM Jamshedpur (faculty files behind script buttons), SNMMCH Dhanbad (old domain parked, new site not answering), Medinirai Palamu (only thin undated department pages), PJMC Dumka (needs a browser), Sheikh Bhikhari Hazaribagh (37 names on its own site, but no directory id for the college, held back). Missing, Chhattisgarh: Jagdalpur LBKM (only a 2019 list), Raigarh (dated faculty PDFs not served, others 2021), Ambikapur (undated and out of date), Kanker (undated, latest joining 2022), Korba (no official site found).
Done 26 Dec morning (part 33, his Dec 26 order, group a Bihar): Darbhanga Medical College (NMC pro forma 2024-25, published Jan 2026). Bihar still open: IGIMS Patna (refused readers before), PMCH Patna (site gives no text), ANMMC Gaya (no faculty list), JLNMCH Bhagalpur (no official site found); not retried this morning for lack of credit.
Done 25 Dec night (part 32): BRD Gorakhpur, GMC Kollam (Parippally), VIMSAR Burla (2024 faculty list; newer 2026 lists are spreadsheets that could not be read).
Missing (25 Dec night): Govt Vellore Medical College (official site has no faculty list), RPGMC Tanda (only undated per-department pages, about 25 of them), AMCH Dibrugarh (held back: the current 2026 staff list has no departments; departments only in the 2023 annual report).
Missing (25 Dec afternoon round 2): GMKMC Salem (no official site found), Tirunelveli Medical College (tvmctvl.tn.gov.in refuses automated reading), ACSR Nellore (no readable faculty index), MGM Jamshedpur (faculty PDFs only behind Download buttons, needs a browser), SNMMCH Dhanbad (no official site found).
Not usable (25 Dec afternoon): Goa Medical College (gmc.goa.gov.in refuses readers), IGMCRI Puducherry (no current list), JNIMS Imphal (2022 lists only), Capital Hospital Bhubaneswar (no faculty list), RG Kar Kolkata (rgkmc.edu.in refuses readers), UN Mehta Ahmedabad (no names), NIMHANS (names load by script), Niloufer Hyderabad (no own list).
Not usable yet: NSCB Jabalpur (current pages empty to the reader; only 2018-19 PDFs, held back), Victoria district hospital Jabalpur (no doctor list on an official site), AIIMS Bhopal (refuses readers), Sassoon Pune (bjgmcpune.org refuses readers), Calcutta Medical College (no list), PMCH Patna (site gives no text), Madras Medical College RGGGH (refuses readers), BMCRI Bengaluru (refuses readers), GMC Thiruvananthapuram (faculty list gives no departments; held back), KGH Visakhapatnam (only a July 2023 heads list readable; held back), Mysore Medical College / KR Hospital (no official site found), GMC Kozhikode (refuses readers), Coimbatore Medical College (no faculty links), TRIHMS Itanagar (site shows no text), STNM Gangtok (no doctor list).

## Order of work (from 24 Dec 2026, the user's words: "Add all the left out major cities than small cities than outside india")

1. Major Indian cities with no doctor list yet, in about this order: Nashik, Aurangabad (Chhatrapati Sambhajinagar), Thane, Solapur, Kolhapur, Amravati, Agra, Meerut, Prayagraj, Bareilly, Moradabad, Jhansi, Saharanpur, Gwalior, Ujjain, Rajkot, Jamnagar, Bhavnagar, Kota, Bikaner, Ajmer, Jalandhar, Howrah, Asansol, Durgapur, Siliguri, Dhanbad, Jamshedpur, Hubballi, Belagavi, Kalaburagi, Tiruppur, Tirunelveli, Warangal, Guntur, Nellore, Kurnool, Cuttack, Bilaspur (Chhattisgarh), Gaya, Bhagalpur, Muzaffarpur.
2. Then smaller cities and towns (NMC list of MBBS colleges as the finding list), and partial lists in covered cities.
3. Then hospitals abroad (`abroad/doctors.json`, WDOMS as the finding list).
A city moves off list 1 once it is in the counts table. Both jobs read this order.

## Cities with no doctor list yet (start here, nightly round)

None from the queue (Puducherry added 21 Dec). New cities beyond the queue are listed in the counts table; pick new towns not in it.

## Pending in cities already started (doctor lists)

Updated 20 Dec 2026. Partial lists and left-out hospitals to complete (add only the missing doctors; never search again for a doctor already listed):
- Mumbai: Reliance P to Z, Lilavati, Jaslok and Hinduja smaller specialities; Hinduja Khar (list loads 9 at a time in a browser); Kokilaben Navi Mumbai.
- Delhi NCR: Apollo Sarita Vihar, Medanta Gurugram (about half the pages), RML, LNJP.
- Bengaluru, Chennai, Hyderabad: Apollo Bengaluru, MIOT, AIG, CARE Banjara Hills, Continental (lists load by script); NIMS, Kidwai, NIMHANS (sites refuse readers or lists not found).
- Thiruvananthapuram: KIMSHEALTH (site refuses this browser), SCTIMST (heads only), RCC (refuses readers).
- Pune: Deenanath Mangeshkar, Sahyadri Deccan, Sassoon. Ahmedabad: CIMS, Shalby, Civil Hospital.
- Patna: IGIMS, PMCH. Bhubaneswar: AIIMS. Bhopal: AIIMS, Bansal, Chirayu. Jaipur: SMS Hospital. Kochi: Renai Medicity. Coimbatore: Ganga. Jabalpur: NSCB. Indore: MY Hospital. Surat: Mahavir. Vadodara: Baroda Heart Institute, SSG. Nashik: no list yet (Wockhardt refuses readers, HCG and Apollo show too few).
- Continental Hyderabad, Rajiv Gandhi Government General Hospital Chennai.
- Nagpur: GMC super-speciality pages not published yet; other branches (NewEra, Midas, Suretech) not matched.

- Added 21 Dec, still partial (add only missing doctors): JIPMER Puducherry (about 16 clinical departments not read), PIMS Puducherry (10 departments), AIIMS Raipur (9 departments), AIIMS Rishikesh (Endocrinology, Trauma), Aster MIMS Kozhikode (list pages after 41), Baby Memorial Kozhikode (about 33 speciality pages), Amala Thrissur (6 departments), Manipal Goa and Manipal Salem (sitemap lists end in "View more").
- Also partial: AIIMS Guwahati (Neurosurgery, Urology, Eye, Radiology, Plastic, Chest, Psychiatry, Dental, Neonatology not read), AIIMS Bathinda (some departments from the OPD roster only), Jubilee Mission Thrissur (27 of 48 department pages not read), Caritas Kottayam (anaesthesia, emergency, critical care, radiology, neonatology not read).
- Added 23 Dec, still partial: Kasturba Manipal (about 20 of 43 speciality pages not read), NEIGRIHMS Shillong (some department pages not read), Geetanjali Udaipur (college faculty list not readable; hospital list only).
- Added 24 Dec, still partial: Medicover Nashik, MGM Aurangabad, CIIGMA Aurangabad, Jupiter Thane, LLRM Meerut, SRN/MLNMC Prayagraj, Sir T. Bhavnagar (cardiology, neurology, oncology, urology, burns, paediatric surgery pages name no staff), GMC Tiruppur (only 3 departments), Medicover Warangal (20 of about 36), Brahmananda Narayana Jamshedpur, Healthworld Durgapur and Asansol (Load more not readable), Narayana Howrah (8 speciality pages), Narayana Nellore (scanned list), Aster Ramesh Guntur, AHPGIC Cuttack, Apollo Bilaspur (CG) (36 of 58), SKMCH Muzaffarpur, Akola GMC (surgery and orthopaedics thin), MIMSR Latur, Nanded GMC (OBG, paediatrics and others missing), Rewa SSMC (surgery, orthopaedics, OBG, anaesthesia pages refused), Aster MIMS Kannur, Thanjavur Medical College (orthopaedics, OBG, paediatrics, neurology, neurosurgery missing), SSIMS Davangere (no anaesthesia list), Subbaiah Shivamogga (ENT, eye, skin, psychiatry, radiology missing), Sri Siddhartha Tumakuru (newest list 2023-24), KIMS Rajahmundry (9 speciality pages), Chalmeda Karimnagar (9 department PDFs not read), GMC Haldwani (Dec 2024 list may stop after urology), KCGMC Karnal (5 departments, about 5 to 9 names each), Muzaffarnagar Medical College (11 clinical department PDFs not read).
- Tried 24 Dec, no usable own-site list yet: Gwalior (GRMC unreliable), Kota (GMC site refuses readers), Saharanpur, Jamnagar (new college site refuses readers), Bikaner and Ajmer (Rajasthan govt education site refuses readers), Siliguri (names load by script), Hubballi (KIMS site refuses readers, KLE pages name no doctors), Kurnool (Medicover loads by script; KIMS only 12), Gaya, Bhagalpur, Sagar (BMC site down), Satna, Dewas (Amaltas site unreadable), Erode (KMCH only 13 names), Nizamabad (GMC has no own site; Medicover loads by script). Not yet tried: JJM/Bapuji Davangere, SIMS Shivamogga, Siddaganga Tumakuru, GSL Rajahmundry, Prathima Karimnagar. Held back: MAMC Agroha, Hisar (66 names from a scanned April 2026 list, several misread; check the spellings or find a newer text list first).
- Not done yet: MGMCRI Puducherry and AIIMS Kalyani (names load by script only), AIIMS Bibinagar and PGIMS Rohtak (sites refuse readers), KLE Prabhakar Kore Belagavi (list loads by script; about 300 profile pages across all KLE units), SDM Narayana Heart Centre Dharwad (only 7 doctors shown), Maa Kauvery and Kauvery Cancer Institute Trichy (no directory id).

Full lists with reasons are in the two detail records above. Move an item out of this list only when its doctors are in `india/doctors.json`.

## Pending (facility cards)

Every city still in `todo` of `_source/city-queue.json` has no card yet. Done so far: Nagpur, Jabalpur, Bhopal, Indore.

## Doctors abroad (started 23 Dec 2026, his approval: "Yes, separate file")

Doctor lists for hospitals abroad go only to `abroad/doctors.json` (same shape as the India file, matched to `hospitals-abroad.json` by country and name). The international page shows them under each hospital card with a "Doctors (N)" button. A new foreign hospital needs its entry in `hospitals-abroad.json` too. Finding list: WDOMS; names only from each hospital's own site.
Done 23 Dec: Evercare Dhaka, Square Dhaka (partial, 10 of 44 departments), United/Continental Dhaka, Aga Khan Nairobi, AKFA Medline Tashkent.
Not done: Evercare Lekki and Faruk Medical City (no readable list on their own sites), Reddington Lagos (only 11 doctors shown).

## CGHS empanelled hospitals (his task of 27 Dec 2026, file india/cghs.json)

Order: Nagpur, Jabalpur, Bhopal, Indore, Pune, Mumbai, Thane, Navi Mumbai, Nashik, Chhatrapati Sambhajinagar, Delhi, Lucknow, Kolkata, Chennai, Bengaluru, Hyderabad, Ahmedabad, Patna, Jaipur, Chandigarh, Dehradun, then every other CGHS city. Official CGHS pages and their PDFs only.
- 27 Dec 2026: no city done. Both official CGHS sites (cghs.mohfw.gov.in, cghs.gov.in) refuse automated reading (robots.txt unreachable), and the cloud browser times out on them. Chrome on the user's computer was not connected. Official list addresses found for later: Nagpur 'List of empanelled hospital dated 25.06.2025' and Jabalpur 'List of Empanelled HCOs Jabalpur (5 August 2024)', both PDFs on cghs.mohfw.gov.in; Bhopal and Indore city pages on cghs.gov.in. Next try: the user's Chrome once it is connected.

Done 28 Dec 2026 (Chrome on his computer, official PDF): Nagpur, list dated 25.06.2025, 122 facilities (71 hospitals, 32 eye, 11 dental, 8 diagnostic; 23 marked NABH in the list). The list also holds Raipur and Chandrapur facilities under CGHS Nagpur. Arihant Multispeciality Hospital, Rambagh Road, is in it (no. 60). The one physiotherapy clinic (CPWD Grih Kalyan Kendra) is left out, since the file's types don't cover it. recommended_for holds the clinical services as printed; diagnostic, lab and support lines are left out. 17 facilities carry a merge name from india/doctors.json.

Done 28 Dec 2026 (Chrome on his computer, official PDF): Jabalpur, list as on 05.08.2024, 49 facilities (27 hospitals, 9 eye, 3 diagnostic, 10 dental). Several NABH validity dates printed in it have passed; nabh copies the list's status. Where the list gives a 'not recommended' scope, it is kept after the recommended one. 6 facilities carry a merge name.

## Claims (so two runs never take the same item)

Before starting a hospital or a city, add one line below, commit and push it to main first. Remove the line when the batch is merged.
Ignore a claim older than 3 hours (that run probably stopped). Format: `date time IST | job | city or hospital | who`.












## Main chat night rounds, 29 Dec 2026 (log)
- Added AIIMS Bhopal, AIIMS Raebareli, AIIMS Madurai (orthopaedics, ENT, psychiatry faculty pages unreadable, still to add). Added 9 hospital phones from own sites.
- Could not read: GMC/Bundelkhand Sagar (site certificate expired), AIIMS Rajkot (JS app, no page links), AIIMS Rewari (no doctors yet), AIIMS Darbhanga and Awantipora (site refused automated reading), AIIMS Kalyani (empty page).
- Fortis, Medanta, Apollo Jubilee Hills, Gleneagles, MGM Chennai, KIMS Trivandrum print no hospital phone on their pages: left blank.

- 29 Dec 17:45 IST abroad: Muscat Private (Oman, 100), ADK (Maldives, 100), Norvic (Nepal, 95), Grande (Nepal, 116), Nepal Mediciti (Nepal, 149) added; abroad total 1,119 doctors in 10 hospitals. Not readable: Badr Al Samaa (bot check), Lanka Hospitals (site error), Asiri (booking widget, no list), Mediheal Kenya (template site), Kenyatta (no list), Royal Hospital Oman (no list found).
### Plan from Satyend, 29 Dec 17:28 IST (abroad side)
- Abroad to work like India: pick country, then city, then that city's hospitals and doctors (today abroad shows hospitals by country only, after the AI answer).
- Add a contribution window: general person, doctor or hospital can send hospital or doctor details, city information and procedure rates. Proposed safeguards: goes to a review queue, nothing public until checked, source link required, no patient data, rates shown as 'reported by' with date, no ranking.
- Not built yet. Data collection for abroad doctors continues meanwhile (Muscat Private 100, ADK Maldives 100 added).

## App update (done by the main chat, not by the nightly or Tuesday runs)

Doctor lists in `india/doctors.json` show in the app by themselves (the pages read that file live). One thing is done by hand: every city needs a line in the distance table `AT` and `AT_STATE` in `guide.html`, or the "find the best place" flow will not offer it.
Status 25 Dec 2026: all 156 city names in doctors.json are in the table (v20; Agartala, Aizawl, Gandhinagar added 25 Dec; Burla, Darbhanga and 24 more on 26 Dec).
Also keep `_source/swasthya-map/frontend/public/doctors.json` equal to `india/doctors.json` (copied on 21 Dec 2026), so a rebuild of the /india app cannot bring back an old list.

New cities waiting for the app table (added 23 Dec 2026): Manipal, Wardha, Karad, Tirupati, Imphal, Shillong, Aligarh, Udaipur.
New cities waiting for the app table (added 24 Dec 2026): Nashik, Aurangabad, Thane, Kolhapur, Solapur, Agra, Meerut, Prayagraj, Rajkot, Ujjain, Bareilly, Moradabad, Jhansi, Bhavnagar, Jalandhar, Kalaburagi, Tirunelveli, Tiruppur, Warangal, Jamshedpur, Dhanbad, Durgapur, Asansol, Howrah, Nellore, Guntur, Cuttack, Bilaspur (CG), Muzaffarpur, Amravati, Akola, Loni, Latur, Miraj, Nanded, Ratlam, Rewa, Kollam, Kannur, Thanjavur, Bagalkot, Kolar, Davangere, Tumakuru, Shivamogga, Kakinada, Rajahmundry, Karimnagar, Haldwani, Ambala, Karnal, Muzaffarnagar, Aizawl, Agartala, Gandhinagar.
New cities waiting for the app table (added 25 Dec 2026): Burla.
New cities waiting for the app table (added 26 Dec 2026): Darbhanga, Rajnandgaon, Durg, Kokrajhar, Barpeta, North Lakhimpur, Jorhat, Kohima, Kangra, Srinagar (Garhwal), Kathua, Anantnag, Chamba, Balasore, Gwalior, Chhindwara, Siddipet, Bankura, Bardhaman, Ambedkar Nagar, Kannauj, Azamgarh, Talcher, Cooch Behar, Purulia, Diamond Harbour, Patiala, Faridkot, Nuh.
New cities waiting for the app table (added 29 Dec 2026): Berhampur, Bibinagar.
New cities waiting for the app table (added 30 Dec 2026): Gangtok, Port Blair, Siliguri, Doddaballapur, Malappuram, Prakasam (Ongole), Kurnool, Srikakulam, Vizianagaram, Nizamabad, Anantapur, Pathanamthitta (Thiruvalla), Krishnagiri (Hosur), Belagavi, Hoshiarpur, Panipat, Sonipat, Panchkula, Anand, Dhule, Khammam, Hisar, Balaghat, Betul, Bhind, Burhanpur, Chhatarpur, Datia, Dewas, Dhar, Guna, Katni, Khargone, Morena, Hoshangabad (Narmadapuram), Narsinghpur, Neemuch, Panna, Sagar, Satna, Sehore, Shahdol, Shajapur, Tikamgarh, Vidisha, Banka, Begusarai, Bhagalpur, Buxar, East Champaran (Motihari), Vaishali (Hajipur), Jehanabad, Kaimur (Bhabua), Kishanganj, Madhubani, Munger, Nalanda (Bihar Sharif), Nawada, Saharsa, Samastipur, Sitamarhi, Siwan, Barnala, Firozpur (Ferozepur), Gurdaspur, Moga, Kasaragod, Bongaigaon, Bhiwani, Kurukshetra, Rohtak, Rewari, Bastar (Jagdalpur), Surguja (Ambikapur), Ernakulam, Balangir (Bolangir), Baleswar (Balasore), Dhenkanal, Jajapur, Kalahandi (Bhawanipatna), Kandhamal (Phulbani), Kendujhar (Keonjhar), Khordha, Koraput, Mayurbhanj (Baripada), Rayagada, Sundargarh, Mandya (B.G. Nagara), Kheda (Nadiad), Banaskantha (Palanpur), Kanchipuram, Sivaganga (Karaikudi), Erode, Haridwar, Palakkad (Nemmara), Kharghar, Raigarh (Maharashtra), Ahmednagar (Sangamner), Kachchh (Gandhidham), Ballia, Banda, Barabanki, Basti, Bijnor, Bulandshahr, Chandauli, Etawah, Farrukhabad, Fatehpur, Ghazipur, Gonda, Hardoi, Hathras, Jalaun (Orai), Jaunpur, Kheri (Lakhimpur), Mainpuri, Mathura, Mau, Mirzapur, Pratapgarh, Saharanpur, Shahjahanpur, Sitapur.

## City files (automatic)

The app loads `india/doctors/<city>.json` (one small file per city) and `india/doctors/index.json`, built from `india/doctors.json` by `node _source/build-shards.js`. A GitHub workflow runs it after every push that changes `india/doctors.json`. The same build also writes `s-<state>.json` (hospital summaries per state) and `national.json` (large referral centres), which the guide's "Where should the patient go?" panel uses. The /india app (React source in `_source/swasthya-map/frontend`) is rebuilt by hand: `npm ci; npx vite build --mode pages --base /india/ --outDir /tmp/ib`, then copy `/tmp/ib/index.html` and `/tmp/ib/assets/*` into `india/` (never empty `india/`). Data runs do not touch it. Data runs only edit `india/doctors.json`; never edit the city files by hand.

## Rules

1. Take only things that are not in the counts table, not under Pending as done, and not claimed.
2. Doctor names only from the hospital's own website. Never a listing site, no stored ratings, no invented doctors.
3. After every batch of about 3 hospitals or cities: validate the JSON, update this file, commit, push, check the Vercel status.
4. If a step is refused or needs approval, write `WAITING FOR APPROVAL: ...` in the detail record and carry on.

## CGHS empanelled facilities (done by the main chat, 28 Dec 2026)

`india/cghs/` (index, one file per state, names.json) is built from the official CGHS directory CSV (cghs.mohfw.gov.in, Empanelled Hospitals, CSV button) kept in `_source/cghs-source/`. Rebuild: `python3 _source/build-cghs.py _source/cghs-source/<file>.csv "<date>"`. The nightly and Tuesday runs do not touch these files, and Duet must not collect CGHS lists (the earlier `india/cghs.json` placeholder was removed). The app pages are `/india/#/cghs`, the CGHS link on the home page, on each city page and in the guide's "Where should the patient go?" panel. To refresh: press CSV on the official page with the status filter on Empanelled and ask the main chat to rebuild.

- 29 Dec 2026 night (main chat): Apollo Hospitals' own all-doctors list added for 27 hospitals (Noida, Guwahati, Chennai x9, Navi Mumbai, Hyderabad x3, Bengaluru x2, Nellore, Rourkela, Kochi, Nashik, Karur, Warangal, Karimnagar, Kakinada, Aragonda). New cities added to the guide table: Karur, Rourkela, Aragonda.
- Abroad this night: Durdans (Sri Lanka, 655), Canadian Specialist Hospital (Dubai, 123), Zulekha Dubai (95) and Sharjah (96). Not readable: Asiri (site search only), Lanka Hospitals (site error), Rainbow Hospitals India (list stops at about 30).
- 2026-12-29T20:21:09Z NMC UAE (nmc.ae/en/doctors) list shows only 11 doctors, Load More adds none: skipped. Cleveland Clinic Abu Dhabi already present. Added Royal Marsden London consultants (231) from its own directory.
- 2026-12-29T20:32:12Z Added Sidra Medicine Doha (253). HCA UK finder is search-only: skipped.
- 2026-12-29T20:47:52Z Added Bahrain Specialist Hospital. Unreadable: Shaukat Khanum (list not rendered), Samitivej, Cleopatra (Arabic, no list), Thumbay (site unreachable).
- 2026-12-29T21:01:37Z Added Saudi German Hospital Riyadh (97 of ~150 listed; entries with unclear specialty skipped). Other branches (Jeddah, Madinah, Dammam etc.) still open on saudigermanhealth.com.
- 2026-12-29T21:16:26Z Added Saudi German Hospital Jeddah (79; unclear-specialty entries skipped).
- 2026-12-29T21:18:08Z Added Saudi German Hospital Madinah (10). Dammam page lists only 11 usable.
- 2026-12-29T21:31:32Z India: added Sankara Nethralaya Chennai (79) and Kolkata (28) from its own Find a Doctor page. India now 432 hospitals / 48,422 doctors / 162 cities.
- 2026-12-29T21:47:47Z India: added Goa Medical College (132 clinical faculty) from gmcgoa.edu.in department pages. India now 433 hospitals / 48,554 doctors / 162 cities.
- 2026-12-29 Saudi Arabia: Dr. Soliman Fakeeh Hospital Jeddah (~278 doctors, own specialty pages; dietary and speech therapy staff left out)
- 2026-12-29 Sri Lanka: Asiri Health group consultant lists (cardiology, gynaecology, neuro, eye, ENT, ortho, paediatrics, plastic, dental, diabetes; ~360) from asirihealth.com service pages. Grande Nepal already existed (checked, no change).
- 2026-12-29 BLOCKED: mountelizabeth.com.sg (human check page); nawaloka.com consultants page lists only ~10 resident consultants (skipped).
- 2026-12-29 Skipped: thenairobihosp.org/doctors (about 20 doctors, paged 6 at a time), mpshahhospital.org/doctors (Show more button loads nothing, only 6 visible). Both are small; revisit only if time is left.
- 2026-12-29 India: Assam Medical College and Hospital Dibrugarh (77 faculty from amch-dibrugarh.assam.gov.in; general surgery, paediatrics, nephrology, dentistry, plastic pages gave no readable faculty table).
- 2026-12-29 India: Silchar Medical College and Hospital (80 faculty from silchar-mch.assam.gov.in). STNM Gangtok still returns 'Service Temporarily Unavailable'.
- 2026-12-29 India: Tezpur Medical College and Hospital (57 faculty, tezpur-mch.assam.gov.in).
- 2026-12-29 Skipped Assam colleges: Dhubri (no department list on site), Nagaon (department pages hold no readable table; nagaonmcassam.org faculty page empty), Tinsukia (tables have no clear designation column, only ~59 names, unclear who is faculty). Diphu, Nalbari, Kokrajhar-other not tried.
- 2026-12-29 India: MGM Medical College Jamshedpur (41 faculty, mgmmedicalcollege.org/faculty-directory; surgery/anaesthesia tables unreadable). NE states already covered (RIMS, NEIGRIHMS, Zoram, Agartala, NIMSR). Nahan GMC: no official faculty page found.
- 2026-12-29 Abroad: Aga Khan University Hospital Karachi (779 doctors from hospitals.aku.edu/pakistan/find-doctor; therapy/nutrition/nursing excluded). India skipped: Hazaribagh/Bhagalpur/Manipal Tata (no official readable list; only aggregators).
- 2026-12-29 Abroad: Shaukat Khanum Memorial Cancer Hospital Lahore (physician directory from skmold.shaukatkhanum.org.pk; read via WebFetch because the browser showed an error page).
- 2026-12-29 Skipped PGIMS Rohtak: department pages on uhsr.ac.in were last updated in 2017 (old lists). GMCH-32 Chandigarh already present.
- 2026-12-29 Skipped: Cleopatra Hospital Cairo (booking page would not load), Lanka Hospitals Colombo (consultant panel has no readable names), Shaukat Khanum Peshawar (no names on page), Square/Apollo Dhaka and Shifa Islamabad (only listing sites found).
- 2026-12-29 Abroad: Indus Hospital Karachi (consultants, indushospital.org.pk faculty page). Skipped Liaquat National, Dow, JPMC (only listing sites).
- 2026-12-30 05:15 IST skipped: Bangkok Hospital HQ doctor list (147 pages): pages only render via full navigation, fetch and iframe both blocked; existing 81 doctors kept. Next try: AKU Nairobi department pages.
- 2026-12-30 05:25 IST skipped: GMC Haldwani already built from the same faculty PDF (juniors deliberately excluded); AKU Nairobi department pages list no names; Raigarh faculty PDF not fetchable.
- 2026-12-30 05:40 IST: IGMH/Tree Top/ADK Maldives already covered. GMC Rajnandgaon (+1) and Doon (+2) topped up. Skipped: GMC Jagdalpur (dept pages have no readable faculty lists; PDF links not exposed), GMC Raigarh PDF not fetchable.
- 2026-12-30 05:55 IST: added Narayan Medical College and Hospital, Sasaram (235 clinical faculty and senior residents from nmch.ac.in faculty PDF).
- 2026-12-30 06:10 IST: added Katihar Medical College (clinical faculty and senior residents from kmckatihar.org faculty PDF).
- 2026-12-30 06:25 IST: KIMS Bhubaneswar topped up (+272 names from kims.kiit.ac.in NMC faculty list Aug 2026), now 519.
- 2026-12-30 06:40 IST: added Amrita Hospital Faridabad (faculty list from webfiles.amrita.edu).
- 2026-12-30 06:55 IST: added Saraswathi Institute of Medical Sciences, Hapur (sims.edu.in faculty list Apr 2026); new city Hapur.
- 2026-12-30 07:05 IST: added K J Somaiya Hospital, Sion Mumbai (somaiya.edu faculty list Jul 2026).
- 2026-12-30: added Al-Ameen Medical College Hospital, Vijayapura (own site faculty list Jan 2026); new city Vijayapura.
- 2026-12-30: added GMC Udhampur (29) and MM Medical College Solan (own-site NMC faculty lists); new cities Udhampur, Solan.
- 2026-12-30: merged new names into GMC Agartala (AGMC Aug 2025 list) and Gauhati Medical College (own site list).
- 2026-12-30: merged new names into Shri Mahant Indiresh Hospital Dehradun (SGRR own-site NMC list Oct 2025).
- 2026-12-30: added M S Ramaiah Medical Teaching Hospital, Bengaluru (own-site NMC faculty list Sept 2026).
- 2026-12-30: added Navodaya Medical College Raichur (partial: medicine, respiratory, derm; sheet truncated); new city Raichur.
- 2026-12-30: skipped Lanka Hospitals Colombo (consultant panel page loads names dynamically; none readable).
- 2026-12-30: added Yenepoya Medical College Hospital, Mangaluru (own-site Annexure-I 31 Jul 2026).
- 2026-12-30: added Sree Gokulam Medical College, Thiruvananthapuram (own-site NMC list Jun 2025). Skipped Amala Thrissur (already 221).
- 2026-12-30: added Chettinad Hospital and Research Institute, Kelambakkam (own-site Aug 2025 list; general medicine part may be partial). Skipped PSG (exists), Saveetha (PDF link not readable), Stanley (per-dept PDFs, exists).
- 2026-12-30: added Bharati Vidyapeeth Medical College and Hospital, Sangli (own-site May 2026 list); new city Sangli.
- 2026-12-30: skipped Krishna Institute Karad July 2026 list (site client_error; Karad already 197).
- 2026-12-30: RIMS Imphal re-check against Aug 2025 list: +1 name only (already complete). Skipped Sikkim CRH (no readable faculty list).
- 2026-12-30: skipped Manipal Tata Jamshedpur (monthly list links not readable), Madras Medical College (robots unreachable), Kozhikode/Kottayam (no readable current list), Vydehi/Saveetha (no readable list).
- 2026-12-30: added GMERS Medical College and Hospital, Gotri, Vadodara (own-site Aug 2025 list). Skipped Patiala (exists), Rohtak PGIMS (only 2017 pages), Bikaner/Kota (no official list found).
- 2026-12-30: merged new names for GMC Anantnag (Apr 2026 list) and Kokrajhar MCH (Jan 2026 list). Skipped GMC Rajnandgaon Aug 2025 PDF (unreadable), Dhanbad/Bikaner/Kota/Hamirpur/Haldwani (no readable current own-site list).
- 2026-12-30: added GMC Handwara (own faculty page), new city Handwara.
- 2026-12-30: merged new names for GMC Kathua (Mar 2026 list).
- 2026-12-30: merged new names for Agartala GMC (Aug 2025 list).
- 2026-12-30: abroad: Badr Al Samaa Hospital Oman (5 doctors, partial). Royal Hospital Oman and Kenyatta: no doctor list on own site.
- 2026-12-30: abroad: The Karen Hospital, Nairobi (new hospital + 13 consultants from own Find a Doctor page, partial). Tashkent Intl Clinic, Lagoon, Mediheal: no own-site doctor list readable.
- 2026-12-30: abroad: AKUH Nairobi merged with own PDF (+1).
- 2026-12-30: GMC Udhampur merged +5 (34) from own NMC May 2026 list.
- 2026-12-30: NCR Institute of Medical Sciences Meerut added (new, ~150 clinical faculty, own April 2026 pro-forma; OCR note).
- 2026-12-30: Narayan MCH Sasaram merged +11 (246) from own June 2026 list.
- 2026-12-30: GMC Amritsar merged +27 (145) from own faculty list (Sept 2026).
- 2026-12-30: AIIMS Delhi merged +59 (550) from own faculty list 1 Mar 2026.
- 2026-12-30: SJ Medical College Puri added (new city Puri, 71 doctors, own undated staff table).
- 2026-12-30: IMS BHU Varanasi merged +70 (196) from university Faculty of Medicine list (undated); initial-only names matching existing surnames skipped.
- 2026-12-30: GGS Medical College Faridkot merged from own faculty list of 9 Aug 2024 (single-word names skipped).
- 2026-12-30: JNU Institute for Medical Sciences, Jaipur added (own NMC pro-forma, clinical departments).
- 2026-12-30: abroad: Erbil International Hospital (Iraq) 9 doctors from own Our Doctors page.
- 30 Dec 2026 06:05 IST: NMCH Patna faculty merge +29 (own Annexure-I page nmchpatna.ac.in, Oct 2026; single-word names skipped)
- 30 Dec 2026 06:10 IST: L.N. Medical College Bhopal new, 25 General Medicine only (own undated list lnctu.ac.in; other depts not matched)
- 30 Dec 2026 06:20 IST: JIPMER Puducherry new, clinical departments from own department pages (dated 2022-2024)
- 30 Dec 2026: GMC Namakkal new (+ guide.html city Namakkal), 48 clinical faculty from own NMC list Aug 2024. (Earlier log lines for JIPMER/LNMC/NMCH were stamped by estimate; real clock was about 06:05-06:15 IST.)
- 30 Dec 2026: GMC Ariyalur new (+ guide.html city Ariyalur), from own faculty list 4 Dec 2023, clinical depts
- 30 Dec 2026: Government Theni Medical College new (+ guide.html city Theni), own NMC list July 2024, clinical depts (no General Surgery)
- 30 Dec 2026: Government Dharmapuri Medical College new (+ guide.html city Dharmapuri), own department pages
- 30 Dec 2026: M S Ramaiah Medical Teaching Hospital merged from own NMC faculty list Sept 2026 (clinical depts)
- 30 Dec 2026: GMC Dindigul new (partial: General Medicine + General Surgery only) + guide.html city Dindigul
- 30 Dec 2026: NEIGRIHMS Shillong merged from own medical college page (undated)
- 30 Dec 2026: AGMC Agartala merged from official Faculty List Aug 2025 PDF
- 30 Dec 2026: Aravind Eye Hospital Madurai (charity eye hospital) added from own doctors page
- 30 Dec 2026: Zoram Medical College Aizawl merged from official July 2026 faculty list
- 30 Dec 2026: SMIMS Gangtok merged from official department pages
- 30 Dec 2026: GMC Srinagar merged from official faculty list 12 Mar 2026
- 30 Dec 2026: GMC Anantnag merged from official faculty list
- 30 Dec 2026: NEW Rajiv Gandhi Cancer Institute Delhi (+85, own Find a Doctor pages)
- 30 Dec 2026: NEW MGM Medical College Kamothe Navi Mumbai (+~230, official NMC list 3 Jul 2025)
- 30 Dec 2026: Bharati Pune merged +82 from official faculty list 27 Feb 2026
- 30 Dec 2026: CIMS Bilaspur Medicine merge (official Nov 2025 PDF)
- 30 Dec 2026: RIMS Ranchi merged from official faculty list 8 Jan 2026
- 30 Dec 2026: GMC Haldwani merged from official list Dec 2024
- 30 Dec 2026: GMCH Chandigarh merged from official seniority list (2023)
- 2026-12-30 Safdarjung Delhi: +added from official staff list 2025
- 2026-12-30 JIPMER duplicate entry merged into one
- 2026-12-30 Visakhapatnam: NEW GITAM GIMSR, faculty list Oct 2025
- 2026-12-30 Nashik: NEW Dr Vasantrao Pawar MC, teaching staff list March 2026
- 2026-12-30 Sangli Bharati MCH: merge from faculty list 2025-26
- 2026-12-30 Mumbai Grant GMC and Sir JJ: merge from official faculty page
- 2026-12-30 Mangaluru Yenepoya MCH: merge from faculty Annexure I, 31 Jul 2026
- 2026-12-30 Vijayapura Al-Ameen MCH: merge from NMC faculty list Jan 2026
- 2026-12-30 NEW Kasturba Medical College Hospital Attavar Mangaluru: faculty list May 2026
- 2026-12-30 Raichur Navodaya MC: merge from Annexure-1 faculty sheet Aug 2025 (preclinical to Dermatology)
- 2026-12-30 Bengaluru M S Ramaiah: merge from college faculty list Sept 2026
- 2026-12-30 Thrissur Amala IMS: merge from NMC faculty list Nov 2025
- 2026-12-30 Dharwad SDM MCH: preclinical/paraclinical + medicine additions from dept PDFs 2026
- 2026-12-30 Faridabad Amrita Hospital: merge from NMC faculty list 2025-26
- 2026-12-30 Kochi Amrita Institute: merge from School of Medicine Kochi faculty page
2026-12-30 07:1x abroad postcodes: Malaysia 15 total, Turkey Acibadem Maslak/Altunizade/Sogutozu (3) from group directory + medikalakademi
2026-12-30 abroad postcodes: Bangkok HQ 10310, Raffles SG 188770, Acibadem Kent Izmir 35630, Kadikoy 34718
2026-12-30 abroad doctors attempt (no data added): Bumrungrad (JS-only list), Shifa Islamabad (JS-only), Evercare Lekki (robots unreachable), Aga Khan Nairobi (page error), Kenyatta National (robots unreachable), AKU Karachi (JS search). Aggregators (healthwire, marham, oladoc) skipped by rule.
2026-12-30 07:5x abroad: Reddington Hospital Lagos +2 doctors (own page lists only 2). Skipped: Shox Tashkent, Hargeisa Intl (robots unreachable); medihealgroup.com is a template site with placeholder names, not used.
2026-12-30 07:5x abroad tries with no data: Yemen German Hospital, Saudi German Yemen, Faruk Medical City (robots unreachable); PAR Hospital domain is for sale (guessed URL wrong).
2026-12-30 07:5x clean-up: removed 11 same-person same-department duplicate doctor lines (Amrita Kochi, KIMS Bhubaneswar, Amala, RIMS Ranchi, Sir Sunderlal, Zoram x6). 58,899 doctors now. Kept 16 same-name lines in different departments.
2026-12-30 08:5x built: search.html (one box India+abroad+visitor+self-added, dates, add-me, online search button); server /live capped at 100 calls/day (LIVE_DAILY_MAX), cached 30 days; update-server.sh

Done 30 Dec about 8:58 AM: Adichunchanagiri Hospital and Research Centre, B.G. Nagara (Mandya) 130 doctors from the college's own NMC staff list (bgsaims.edu.in), private college. Tried and skipped: Saveetha Medical College Thandalam and MGM Kamothe (sites out of reach here), Mittal Ajmer and Sudha Kota (no own doctor list), Bokaro General Hospital (no list online).
Done 30 Dec about 9:00 AM: Dr. N. D. Desai Medical College and Hospital, Nadiad (Kheda) 122 doctors from the college's own teaching staff pages, private college. Tried: Sree Mookambika Kulasekharam (no faculty list found on its site), MNR Sangareddy (university page lists no clinical doctors).
Done 30 Dec about 9:02 AM: Banas Medical College and Research Institute with General Hospital Palanpur (Banaskantha) 127 doctors from the college's own August 2026 teaching faculty list, trust college.
Done 30 Dec about 9:03 AM: Meenakshi Medical College Hospital, Enathur (Kanchipuram) 143 doctors from the college's own February 2026 teaching staff list, private college.
Tried 30 Dec about 9:05 AM: Bhaskar Medical College, Moinabad (Ranga Reddy) July 2025 list, but its doctor names wrap across lines and cannot be read reliably, so left out; Kamineni Narketpally, Arunai Tiruvannamalai, Fathima Kadapa, ASRAM Eluru, PK Das Palakkad, Al Azhar Thodupuzha, SVS Mahabubnagar and Nootan Visnagar show no faculty list on their own sites in search.
Done 30 Dec about 9:06 AM (short lists kept because the district had no doctors at all): Apollo Reach Hospital Karaikudi (Sivaganga) 12, KMCH Speciality Hospital Erode 13, Metro Hospital Haridwar 9, each from the hospital's own page.
Done 30 Dec about 9:09 AM: Avitis Super Speciality Hospital, Nemmara (Palakkad) 43 doctors from its own Meet Our Doctors list. Tried: Shalby Vapi (its Vapi doctor page shows the group's Jabalpur doctors, so left out), Park Hospital Behror (page no longer lists doctors).
WAITING FOR APPROVAL (30 Dec 9:10 AM): Dr. K. M. Cherian Institute of Medical Sciences, Kallissery, Chengannur (Alappuzha) has 105 clinical doctors on its own profiles pages (drkmcims.com) but no record in the hospital register; it would fill the empty Alappuzha PIN areas once a register record is approved, like Aster MIMS Kasaragod and Park Panchkula.
Done 30 Dec about 9:11 AM: Medicover Hospitals Navi Mumbai, Sector 10 Kharghar (Raigad) 56 doctors from Medicover's own Navi Mumbai doctor list; city written "Kharghar, Raigarh" because the PIN register spells the district Raigarh.
Done 30 Dec about 9:12 AM: Medicover Hospital Sangamner (Ahmednagar) 16 doctors from Medicover's own Sangamner list.
Done 30 Dec about 9:13 AM: Sterling Ramkrishna Speciality Hospital, Gandhidham (Kachchh) 9 doctors from Sterling's own Gandhidham page, kept because Kachchh had none.
Round ended 30 Dec about 9:20 AM: blank PIN prefixes 261 -> 165 (simulating the site's own matching). 30 of the 165 already have doctors under a city name that differs from the register district (see the note below), so 135 are truly empty: mostly Uttar Pradesh (30), Rajasthan (25), Tamil Nadu, Gujarat, Jharkhand and West Bengal district towns with no own-site or official doctor list found.
His decision 30 Dec 9:19 AM: "Yes, add the 2025 list" (Uttar Pradesh district hospitals from the Amarnath Shrine Board's official 2025 list, marked as the 2025 list).
Done 30 Dec about 9:22 AM: 25 Uttar Pradesh district hospitals, 74 doctors, from the official 2025 list (jksasb.nic.in, UP Revised 1.5): Ballia, Banda, Barabanki, Basti, Bijnor, Bulandshahr, Chandauli, Etawah, Farrukhabad, Fatehpur, Ghazipur, Gonda, Hardoi, Hathras, Jalaun (Orai), Jaunpur, Kheri (Lakhimpur), Mainpuri, Mathura, Mau, Mirzapur, Pratapgarh, Saharanpur, Shahjahanpur, Sitapur. Only names placed in the same district by two separate readings of the table were kept. Left out: Deoria, Etah, Firozabad, Sultanpur and the Pratapgarh professors (government medical colleges, his own Claude's area), and Allahabad (already has doctors under Prayagraj). Blank PIN prefixes now 139.
Tried 30 Dec about 12:20 PM (free Duet credit, his 12:10 PM brief), no data added: the official 2025 Amarnath lists for Jharkhand (names by district only, no hospital named, so they cannot be tied to a hospital), Karnataka, Gujarat and West Bengal (designations and phone numbers only, no doctor names), Telangana (government general hospitals of medical colleges, his own Claude's area, and single names). The 2025 Rajasthan and Tamil Nadu lists were not found on the site. Blank PIN prefixes stay at 139. Status of the four register records added this morning (x8 to x11 in india/hdata/index.json and the state files): those are the hospital register itself, which build-shards.js only reads; the shards it writes (summary, districts, pin3, india/doctors/*) were left to the bot.
Done 30 Dec about 6:25 PM (step 1, his 6:17 PM brief): district mapping in the postal index. _source/tools/build-postal-index.py now gives a PIN prefix with no doctor hospital by register PIN the doctors of hospitals in the same district, found by the register district of the hospital's ids or by its city name (same name rules as the India page); such rows carry by_district: true. Run with --india-only so postal/abroad-city.json is not rewritten. postal/india-pin-prefix.json rebuilt: prefixes with no doctors 283 -> 107 (the old file also predated today's additions). No hospital renamed. The India page's own PIN box (assets bundle) still matches by city name only, so there 139 stay blank until its code also uses the register district.
Done 30 Dec about 6:45 PM (step 1 and first step 2 batch): postal index alias list added in _source/tools/build-postal-index.py for districts the doctors file knows by another name (Gulbarga = Kalaburagi, Medak = Siddipet or Sangareddy). Added GMC and Hospital Jalgaon, 7 anaesthesiology faculty, from the college's own NMC Annexure I list dated August 2026 (gmcjalgaon.org); its other department lists are from 2023, scanned or unreadable, so left out. Blocked or no use: GMC Eluru site does not resolve (no source found, 30 Dec 2026). Postal index prefixes with no doctors now 104; the India page's own PIN check 138.
Done 30 Dec about 7:00 PM (step 2): GMERS Medical College and General Hospital, Vadnagar (Mahesana), 63 clinical faculty from the college's own teaching staff list dated 1 July 2026 (gmersmchvadnagar.com/Files/TeachingStaffList.pdf); tutors and residents left out. Blocked or no use: GMERS Junagadh NMC information PDF is gone (404); GMERS Valsad and Himmatnagar show faculty only on aggregator sites, not used.
No source found 30 Dec 2026: Kota (Govt Medical College Kota has faculty only on aggregator sites), Kanniyakumari (kkmc.tn.gov.in does not load), West Godavari (GMC Eluru site does not resolve).
Round summary 30 Dec about 7:10 PM (his 6:17 PM brief), stopped because the 5-hour figure rose to 7% (Duet $69 -> $71 used this week): hospitals added 2 (GMC Jalgaon 7, GMERS Vadnagar 63), doctors added 70; blank prefixes left 103 in the postal index (was 283 before the district mapping) and 137 by the India page's own city-name check (was 139); districts with no source found: Kota, Kanniyakumari, West Godavari. Biggest still blank: Valsad, Medinipur East, Kanniyakumari, Panchmahal, Sabar Kantha, West Godavari, Alwar, Hooghly, Kota, Y.S.R.
Done 31 Dec about 11:15 AM (daytime round, his 6:17 PM brief): Tamralipto Government Medical College and Hospital, Tamluk (Medinipur East) 51 clinical faculty from the college's own list of faculty, file dated 3 June 2026 (tgmch.ac.in/documents/List-of-faculties-5.pdf), names tied to departments by the table's own cells; the college's other department-wise list is from April 2023, not used. Prafulla Chandra Sen Government Medical College and Hospital, Arambagh (Hooghly) 57 clinical faculty from the college's own department pages as shown on 31 Dec 2026 (pcsgmch.ac.in/departments; pages carry no year). Senior residents and tutors left out in both.
No source found 31 Dec 2026: Valsad (Haria Rotary Hospital Vapi shows doctors only as photos; GMERS Valsad only on aggregators), Panchmahal (GMERS Godhra own list not found), Ballari, Hassan, Malda, Murshidabad, Mahabubnagar, Nalgonda, Mandi (faculty only on aggregator sites), Virudhunagar (college site shows no faculty), Rajasthan district colleges (only aggregators and the used-up Amarnath list).
Round summary 31 Dec about 11:20 AM (Duet about $79 -> $82+ used this week, 5-hour 16%): hospitals added 2, doctors added 108; blank prefixes left 101 in the postal index (103 before) and 135 by the India page's own city-name check (137 before). Districts with no source this round listed in the line above. Pushed once.
WAITING FOR APPROVAL (31 Dec 1:20 PM, his 12:22 PM brief step 1): Dr. K. M. Cherian Institute, Chengannur (Alappuzha) 105 doctors are ready, but the hospital has no record in the hospital register. Aster MIMS Kasaragod and Park Panchkula were never added for the same reason (see 30 Dec). The only way used so far to give a hospital a record is a new row in india/hdata/index.json and states/<state>.json, as done 30 Dec for the 4 Bengaluru and Ongole hospitals; the current rules say not to commit india/hdata, so this waits for his word.
Blocked 31 Dec 2026 (pages that open only from India; his Chrome was not connected, and the cloud browser gets "connection timeout" or "only accessible from India"): Rajasthan government college teaching-staff pages on education.rajasthan.gov.in (JLN Ajmer, Kota, Pali, Barmer and others exist there), Tamil Nadu government college sites on tn.gov.in (Thoothukudi, Virudhunagar, Kanyakumari), Jalpaiguri GMC (jgmch.edu.in). These need his Chrome.
No source found 31 Dec 2026 (afternoon): Jamnagar, Hazaribag (faculty only on aggregator sites).
Round summary 31 Dec about 1:25 PM (his 12:22 PM brief; Duet about $86 at start): hospitals added 0, doctors added 0; blank prefixes left 101 in the postal index and 135 by the India page's own check. Stopped early: the official lists for Rajasthan, Tamil Nadu and Jalpaiguri open only from India and his Chrome was not connected, so two rounds of lookups added nothing; Chengannur waits for approval of a register record.
Done 31 Dec about 3:20 PM (his yes at 3:02 PM, "Yes, add those three"): register records x12 Dr. K. M. Cherian Institute of Medical Sciences, Chengannur (Alappuzha), x13 Aster MIMS Hospital Kasaragod and x14 Park Hospital Panchkula added to india/hdata/index.json and states/kerala.json, states/haryana.json (and the frontend copies), from each hospital's own site, and their doctors linked: Chengannur 105 (drkmcims.com profiles), Kasaragod 54 (asterhospitals.in), Panchkula 40 (parkhospital.in doctor finder), all read 30 Dec 2026. The WAITING FOR APPROVAL items for these three are settled. No other india/hdata or india/doctors/* change. Blank prefixes now 99 in the postal index, 133 by the India page's own check.
Tried 31 Dec night round (about 10:50-11:00 PM, his 12:22 PM brief; his Chrome not connected): Shalby Vapi (its Vapi doctor page still lists Ahmedabad and Jabalpur doctors, page dated 2023), Bokaro General Hospital (no own doctor list found), private hospitals in Kota, Ajmer, Bikaner and Alwar (doctor lists only on aggregator sites). No source found for Valsad, Bokaro, Kota, Ajmer, Bikaner, Alwar on 31 Dec 2026.
Round summary 31 Dec about 11:00 PM (Duet about $97 used this week at start): hospitals added 0, doctors added 0; blank prefixes left 99 in the postal index and 133 by the India page's own check. Stopped after two batches added nothing: the official Rajasthan and Tamil Nadu lists open only from India and his Chrome was not connected.
Note 30 Dec 8:52 AM: Hosur, Ongole and Thiruvalla renamed "Krishnagiri (Hosur)", "Prakasam (Ongole)", "Pathanamthitta (Thiruvalla)" so the PIN search finds their district. About 30 more blank PIN prefixes already have doctors under a city whose name differs from the register district (Kochi/Ernakulam, Gurugram/Gurgaon, Bhubaneswar/Khordha, Mangaluru/Dakshina Kannada, Manipal/Udupi, Burla/Sambalpur, Berhampur/Ganjam, Karad/Satara, Loni/Ahmednagar, Rajahmundry and Kakinada/East Godavari, Tirupati/Chittoor, Siliguri/Darjeeling, Balasore/Baleswar, Rourkela/Sundargarh, Diamond Harbour/24 Paraganas South, Mohali/Rupnagar, Patiala/Fatehgarh Sahib and others). Fixing these needs the site's PIN matching code to also use each hospital's register district; that is code, not data, so left for his Claude Code side.
- 2026-12-30: waitlist (/waitlist page, server /waitlist, private waitlist.jsonl) and /nmc embed page built; NMC disclaimer bars copying, so embed/link only
Done 1 Jan 2027 (his 7:06 AM brief, read in his Chrome; every entry has "desig" per doctor and "checked": "2027-01-01"; no phone numbers, emails or addresses taken):
- Jalpaiguri Government Medical College and Hospital (Jalpaiguri, West Bengal): 69 doctors from jgmch.edu.in department pages; book = the state OPD booking page the college links to; no public enquiry phone or institutional email shown.
- JLN Medical College, Ajmer: 125 doctors, medicaleducation.rajasthan.gov.in/jlnajmer.
- Government Medical College, Kota: 150 doctors, /mckota.
- Sardar Patel Medical College and P.B.M. Hospital, Bikaner: 117 doctors, /mcbikaner.
- Jhalawar Medical College and S.R.G. Hospital: 74 doctors, /mcjhalawar.
- GMC Sikar and S.K. Hospital: 48 doctors, /mcsikar.
- GMC Barmer: 48 doctors, /mcbarmer.
- Pt. Deendayal Upadhyay MC and D.B. Hospital, Churu: 47 doctors, /mcchuru.
- GMC Bhilwara: 47 doctors, /mcbhilwara.
- Maharana Pratap GMC and Bangur Hospital, Pali: 45 doctors, /mcpali.
- GMC Bundi: 44 doctors, /mcbundi.
- GMC Nagaur and J.L.N. Hospital: 37 unit OPD doctors, /mcnagaur (designation given only for heads of department).
- GMC Sri Ganganagar: 31 doctors, /mcganganagar.
- GMC Jhunjhunu and B.D.K. Hospital: 31 doctors, /mcjhunjhunu.
- GMC Chittorgarh: 22 doctors, /mcchittorgarh.
- GMC Dholpur: 22 doctors, /mcdholpur.
- GMC Alwar: 21 doctors, /mcalwar.
- GMC Karauli: 21 doctors, /mckarauli.
- GMC Dungarpur: 16 doctors, /mcdungarpur.
- GMC Bharatpur: 15 doctors, /mcbharatpur.
- GMC Tonk and Saadat Hospital: 9 doctors, /mctonk.
Blocked 1 Jan 2027 (his Chrome): Tamil Nadu college sites on tn.gov.in (Thoothukudi, Virudhunagar, Kanyakumari and the rest) show an error page or never load; educationsector.rajasthan.gov.in asks for a login; the old education.rajasthan.gov.in teaching-staff links are gone (404).
No source found 1 Jan 2027: GMC Sirohi (department pages have no staff table); Banswara, Baran, Jaisalmer, Sawai Madhopur colleges (no link found on the portal home); Jamnagar, Hazaribag, Valsad, Bokaro, Panchmahal, Hassan, Ballari, Malda, Murshidabad, Mahabubnagar, Nalgonda, Mandi (web search shows only aggregator faculty lists, no own page).
Not done yet: backfill of desig/email/checked for the 20 largest hospitals (next round).
Round summary 1 Jan 2027 (Duet about $105 used this week at start, about $130 at end): hospitals added 21, doctors added 1,039; blank prefixes left 79 in the postal index and 113 by the India page's own check; districts with no source: Sirohi, Banswara, Baran, Jaisalmer, Sawai Madhopur, Jamnagar, Hazaribag, Valsad, Bokaro, Panchmahal, Hassan, Ballari, Malda, Murshidabad, Mahabubnagar, Nalgonda, Mandi, and the Tamil Nadu college districts (blocked).
Tried 1 Jan 2027 short round (his "Run the short round", in his Chrome, read-only): Jamnagar (the college address listed by WHO now shows a domain notice), Valsad (listed address does not resolve), Ballari VIMS (listed address is a domain-for-sale page), Hassan HIMS (listed address now an unrelated site), Mahabubnagar (listed address does not resolve), Murshidabad (site refuses the connection), Mandi SLBS (certificate error, not bypassed), Malda (teaching staff page gives names without departments, faculty table empty), Hazaribag SBMC (monthly faculty list is a scanned PDF only, not read), Bokaro, Panchmahal and Nalgonda (no own site found). No source found for all 12.
Backfill 1 Jan 2027: "desig" and "checked" added from each hospital's own page for Safdarjung Hospital (247 of 553 doctors), Mahatma Gandhi Hospital Jaipur (238 of 325), Lisie Hospital Kochi (151 of 391) and Subbaiah Medical College (134 of 347). No "email" added yet. Sri Ramachandra's old find-doctor page now redirects to a new site; KIMS Bhubaneswar's page shows no designations; D Y Patil's teaching staff page lists no names. The other 16 of the 20 largest lists come from PDFs that this browser cannot read directly; left for a later round.
Round summary 1 Jan 2027 short round (Duet about $130 used this week at start, about $140 at end): hospitals added 0, doctors added 0, designations added 770; blank prefixes left 79 in the postal index and 113 by the India page's own check; districts with no source: Jamnagar, Hazaribag, Valsad, Bokaro, Panchmahal, Hassan, Ballari, Malda, Murshidabad, Mahabubnagar, Nalgonda, Mandi.
Phone batch 1, 1 Jan 2027 (his 3:42 PM brief; hospitals with a booking link, largest first, read in his Chrome): 26 hospitals read, 16 numbers found on the hospital's or college's own contact, appointment or home page (saved with phone_source and checked), 8 had no own-page hospital number (only college, university or named officials' lines, or casualty only), 2 blocked (certificate error; page did not load). Official enquiry emails kept in a private file outside the repository, none committed.
Registry check 1 Jan 2027: facility.abdm.gov.in now opens the national providers registry; its public "Know Your Doctor/Facility" search asks for a CAPTCHA before any result, so no hospital was searched and nothing was read from it.
Round summary 1 Jan 2027 phone round (Duet about $139 used this week at start, about $150 at end): hospitals with a new phone 16; hospitals still without a phone 403; hospitals blocked 2 (RIMS Ranchi certificate error, IGIMS Patna did not load); registry: public search needs a CAPTCHA. Next: continue the booking-link list from Travancore Medicity, Al-Ameen, PDMMC Amravati onward, then hospitals without a link.
Phone batch 2, 1 Jan 2027 evening (his "Run the next batch"; his Chrome was not reachable, so pages were read through the cloud reader and the cloud browser, read only): 41 hospitals read, 26 numbers found on the hospital's or college's own page (phone, phone_source, checked), 13 had no own-page hospital number (chain-wide or admission lines only, placeholder contact, superintendent extensions, login page), 2 blocked (site did not answer). Official enquiry emails kept in the private file outside the repository, none committed.
Round summary 1 Jan 2027 phone batch 2 (Duet about $149 used this week at start, about $158 at end): hospitals with a new phone 26 (42 across both batches today); hospitals still without a phone 377; hospitals blocked 4 across both batches (RIMS Ranchi, IGIMS Patna, Ashwini Solapur, NIMS Hyderabad); registry: public search needs a CAPTCHA. Chains (Max, Apollo, Fortis) show only network-wide lines and are left out by his rule.
Phone batch 3, 1 Jan 2027 night (his "Run the next batch"; read through the cloud reader, read only): 17 hospitals read, 5 numbers found on the hospital's or college's own page, 10 had no own-page hospital number (college or dean lines only, anti-ragging line only, or a page that needs scripts), 1 blocked (MKCG Berhampur did not answer). Two official enquiry emails added to the private file outside the repository.
Round summary 1 Jan 2027 phone batch 3 (Duet about $157 used this week at start, about $162 at end, near the $165 stop): hospitals with a new phone 5 (47 across today's three batches); hospitals still without a phone 372; blocked 5 across today; registry public search needs a CAPTCHA.
Phone batch 4, 2 Jan 2027 (his Jan 2 brief with the labelled-number, no-shared-line and format rules; read through the cloud reader, read only): 18 hospitals read, 4 labelled numbers found on the hospital's own page, 12 had no suitable number (college, dean, admission, office, toll-free or unlabelled lines only, or no number on the page), 2 blocked (IGMC Shimla and ESIC Kalaburagi did not answer).
Phone batch 5, 2 Jan 2027: 24 hospitals read, 4 labelled numbers found, 19 had no suitable number (casualty, emergency, helpline, academic, admission, group-wide or switchboard-range lines only, a page showing another city's code, or no number on the page), 1 blocked (AIIMS Rae Bareli refuses automated reading). No new number matched one already in the file.
Round summary 2 Jan 2027 phone round (Duet about $168 used this week at start, about $174 at end; stopped after two batches under 5 numbers each): hospitals with a new phone 8; hospitals still without a phone 365; hospitals blocked 3 this round. Note: 19 hospitals from earlier data (before the phone rounds) share 6 group lines (Max, Manipal Kolkata, Apollo, Narayana, Kauvery Tiruchirappalli, Healthworld); left as they are, waiting for his word.
Group lines 2 Jan 2027: phone removed from 19 hospitals that shared 6 chain-wide call-centre numbers (Max, Manipal Kolkata, Apollo, Narayana, Kauvery Tiruchirappalli, Healthworld); booking links kept; 263 hospitals now have a hospital-specific phone.
Phone batch 6, 2 Jan 2027 night (his Jan 2 brief; cloud reader, read only): 16 hospitals read, 3 labelled numbers found, 13 had no suitable number (principal, nodal-officer or unlabelled lines only, a generic college line, a placeholder number, or no number on the page), 0 blocked.
Phone batch 7, 2 Jan 2027 night: 17 hospitals read, 4 labelled numbers found, 10 had no suitable number (dean, superintendent, helpline, generic or unlabelled lines only, or no number on the page), 3 blocked (Theni, Ariyalur and Talcher sites did not answer). No new number matched one already in the file.
Round summary 2 Jan 2027 night phone round (Duet about $174 used this week at start; stopped after two batches under 5 numbers each): hospitals with a new phone 7; hospitals still without a phone 377 (after the 19 shared group lines were cleared today); hospitals blocked 3 this round.
