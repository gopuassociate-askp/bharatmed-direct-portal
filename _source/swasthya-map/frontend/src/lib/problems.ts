// Maps a patient's everyday description ("pain in stomach", "pet dard", "पेट दर्द") to the kind of doctor to see.
// This is for finding hospitals only. It does not diagnose anything.
import { search, type Index, type Row } from "./realData";

export interface Problem {
  id: string;
  label: string;
  doctor: string;
  match: RegExp;
  /** Department in the directory that answers this problem directly. */
  dept?: string;
  /** For specialities the official lists don't record: hospitals are found by their own name. */
  name?: RegExp;
  /** Departments where such patients are commonly seen first. */
  general: string[];
  urgent?: string;
}

const MED = "General Medicine", SURG = "General Surgery";

// Order matters: emergencies and narrower problems come before broader ones.
export const PROBLEMS: Problem[] = [
  { id: "heart", label: "Chest pain or heart problem", doctor: "Cardiologist (heart doctor)", dept: "Cardiology", general: [MED],
    match: /chest pain|heart|cardi|seene? (me )?dard|chhati|dil\b|सीने|छाती|दिल|हृदय/i,
    urgent: "New or strong chest pain can be a heart attack. Call 108 or 112 now, or go to the nearest emergency. Do not spend time comparing hospitals." },
  { id: "accident", label: "Accident or serious injury", doctor: "Emergency / trauma doctor", dept: "Trauma & Accident care", general: ["Orthopaedics", SURG],
    match: /accident|injur|bleeding|trauma|chot\b|durghatna|दुर्घटना|चोट|एक्सीडेंट/i,
    urgent: "For a serious injury or heavy bleeding, call 108 or 112 now and go to the nearest emergency." },
  { id: "stroke", label: "Stroke, head injury, fits, brain or spine", doctor: "Neurologist or neurosurgeon", dept: "Neurosurgery", name: /neuro|\bbrain|\bspine/i, general: [MED],
    match: /stroke|paraly|lakwa|fits\b|seizure|brain|neuro|spine|head injury|लकवा|दौरा|दिमाग/i,
    urgent: "Sudden face drooping, arm weakness, trouble speaking, a fit or a head injury needs emergency care now. Call 108 or 112." },
  { id: "urine", label: "Kidney stone or urine problem", doctor: "Urologist", dept: "Urology", general: [SURG],
    match: /urolog|urin|kidney stone|\bstone|prostate|pathri|peshab|पथरी|पेशाब/i },
  { id: "kidney", label: "Kidney disease or dialysis", doctor: "Nephrologist (kidney doctor)", name: /kidney|nephro|dialysis/i, general: [MED, "Urology"],
    match: /kidney|nephro|dialysis|gurda|किडनी|गुर्द|डायलिसिस/i },
  { id: "stomach", label: "Stomach pain, acidity, liver", doctor: "Gastroenterologist (stomach and liver doctor)", name: /gastro|digestive|\bliver/i, general: [MED, SURG],
    match: /stomach|abdom|belly|tummy|gastr|acidity|\bgas\b|vomit|loose motion|diarr|constipat|liver|jaundice|\bpet\b|peeliya|ulti|पेट|गैस|उल्टी|दस्त|लिवर|पीलिया/i,
    urgent: "Go to an emergency at once if the pain is severe, the belly is hard, there is blood in vomit or stool, or the person is very drowsy." },
  { id: "surgery", label: "Piles, hernia, appendix, gall bladder", doctor: "General surgeon", dept: SURG, general: [],
    match: /piles|hernia|appendi|gall ?bladder|fistula|bawasir|बवासीर|हर्निया|अपेंडिक्स/i },
  { id: "bones", label: "Bone, joint, knee or back pain", doctor: "Orthopaedic surgeon", dept: "Orthopaedics", general: [],
    match: /bone|joint|knee|hip\b|back ?pain|fracture|ortho|shoulder|haddi|ghutn|kamar|हड्डी|घुटन|कमर|जोड़|फ्रैक्चर/i },
  { id: "eye", label: "Eye problem", doctor: "Ophthalmologist (eye doctor)", dept: "Eye (Ophthalmology)", general: [],
    match: /\beyes?\b|vision|cataract|ophthal|aankh|motiyabind|आंख|आँख|मोतियाबिंद/i },
  { id: "ent", label: "Ear, nose or throat", doctor: "ENT specialist", dept: "ENT", general: [],
    match: /\bear\b|\bears\b|nose|throat|tonsil|sinus|hearing|\bent\b|\bkaan|\bnaak|\bgala\b|कान|नाक|गला/i },
  { id: "teeth", label: "Teeth or jaw", doctor: "Dentist", dept: "Dental & Oral surgery", general: [],
    match: /tooth|teeth|dental|dentist|gum|jaw|\bdaa?nt|दांत|दाँत/i },
  { id: "pregnancy", label: "Pregnancy or women's health", doctor: "Gynaecologist", dept: "Obstetrics & Gynaecology", general: [],
    match: /pregnan|period|delivery|uterus|gyn|maternity|garbh|mahavari|गर्भ|माहवारी|डिलीवरी|प्रसव/i },
  { id: "child", label: "Child or newborn is unwell", doctor: "Paediatrician (child doctor)", dept: "Paediatrics", general: [],
    match: /child|baby|infant|newborn|paediat|pediat|bachch|बच्च|शिशु/i },
  { id: "cancer", label: "Cancer or a lump", doctor: "Oncologist (cancer doctor)", dept: "Cancer care", general: [],
    match: /cancer|tumou?r|lump|onco|gaanth|chemo|कैंसर|गांठ/i },
  { id: "mental", label: "Depression, anxiety, sleep, addiction", doctor: "Psychiatrist", dept: "Mental health", general: [MED],
    match: /depress|anxiety|mental|psychiatr|sleep|addiction|nasha|tanav|तनाव|नशा|मानसिक/i },
  { id: "burns", label: "Burns", doctor: "Burns or plastic surgeon", dept: "Plastic surgery & Burns", general: [SURG],
    match: /\bburn|scald|\bjal gay|जल गय|झुलस/i, urgent: "A large or deep burn, or a burn on the face, needs emergency care now. Call 108 or 112." },
  { id: "breathing", label: "Breathing, cough, asthma, TB", doctor: "Physician first: breathlessness can be the heart or the lungs", name: /chest|pulmo|\blung|\bt\.?b\b|asthma/i, general: [MED],
    match: /breath|cough|asthma|lung|\btb\b|tubercul|saans|khansi|khaansi|सांस|साँस|खांसी|दमा|टीबी/i,
    urgent: "If breathlessness is new, getting worse, comes while resting, or comes with chest pain or sweating, it can be the heart. Call 108 or 112 now, or go to the nearest emergency." },
  { id: "diabetes", label: "Sugar (diabetes), thyroid, BP", doctor: "Physician or endocrinologist", name: /diabet|endocrin|thyroid/i, general: [MED],
    match: /diabet|sugar|thyroid|blood pressure|\bbp\b|madhumeh|शुगर|मधुमेह|थायराइड|बीपी/i },
  { id: "skin", label: "Skin or hair", doctor: "Dermatologist (skin doctor)", name: /\bskin|dermat/i, general: [MED],
    match: /skin|rash|itch|hair|acne|derma|khujli|चमड़ी|त्वचा|खुजली|बाल/i },
  { id: "fever", label: "Fever or general illness", doctor: "Physician (MD Medicine)", dept: MED, general: [],
    match: /fever|weakness|body ?ache|headache|dengue|malaria|typhoid|bukhar|kamzori|sir dard|बुखार|कमजोरी|सिर दर्द|डेंगू/i },
];

export const findProblem = (text: string) => (text.trim() ? PROBLEMS.find((p) => p.match.test(text)) : undefined);

/** Hospitals for a problem in a place: specialist matches first, then hospitals where it is commonly seen first. */
export function hospitalsFor(ix: Index, p: Problem, state = "", district = "") {
  const pool = search(ix, { state, district });
  const isSpecial = (r: Row) => (p.dept ? r.depts.includes(p.dept) : false) || (p.name ? p.name.test(r.name) : false);
  const special = pool.filter(isSpecial);
  const general = p.general.length ? pool.filter((r) => !isSpecial(r) && p.general.some((d) => r.depts.includes(d))) : [];
  const rank = (r: Row) => (p.name?.test(r.name) ? 0 : 100) + r.depts.length;
  special.sort((a, b) => rank(a) - rank(b));
  return { special, general };
}
