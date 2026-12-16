import { useEffect, useState } from "react";
import { MessageCircle, Flag } from "lucide-react";

const LANGUAGES: [string, string][] = [
  ["en", "English"], ["hi", "हिन्दी"], ["bn", "বাংলা"], ["te", "తెలుగు"], ["mr", "मराठी"], ["ta", "தமிழ்"],
  ["ur", "اردو"], ["gu", "ગુજરાતી"], ["kn", "ಕನ್ನಡ"], ["or", "ଓଡ଼ିଆ"], ["ml", "മലയാളം"], ["pa", "ਪੰਜਾਬੀ"],
  ["as", "অসমীয়া"], ["mai", "मैथिली"], ["sat", "ᱥᱟᱱᱛᱟᱲᱤ"], ["ks", "کٲشُر"], ["ne", "नेपाली"], ["gom", "कोंकणी"],
  ["sd", "سنڌي"], ["doi", "डोगरी"], ["mni-Mtei", "ꯃꯩꯇꯩꯂꯣꯟ"], ["brx", "बड़ो"], ["sa", "संस्कृतम्"],
];

function current() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "en";
}

// Translation is done by Google's website translator. It is loaded only after the visitor picks a language.
function loadTranslator() {
  if (document.getElementById("google-translate-script")) return;
  // Google Translate moves text nodes that React owns; without this React throws while navigating.
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    return child.parentNode === this ? (remove.call(this, child) as T) : child;
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    return insert.call(this, node, ref && ref.parentNode !== this ? null : ref) as T;
  };
  const holder = document.createElement("div");
  holder.id = "google_translate_element";
  holder.style.display = "none";
  document.body.appendChild(holder);
  (window as any).googleTranslateElementInit = () => {
    new (window as any).google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "google-translate-script";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(s);
}

export function LanguagePicker() {
  const lang = current();
  useEffect(() => { if (lang !== "en") loadTranslator(); }, [lang]);
  return (
    <select aria-label="Language" data-testid="language" value={lang} translate="no"
      className="notranslate border border-teal-600 rounded-lg bg-white text-teal-900 text-sm font-semibold px-1.5 py-1.5 w-[6.75rem]"
      onChange={(e) => {
        const v = e.target.value;
        document.cookie = v === "en" ? "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" : `googtrans=/en/${v}; path=/`;
        location.reload();
      }}>
      {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{code === "en" ? "🌐 English" : name}</option>)}
    </select>
  );
}

let contactPromise: Promise<string> | null = null;
function useWhatsApp() {
  const [num, setNum] = useState("");
  useEffect(() => {
    contactPromise ??= fetch(`${import.meta.env.BASE_URL}contact.json`).then((r) => r.json()).then((c) => String(c.whatsapp || "").replace(/\D/g, "")).catch(() => "");
    contactPromise.then((n) => setNum(n.length === 10 ? "91" + n : n));
  }, []);
  return num;
}

export function WhatsAppButton() {
  const num = useWhatsApp();
  if (!num) return null;
  return (
    <a data-testid="whatsapp-help" href={`https://wa.me/${num}?text=${encodeURIComponent("Namaste, I need help on Swasthya Map.")}`} target="_blank" rel="noreferrer"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-green-600 text-white px-4 py-3 text-sm font-semibold shadow-lg">
      <MessageCircle className="w-5 h-5" /> Help on WhatsApp
    </a>
  );
}

export function ReportButton({ path }: { path: string }) {
  const num = useWhatsApp();
  if (!num || !/^\/hospitals\/.+/.test(path)) return null;
  return (
    <div className="max-w-5xl mx-auto px-4 pt-2 pb-8">
      <button data-testid="report-wrong" className="inline-flex items-center gap-2 text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5"
        onClick={() => {
          const name = document.querySelector("main h1")?.textContent || "this hospital";
          const text = `Wrong information on Swasthya Map\nHospital: ${name}\nPage: ${location.href}\nWhat is wrong: `;
          window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
        }}>
        <Flag className="w-4 h-4" /> Report wrong information
      </button>
    </div>
  );
}
