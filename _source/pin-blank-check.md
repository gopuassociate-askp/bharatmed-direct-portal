# PIN codes that show no doctor (checked 30 Dec 2026)

How the site works: a PIN code's first 3 digits (india/hdata/pin3.json) give a state and district; the site then looks for a doctor city of that name in india/doctors/index.json. Every PIN prefix already shows directory hospitals (none is blank for hospitals). The gaps are doctors only.

PIN prefixes checked: 411.

Update 30 Dec 7:10 AM: Malappuram filled (Aster MIMS Hospital Kottakkal), so PIN 676 and 679 show doctors once the city files rebuild. Aster Ramesh Hospital Ongole added under Ongole; PIN 523 (Prakasam) now belongs in list A. Then filled: Kurnool (518), Srikakulam (532), Vizianagaram (535), Nizamabad (503), Anantapur (515). Believers Church Medical College Hospital added under Thiruvalla, so PIN 689 (Pathanamthitta) moves to list A. Expected count still showing no doctors after the rebuild: 261. Showing no doctors: 268.

## A. Doctors exist but the district name does not match the city name (40 PIN prefixes)
These need a district-to-city match in the app (for example Gurgaon district to Gurugram), not new data. Not changed here, because rounds write only to india/doctors.json.

| PIN prefix | State | District | Doctor city in data | Doctors |
|---|---|---|---|---|
| 122 | Haryana | Gurgaon | Gurugram | 722 |
| 140 | Punjab | Rupnagar | Mohali | 228 |
| 147 | Punjab | Fatehgarh Sahib | Patiala | 47 |
| 211 | Uttar Pradesh | Allahabad | Prayagraj | 152 |
| 263 | Uttarakhand | Nainital | Haldwani | 107 |
| 403 | Goa | South Goa | Panaji | 132 |
| 414 | Maharashtra | Ahmednagar | Loni | 165 |
| 415 | Maharashtra | Satara | Karad | 197 |
| 501 | Telangana | Ranga Reddy | Hyderabad | 310 |
| 517 | Andhra Pradesh | Chittoor | Aragonda, Tirupati | 532 |
| 520 | Andhra Pradesh | Krishna | Vijayawada | 250 |
| 521 | Andhra Pradesh | Krishna | Vijayawada | 250 |
| 533 | Andhra Pradesh | East Godavari | Kakinada, Rajahmundry | 201 |
| 574 | Karnataka | Dakshina Kannada | Mangaluru | 442 |
| 575 | Karnataka | Dakshina Kannada | Mangaluru | 442 |
| 576 | Karnataka | Udupi | Manipal | 152 |
| 601 | Tamil Nadu | Tiruvallur | Chennai | 88 |
| 602 | Tamil Nadu | Tiruvallur | Chennai | 88 |
| 603 | Tamil Nadu | Kanchipuram | Chennai | 589 |
| 631 | Tamil Nadu | Kanchipuram | Chennai | 589 |
| 682 | Kerala | Ernakulam | Kochi | 1015 |
| 683 | Kerala | Ernakulam | Kochi | 1015 |
| 734 | West Bengal | Darjeeling | Siliguri | 43 |
| 737 | Sikkim | East Sikkim | Gangtok | 60 |
| 743 | West Bengal | 24 Paraganas South | Diamond Harbour | 102 |
| 744 | Andaman and Nicobar Islands | South Andaman | Port Blair | 48 |
| 751 | Odisha | Khordha | Bhubaneswar | 1291 |
| 756 | Odisha | Baleswar | Balasore | 74 |
| 760 | Odisha | Ganjam | Berhampur | 150 |
| 761 | Odisha | Ganjam | Berhampur | 150 |
| 768 | Odisha | Sambalpur | Burla | 133 |
| 769 | Odisha | Sundargarh | Rourkela | 27 |
| 770 | Odisha | Sundargarh | Rourkela | 27 |
| 781 | Assam | Kamrup | Guwahati | 658 |
| 784 | Assam | Sonitpur | Tezpur | 57 |
| 788 | Assam | Cachar | Silchar | 79 |
| 793 | Meghalaya | East Khasi Hills | Shillong | 68 |
| 799 | Tripura | West Tripura | Agartala | 253 |
| 831 | Jharkhand | East Singhbhum | Jamshedpur | 62 |
| 832 | Jharkhand | East Singhbhum | Jamshedpur | 62 |

## B. No doctor list at all (228 PIN prefixes, 213 districts), biggest first by directory hospital count

| District | State | PIN prefixes | Directory hospitals |
|---|---|---|---|
| Jalgaon | Maharashtra | 425 | 520 | DUPMC faculty lists are pictures only |
| Erode | Tamil Nadu | 638 | 432 | Medway Erode has 12 doctors only |
| Belagavi | Karnataka | 590, 591 | 430 | filled 30 Dec (KLE) |
| Kurnool | Andhra Pradesh | 518 | 414 |
| Prakasam | Andhra Pradesh | 523 | 407 |
| Malappuram | Kerala | 676, 679 | 391 |
| Mahesana | Gujarat | 384 | 366 |
| Y.S.R. | Andhra Pradesh | 516 | 358 |
| Banas kantha | Gujarat | 385 | 346 |
| Kachchh | Gujarat | 370 | 342 |
| Anantapur | Andhra Pradesh | 515 | 338 |
| West Godavari | Andhra Pradesh | 534 | 328 |
| Alwar | Rajasthan | 301 | 309 |
| Kanniyakumari | Tamil Nadu | 629 | 277 |
| Anand | Gujarat | 388 | 274 | filled 30 Dec |
| Hisar | Haryana | 125 | 269 | filled 30 Dec |
| Jaunpur | Uttar Pradesh | 222, 223 | 268 |
| Buldhana | Maharashtra | 443 | 262 |
| Hoshiarpur | Punjab | 146 | 258 | filled 30 Dec |
| Medinipur East | West Bengal | 721 | 255 |
| Hassan | Karnataka | 573 | 253 |
| Sabar kantha | Gujarat | 383 | 250 |
| Sikar | Rajasthan | 332 | 245 |
| Mandya | Karnataka | 571 | 236 |
| Virudhunagar | Tamil Nadu | 626 | 234 |
| Junagadh | Gujarat | 362 | 232 |
| Nadia | West Bengal | 741 | 226 |
| Khammam | Telangana | 507 | 223 | filled 30 Dec |
| Saharanpur | Uttar Pradesh | 247 | 222 |
| Yavatmal | Maharashtra | 445 | 222 |
| Ballari | Karnataka | 583 | 220 |
| Chandrapur | Maharashtra | 442 | 218 |
| Srikakulam | Andhra Pradesh | 532 | 218 |
| Tuticorin | Tamil Nadu | 628 | 217 |
| Valsad | Gujarat | 396 | 215 |
| Bulandshahr | Uttar Pradesh | 203 | 214 |
| Dhule | Maharashtra | 424 | 214 | filled 30 Dec |
| Idukki | Kerala | 685 | 214 |
| Palakkad | Kerala | 527, 678 | 211 |
| Hooghly | West Bengal | 712 | 211 |
| Kheda | Gujarat | 387 | 207 |
| Vizianagaram | Andhra Pradesh | 535 | 206 |
| Nalgonda | Telangana | 508 | 200 |
| Ganganagar | Rajasthan | 335 | 195 |
| Bharuch | Gujarat | 392, 393 | 191 |
| Uttara Kannada | Karnataka | 581 | 191 |
| Gurdaspur | Punjab | 145 | 190 |
| Basti | Uttar Pradesh | 272 | 190 |
| Nizamabad | Telangana | 503 | 189 |
| Mathura | Uttar Pradesh | 281 | 185 |
| Rohtak | Haryana | 124 | 182 |
| Panipat | Haryana | 132 | 182 | filled 30 Dec |
| Jhunjhunu | Rajasthan | 333 | 182 |
| Sonipat | Haryana | 131 | 181 | filled 30 Dec |
| Haridwar | Uttarakhand | 249 | 181 |
| Murshidabad | West Bengal | 742 | 181 |
| Ajmer | Rajasthan | 305 | 180 |
| Pathanamthitta | Kerala | 689 | 178 |
| Kota | Rajasthan | 324 | 175 |
| Panchmahal | Gujarat | 389 | 173 |
| Alappuzha | Kerala | 688, 690 | 169 |
| Nagaur | Rajasthan | 341 | 168 |
| Raigarh | Maharashtra | 402, 410 | 165 |
| Kasaragod | Kerala | 671 | 163 |
| Amreli | Gujarat | 365 | 161 |
| Sivaganga | Tamil Nadu | 630 | 161 |
| Bhiwani | Haryana | 127 | 160 |
| Gonda | Uttar Pradesh | 271 | 159 |
| Bijnor | Uttar Pradesh | 246 | 157 |
| Jamnagar | Gujarat | 361 | 149 |
| Raigarh | Chhattisgarh | 496 | 149 |
| Sagar | Madhya Pradesh | 470 | 146 |
| Krishnagiri | Tamil Nadu | 635 | 146 | Kauvery Hosur added 30 Dec; needs alias Krishnagiri to Hosur |
| Tiruvannamalai | Tamil Nadu | 606 | 144 |
| Ramanathapuram | Tamil Nadu | 623 | 144 |
| Rewari | Haryana | 123 | 143 |
| Cuddalore | Tamil Nadu | 607, 608 | 142 |
| Yamunanagar | Haryana | 135 | 140 |
| Malda | West Bengal | 732 | 135 |
| Villupuram | Tamil Nadu | 604 | 134 |
| Surendranagar | Gujarat | 363 | 133 |
| Bhilwara | Rajasthan | 311 | 128 |
| Pali | Rajasthan | 306 | 127 |
| Birbhum | West Bengal | 731 | 125 |
| Gadag | Karnataka | 582 | 124 |
| Sultanpur | Uttar Pradesh | 228 | 122 |
| Bikaner | Rajasthan | 334 | 119 |
| Bhandara | Maharashtra | 441 | 119 |
| Pudukkottai | Tamil Nadu | 622 | 119 |
| Kurukshetra | Haryana | 136 | 118 |
| Mirzapur | Uttar Pradesh | 231 | 117 |
| Begusarai | Bihar | 851 | 117 |
| Gaya | Bihar | 823, 824 | 114 |
| Mandi | Himachal Pradesh | 175 | 112 |
| Tiruvarur | Tamil Nadu | 610 | 110 |
| Barnala | Punjab | 148 | 109 |
| Chandauli | Uttar Pradesh | 232 | 109 |
| Sitapur | Uttar Pradesh | 261 | 109 |
| Bharatpur | Rajasthan | 321 | 109 |
| Korba | Chhattisgarh | 459 | 109 |
| Barabanki | Uttar Pradesh | 225 | 108 |
| Bhagalpur | Bihar | 812 | 108 |
| Kheri | Uttar Pradesh | 262 | 107 |
| Panchkula | Haryana | 134 | 105 | filled 30 Dec |
| Barmer | Rajasthan | 344 | 105 |
| Firozpur | Punjab | 152 | 102 |
| Churu | Rajasthan | 331 | 102 |
| Adilabad | Telangana | 504 | 102 |
| Jind | Haryana | 126 | 100 |
| Shahjahanpur | Uttar Pradesh | 242 | 99 |
| Bokaro | Jharkhand | 807, 818, 827 | 98 |
| Mayurbhanj | Odisha | 757 | 97 |
| Moga | Punjab | 142 | 95 |
| Vaishali | Bihar | 844 | 95 |
| Madhubani | Bihar | 847 | 95 |
| Hazaribag | Jharkhand | 825 | 91 |
| Dhar | Madhya Pradesh | 454 | 89 |
| Mau | Uttar Pradesh | 275 | 87 |
| Medak | Telangana | 502 | 87 |
| Jajapur | Odisha | 755 | 87 |
| Dhenkanal | Odisha | 759 | 87 |
| Khargone | Madhya Pradesh | 451 | 85 |
| Ballia | Uttar Pradesh | 277 | 84 |
| Dewas | Madhya Pradesh | 455 | 82 |
| Balangir | Odisha | 767 | 82 |
| Fatehpur | Uttar Pradesh | 212 | 80 |
| Sehore | Madhya Pradesh | 466 | 80 |
| Tonk | Rajasthan | 304 | 79 |
| Sawai Madhopur | Rajasthan | 322 | 79 |
| Surguja | Chhattisgarh | 497 | 79 |
| Deoria | Uttar Pradesh | 274 | 78 |
| Chittorgarh | Rajasthan | 312 | 78 |
| Betul | Madhya Pradesh | 460 | 77 |
| Nagapattinam | Tamil Nadu | 609, 611 | 77 |
| Neemuch | Madhya Pradesh | 458 | 75 |
| Mahabubnagar | Telangana | 509 | 75 |
| Firozabad | Uttar Pradesh | 215, 283 | 74 |
| Balaghat | Madhya Pradesh | 481 | 74 |
| Jalpaiguri | West Bengal | 735 | 74 |
| Samastipur | Bihar | 848 | 74 |
| Etawah | Uttar Pradesh | 206 | 73 |
| Vidisha | Madhya Pradesh | 464 | 73 |
| Sitamarhi | Bihar | 843 | 73 |
| Hardoi | Uttar Pradesh | 241 | 72 |
| Kendujhar | Odisha | 758 | 69 |
| Sirohi | Rajasthan | 307 | 67 |
| Banswara | Rajasthan | 327 | 66 |
| Hathras | Uttar Pradesh | 204 | 65 |
| Una | Himachal Pradesh | 174 | 64 |
| Purnia | Bihar | 854 | 64 |
| Jalore | Rajasthan | 343 | 63 |
| Giridih | Jharkhand | 815 | 63 |
| Palamu | Jharkhand | 822 | 63 |
| Nalanda | Bihar | 803 | 61 |
| Gulbarga | Karnataka | 585 | 60 |
| Hamirpur | Himachal Pradesh | 177 | 59 |
| Bastar | Chhattisgarh | 494 | 59 |
| Jalaun | Uttar Pradesh | 285 | 58 |
| Kalahandi | Odisha | 766 | 58 |
| Bundi | Rajasthan | 323 | 57 |
| Ghazipur | Uttar Pradesh | 233 | 56 |
| Dungarpur | Rajasthan | 314 | 56 |
| Shajapur | Madhya Pradesh | 465 | 56 |
| Shahdol | Madhya Pradesh | 484 | 55 |
| Satna | Madhya Pradesh | 485 | 55 |
| Hoshangabad | Madhya Pradesh | 461 | 52 |
| Morena | Madhya Pradesh | 476 | 52 |
| Siwan | Bihar | 841 | 52 |
| Jhalawar | Rajasthan | 326 | 51 |
| Bhind | Madhya Pradesh | 477 | 51 |
| Katni | Madhya Pradesh | 483 | 51 |
| Koraput | Odisha | 763, 764 | 51 |
| Mainpuri | Uttar Pradesh | 205 | 48 |
| Narsinghpur | Madhya Pradesh | 487 | 48 |
| Ramgarh | Jharkhand | 829 | 48 |
| Chhatarpur | Madhya Pradesh | 471 | 46 |
| Dinajpur Dakshin | West Bengal | 733 | 46 |
| West Garo Hills | Meghalaya | 794 | 45 |
| Munger | Bihar | 811 | 45 |
| East Champaran | Bihar | 845 | 45 |
| Guna | Madhya Pradesh | 473 | 43 |
| Nawada | Bihar | 805 | 43 |
| Etah | Uttar Pradesh | 207 | 42 |
| Banda | Uttar Pradesh | 210 | 42 |
| Farrukhabad | Uttar Pradesh | 209 | 41 |
| Nagaon | Assam | 782 | 41 |
| Kishanganj | Bihar | 855 | 41 |
| Dumka | Jharkhand | 814, 816 | 40 |
| Saharsa | Bihar | 852 | 39 |
| Rayagada | Odisha | 765 | 38 |
| Banka | Bihar | 813 | 37 |
| Baran | Rajasthan | 325 | 36 |
| Kaimur (Bhabua) | Bihar | 821 | 36 |
| Baramulla | Jammu and Kashmir | 193 | 33 |
| Dholpur | Rajasthan | 328 | 33 |
| Jaisalmer | Rajasthan | 345 | 33 |
| Kandhamal | Odisha | 762 | 33 |
| Budgam | Jammu and Kashmir | 191 | 32 |
| Datia | Madhya Pradesh | 475 | 31 |
| Buxar | Bihar | 802 | 31 |
| Burhanpur | Madhya Pradesh | 450 | 30 |
| Pratapgarh | Uttar Pradesh | 230 | 27 |
| Tikamgarh | Madhya Pradesh | 472 | 24 |
| Kinnaur | Himachal Pradesh | 172 | 23 |
| Papum Pare | Arunachal Pradesh | 791 | 21 |
| Jehanabad | Bihar | 804 | 20 |
| Seraikella-Kharsawan | Jharkhand | 833 | 19 |
| Bongaigaon | Assam | 783 | 18 |
| Panna | Madhya Pradesh | 488 | 17 |
| Mokokchung | Nagaland | 798 | 14 |
| Dimapur | Nagaland | 797 | 9 |
| Daman | Daman and Diu | 369 | 5 |
| Tawang | Arunachal Pradesh | 790 | 2 |

30 Dec 2026 9:20 AM: 165 of 411 three-digit PIN prefixes still show no doctors (was 261 at 7:52 AM). 30 of these already have doctors under another city name (Kochi/Ernakulam style) and need the site's PIN matching to use the register district; 135 are truly empty. Count made with work/pinblank.py logic, which copies the site's own name matching (brackets and words like district ignored).
30 Dec 2026 9:22 AM: after 25 Uttar Pradesh district hospitals from the 2025 Amarnath list, 139 prefixes still show no doctors (30 of them already have doctors under another city name).
