import UrgentPage from "./pages/UrgentPage";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { Building2, Stethoscope, IndianRupee, Scale, MapPin, Bot, FileHeart, HeartHandshake, Microscope, Menu, X } from "lucide-react";
import { useState } from "react";
import { usePlaceMemory } from "./lib/place";
import { useCompareIds } from "./lib/compare";
import { STATIC } from "./lib/api";
import {
  HomePage, HospitalsPage, HospitalDetailPage, TreatmentsPage, DoctorsPage,
  CostFinderPage, ComparePage, PincodePage, AssistantPage, MyHealthPage,
  DonationPage, ResearchPage, InfoPage,
} from "./pages/SwasthyaPages";
import { RealHomePage, RealHospitalsPage, RealHospitalDetailPage, RealDoctorsPage, RealPincodePage } from "./pages/RealPages";
import { CityPage, StatePage } from "./pages/StartPages";
import { CghsPage } from "./pages/CghsPage";
import { LanguagePicker, WhatsAppButton, ReportButton } from "./components/Help";
import IvfPage from "./pages/IvfPage";
import { FindPage, ChooseComparePage, DonationInfoPage, ResearchInfoPage, TreatmentsInfoPage, CostInfoPage, FreeCarePage } from "./pages/GuidePages";

const NAV = [
  ...(STATIC ? [{ to: "/find", label: "Find by problem", icon: Stethoscope }, { to: "/free-care", label: "Free treatment", icon: HeartHandshake }] : []),
  { to: "/hospitals", label: "Hospitals", icon: Building2 },
  { to: "/treatments", label: "Treatments & AYUSH", icon: Stethoscope },
  { to: "/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/cost-finder", label: "Cost Finder", icon: IndianRupee },
  { to: "/pincode", label: "PIN Lookup", icon: MapPin },
  { to: "/assistant", label: "Swasthya AI", icon: Bot },
  ...(STATIC ? [] : [{ to: "/my-health", label: "My Health", icon: FileHeart }]),
  { to: "/donation", label: "Donation & Transplant", icon: HeartHandshake },
  { to: "/research", label: "Research & Tech", icon: Microscope },
];

// The five things most visitors come for stay in the top bar. Everything else is under "More".
const MAIN = STATIC ? ["/find", "/hospitals", "/doctors", "/free-care", "/cost-finder"] : NAV.map((n) => n.to);
const TOP = MAIN.map((to) => NAV.find((n) => n.to === to)!);
const MORE = NAV.filter((n) => !MAIN.includes(n.to));

export default function App() {
  const { ids } = useCompareIds();
  const [open, setOpen] = useState(false);
  usePlaceMemory();
  const loc = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a href="/?view=world" data-testid="switch-site" className="flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-[#0f4c3f] text-white text-sm font-semibold text-center"><span aria-hidden>🌍</span> Patient from another country? Open the international site <span aria-hidden>→</span></a>
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-teal-900 tracking-tight">
            <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-extrabold">S</span>
            <span className="hidden sm:inline notranslate">Swasthya Map</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {TOP.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`px-3 py-1.5 rounded-lg transition ${
                  loc.pathname === n.to ? "bg-teal-50 text-teal-700 font-semibold" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {n.label}
              </Link>
            ))}
            {MORE.length > 0 && (
              <details key={loc.pathname} className="relative">
                <summary className="list-none cursor-pointer px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">More ▾</summary>
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg p-2 flex flex-col">
                  {MORE.map((n) => <Link key={n.to} to={n.to} className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100">{n.label}</Link>)}
                </div>
              </details>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {STATIC && <LanguagePicker />}
            <Link
              to="/compare"
              data-testid="compare-tray-link"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
            >
              <Scale className="w-4 h-4" />
              <span className="hidden sm:inline">Compare</span> ({ids.length}/4)
            </Link>
            <button onClick={() => setOpen(!open)} className="lg:hidden p-2 rounded-lg border border-slate-200">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-2 gap-2">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                {n.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <div role="note" className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs text-center px-4 py-2">
        {!STATIC ? "Demo version: doctors, prices, ratings, beds and empanelment details are sample data, not real information." :
          "Please confirm details with the hospital."} In an emergency call <a className="font-bold underline px-1" href="tel:112">112</a> or <a className="font-bold underline px-1" href="tel:108">108</a>
      </div>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={STATIC ? <RealHomePage /> : <HomePage />} />
          <Route path="/hospitals" element={STATIC ? <RealHospitalsPage /> : <HospitalsPage />} />
          <Route path="/hospitals/:id" element={STATIC ? <RealHospitalDetailPage /> : <HospitalDetailPage />} />
          <Route path="/treatments" element={STATIC ? <TreatmentsInfoPage /> : <TreatmentsPage />} />
          <Route path="/doctors" element={STATIC ? <RealDoctorsPage /> : <DoctorsPage />} />
          <Route path="/ivf" element={<IvfPage />} />
          <Route path="/urgent" element={<UrgentPage />} />
          <Route path="/cost-finder" element={STATIC ? <CostInfoPage /> : <CostFinderPage />} />
          <Route path="/compare" element={STATIC ? <ChooseComparePage /> : <ComparePage />} />
          <Route path="/state/:slug" element={<StatePage />} />
          <Route path="/city" element={<CityPage />} />
          <Route path="/cghs" element={<CghsPage />} />
          <Route path="/pincode" element={STATIC ? <RealPincodePage /> : <PincodePage />} />
          {STATIC && <Route path="/find" element={<FindPage />} />}
          {STATIC && <Route path="/free-care" element={<FreeCarePage />} />}
          <Route path="/assistant" element={<AssistantPage />} />
          {!STATIC && <Route path="/my-health" element={<MyHealthPage />} />}
          <Route path="/donation" element={STATIC ? <DonationInfoPage /> : <DonationPage />} />
          <Route path="/research" element={STATIC ? <ResearchInfoPage /> : <ResearchPage />} />
          <Route path="/guidelines" element={<InfoPage section="guidelines" />} />
          <Route path="/privacy" element={<InfoPage section="privacy" />} />
          <Route path="/terms" element={<InfoPage section="terms" />} />
        </Routes>
        {STATIC && <ReportButton path={loc.pathname} />}
      </main>
      {STATIC && <WhatsAppButton />}

      <footer className="bg-slate-900 text-slate-300 text-sm py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <p className="font-bold text-white text-base">Swasthya Map — National Healthcare Intelligence</p>
            <p className="text-slate-400 text-xs mt-1">Hospital data: National Hospital Directory (data.gov.in) and the National Health Authority PM-JAY hospital list (via github.com/amithrh/jan-sahayak-data), and hospitals © <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> (ODbL). Confirm details with the hospital before visiting.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link to="/guidelines" className="hover:text-white">Medical & Emergency Guidelines</Link>
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms of Use</Link>
            <a href="/join" data-testid="join-link" className="text-teal-400 font-semibold hover:underline">Doctors & hospitals: list yourself free</a>
            <a href="/listed" className="hover:text-white">Listed doctors & hospitals</a>
            <a href="https://ors.gov.in" target="_blank" rel="noreferrer" className="text-teal-400 hover:underline">ORS Govt Portal</a>
            <a href="https://esanjeevani.mohfw.gov.in" target="_blank" rel="noreferrer" className="text-teal-400 hover:underline">eSanjeevani</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
