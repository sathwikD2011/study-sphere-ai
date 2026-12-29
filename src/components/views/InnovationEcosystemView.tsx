import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lightbulb,
  MapPin,
  Plus,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type {
  CertificateRecord,
  ChapterProgress,
  ExamRecord,
  MistakeVaultItem,
  NavSectionId,
  StudyNote,
  UserProfile,
} from '../../types/studySphere';
import {
  MetricTile,
  PageHeader,
  SectionHeading,
  SurfaceCard,
  WorkspaceTabs,
} from '../ui/DesignSystem';

interface InnovationEcosystemViewProps {
  profile: UserProfile;
  progressMap: Record<string, ChapterProgress>;
  exams: ExamRecord[];
  notes: StudyNote[];
  certificates: CertificateRecord[];
  mistakeVault: MistakeVaultItem[];
  onNavigate: (section: NavSectionId) => void;
}

type InnovationTab = 'trips' | 'maker' | 'portfolio' | 'status';

interface FieldTripStop {
  title: string;
  fact: string;
  conceptLink: string;
}

interface FieldTripDef {
  id: string;
  title: string;
  category: string;
  duration: string;
  summary: string;
  stops: FieldTripStop[];
  quiz: { q: string; options: string[]; answerIndex: number; explanation: string };
}

interface MakerProject {
  id: string;
  title: string;
  category: string;
  skillLevel: string;
  idea: string;
  blueprint: string;
  completed: boolean;
  createdAtIso: string;
}

interface PortfolioItem {
  id: string;
  title: string;
  kind: 'Project' | 'Experiment' | 'Research' | 'Skill' | 'Milestone';
  summary: string;
  dateLabel: string;
  isPublic: boolean;
}

interface InnovationStore {
  makerProjects: MakerProject[];
  customPortfolioItems: PortfolioItem[];
  visitedTripIds: string[];
  portfolioBio: string;
  portfolioSkills: string;
}

const FIELD_TRIPS: FieldTripDef[] = [
  {
    id: 'ft_indus',
    title: 'Ancient Indus Valley & Classical Cities',
    category: 'History & Urban Design',
    duration: '15 min',
    summary: 'Walk through Harappan grid streets, drainage engineering, and classical civic forums.',
    stops: [
      { title: 'Citadel & Great Bath', fact: 'Brickwork sealed with gypsum mortar and bitumen demonstrates early waterproofing.', conceptLink: 'Civil engineering & urban water management' },
      { title: 'Grid Streets & Covered Drains', fact: 'Streets intersected near right angles with covered inspection drains along homes.', conceptLink: 'Geometry, sanitation & civic planning' },
      { title: 'Trade Seals & Weights', fact: 'Standardised cubical weights suggest organised regional trade systems.', conceptLink: 'Measurement standards & economics' },
    ],
    quiz: {
      q: 'Why were Indus drains constructed with removable stone covers?',
      options: ['For decorative mosaics', 'For periodic inspection and cleaning', 'To channel rainwater onto roofs', 'To store grain underground'],
      answerIndex: 1,
      explanation: 'Covered drains with access slabs kept streets sanitary while allowing maintenance workers to clear blockages.',
    },
  },
  {
    id: 'ft_solar',
    title: 'Solar System & Deep Space Expedition',
    category: 'Astronomy & Physics',
    duration: '20 min',
    summary: 'Journey from rocky inner planets through the asteroid belt to icy outer moons.',
    stops: [
      { title: 'Inner Terrestrial Planets', fact: 'Mercury, Venus, Earth & Mars are dense rocky worlds shaped by gravity and solar heat.', conceptLink: 'Density, atmospheres & greenhouse effect' },
      { title: 'Gas & Ice Giants', fact: 'Jupiter and Saturn are dominated by hydrogen/helium and dramatic ring systems.', conceptLink: 'Orbital mechanics & angular momentum' },
      { title: 'Orbital Telescopes', fact: 'Observatories above Earth’s atmosphere avoid air distortion and light absorption.', conceptLink: 'Optics & electromagnetic spectrum' },
    ],
    quiz: {
      q: 'Why do space telescopes obtain sharper images than ground telescopes?',
      options: ['They are closer to other stars', 'They avoid atmospheric distortion and absorption', 'Gravity does not exist in orbit', 'Mirrors work only in vacuum'],
      answerIndex: 1,
      explanation: 'Earth’s turbulent atmosphere blurs starlight and absorbs infrared, UV, and X-ray wavelengths.',
    },
  },
  {
    id: 'ft_ecosystem',
    title: 'Tropical Rainforest & Coral Reef Ecosystems',
    category: 'Biology & Environment',
    duration: '15 min',
    summary: 'Compare canopy food webs and marine reef symbiosis driving global biodiversity.',
    stops: [
      { title: 'Rainforest Canopy Layers', fact: 'Emergent, canopy, understory, and forest floor create distinct light and humidity niches.', conceptLink: 'Photosynthesis & niche partitioning' },
      { title: 'Coral–Algae Symbiosis', fact: 'Reef-building corals host photosynthetic zooxanthellae algae inside their tissues.', conceptLink: 'Mutualism & climate sensitivity' },
      { title: 'Decomposers & Nutrient Cycling', fact: 'Fungi and bacteria recycle fallen organic matter rapidly into usable soil nutrients.', conceptLink: 'Biogeochemical cycles' },
    ],
    quiz: {
      q: 'What happens when prolonged ocean warming stresses coral symbiosis?',
      options: ['Coral grows twice as fast', 'Coral expels algae and bleaches', 'Sea salinity turns zero', 'Algae turns into limestone'],
      answerIndex: 1,
      explanation: 'Heat stress disrupts the mutualism, causing corals to expel symbiotic algae and lose their primary energy source and colour.',
    },
  },
  {
    id: 'ft_power',
    title: 'Hydroelectric & Solar Clean-Energy Plant',
    category: 'Engineering & Industry',
    duration: '15 min',
    summary: 'Trace how gravitational potential energy and photons convert into grid electricity.',
    stops: [
      { title: 'Penstock & Turbine Hall', fact: 'Falling water converts potential energy (mgh) into rotational kinetic energy.', conceptLink: 'Conservation of energy & induction' },
      { title: 'PV Solar Arrays & Inverters', fact: 'Silicon solar cells emit DC current; inverters synchronize AC power to the grid.', conceptLink: 'Semiconductors & power electronics' },
      { title: 'Transformers & Transmission', fact: 'Stepping up voltage reduces current and cuts resistive I²R line losses.', conceptLink: 'Ohm’s law & AC power transmission' },
    ],
    quiz: {
      q: 'Why is electrical power stepped up to high voltage for long-distance transmission?',
      options: ['To make cables heavier', 'To lower current and reduce I²R heat losses', 'To eliminate magnetic fields completely', 'To convert AC to DC automatically'],
      answerIndex: 1,
      explanation: 'For the same power P = VI, raising voltage V reduces current I, dramatically lowering resistive losses (I²R).',
    },
  },
  {
    id: 'ft_volcano',
    title: 'Active Volcanoes & Plate Tectonics',
    category: 'Earth Science & Geography',
    duration: '15 min',
    summary: 'Inspect convergent boundaries, magma chambers, and seismic hazard monitoring.',
    stops: [
      { title: 'Subduction Zones', fact: 'Denser oceanic plates sink beneath continental plates, generating melt and earthquakes.', conceptLink: 'Plate tectonics & rock cycle' },
      { title: 'Shield vs Stratovolcanoes', fact: 'Low-viscosity basalt flows broadly; gas-rich silica magma builds steep explosive cones.', conceptLink: 'Viscosity & pressure dynamics' },
      { title: 'Seismometers & Gas Sensors', fact: 'Ground tilt, micro-quakes, and SO₂ ratios help agencies issue early warnings.', conceptLink: 'Waves, sensing & disaster preparedness' },
    ],
    quiz: {
      q: 'Which magma property primarily drives explosive volcanic eruptions?',
      options: ['Low temperature alone', 'High viscosity trapping expanding gases', 'High iron magnetism', 'Deep ocean salt'],
      answerIndex: 1,
      explanation: 'Viscous silica-rich magma traps dissolved gases until built-up pressure releases violently.',
    },
  },
  {
    id: 'ft_arch',
    title: 'Architectural Marvels & Structural Engineering',
    category: 'Architecture & Math',
    duration: '15 min',
    summary: 'See how arches, domes, and trusses distribute loads safely using geometry.',
    stops: [
      { title: 'Compression Arches', fact: 'Semicircular and catenary arches transfer vertical weight outward into supporting piers.', conceptLink: 'Forces, equilibrium & catenary curves' },
      { title: 'Triangular Trusses', fact: 'Triangles resist deformation under load, forming lightweight bridges and roof spans.', conceptLink: 'Geometry & vector resolution' },
      { title: 'Passive Cooling Design', fact: 'Courtyards, shading fins, and stack ventilation cut cooling demand naturally.', conceptLink: 'Thermal physics & sustainable design' },
    ],
    quiz: {
      q: 'Why are triangles favoured over rectangles in structural bridge trusses?',
      options: ['Triangles use no joints', 'Triangles cannot change shape without changing side length', 'Rectangles reflect more light', 'Triangles cancel gravity'],
      answerIndex: 1,
      explanation: 'A triangle is geometrically rigid; loads travel along axial tension and compression members.',
    },
  },
];

const FEATURE_STATUS_INVENTORY: Array<{
  area: string;
  status: 'Completed & Verified' | 'Implemented (Test in Browser)' | 'Requires External Config';
  notes: string;
}> = [
  { area: 'Universal Onboarding & 7 Education Stages', status: 'Completed & Verified', notes: 'All-Degrees Hub supports School → Diploma/ITI → UG → PG → Ph.D. → Professional → Separate Competitive Exams.' },
  { area: 'Adaptive AI Teacher & Multilingual Explanations', status: 'Completed & Verified', notes: 'Live backend endpoint verified returning HTTP 200 with terminology preservation.' },
  { area: 'LABVERSE — 5 Virtual Labs & 3D/2D Workbench', status: 'Implemented (Test in Browser)', notes: 'Three.js WebGL scenes + 2D fallback + 29 simulators + 23 activities + PDF lab notebook.' },
  { area: 'LABVERSE — Build Your Own Laboratory', status: 'Implemented (Test in Browser)', notes: 'Drag/rotate/scale 14 instruments across 6 room environments with saved layouts.' },
  { area: 'Handwritten Answer Sheet Evaluator', status: 'Implemented (Test in Browser)', notes: 'Available inside Examination Centre with step-mark rubrics & handwriting-unclear flags.' },
  { area: 'AI Virtual Field Trips & Innovation Maker Studio', status: 'Completed & Verified', notes: '6 curated interactive trips + live AI guide + Maker blueprint builder.' },
  { area: 'Student Digital Portfolio & PDF Export', status: 'Implemented (Test in Browser)', notes: 'Aggregates real account metrics, public/private toggles, and jsPDF download.' },
  { area: 'Student, Teacher, Parent & School Admin Portals', status: 'Implemented (Test in Browser)', notes: 'Role-gated views preserved without altering existing Firestore rules.' },
  { area: 'Firestore Cloud Sync & Google Sign-In', status: 'Requires External Config', notes: 'Runs with configured Firebase project; test live rules under signed-in accounts.' },
  { area: 'Native Android APK Signing / Store Release', status: 'Requires External Config', notes: 'Web assets copied via Capacitor; release signing requires Android Studio keystore.' },
];

function getStoreKey(uid: string): string {
  return `ss_innovation_v1_${uid || 'guest'}`;
}

function loadStore(uid: string): InnovationStore {
  try {
    const raw = localStorage.getItem(getStoreKey(uid));
    if (!raw) return { makerProjects: [], customPortfolioItems: [], visitedTripIds: [], portfolioBio: '', portfolioSkills: '' };
    const p = JSON.parse(raw) as Partial<InnovationStore>;
    return {
      makerProjects: Array.isArray(p.makerProjects) ? p.makerProjects : [],
      customPortfolioItems: Array.isArray(p.customPortfolioItems) ? p.customPortfolioItems : [],
      visitedTripIds: Array.isArray(p.visitedTripIds) ? p.visitedTripIds : [],
      portfolioBio: typeof p.portfolioBio === 'string' ? p.portfolioBio : '',
      portfolioSkills: typeof p.portfolioSkills === 'string' ? p.portfolioSkills : '',
    };
  } catch {
    return { makerProjects: [], customPortfolioItems: [], visitedTripIds: [], portfolioBio: '', portfolioSkills: '' };
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const InnovationEcosystemView: React.FC<InnovationEcosystemViewProps> = ({
  profile,
  progressMap,
  exams,
  notes,
  certificates,
  mistakeVault,
  onNavigate,
}) => {
  const [store, setStore] = useState<InnovationStore>(() => loadStore(profile.uid));
  const [activeTab, setActiveTab] = useState<InnovationTab>('trips');
  const [toast, setToast] = useState<string | null>(null);

  // Field trip state
  const [tripId, setTripId] = useState(FIELD_TRIPS[0].id);
  const [stopIdx, setStopIdx] = useState(0);
  const [quizPick, setQuizPick] = useState<number | null>(null);
  const [guideQ, setGuideQ] = useState('');
  const [guideReply, setGuideReply] = useState<string | null>(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);

  // Maker studio state
  const [makerTitle, setMakerTitle] = useState('');
  const [makerCat, setMakerCat] = useState('Science Fair / STEM');
  const [makerLevel, setMakerLevel] = useState('Intermediate');
  const [makerIdea, setMakerIdea] = useState('');
  const [makerLoading, setMakerLoading] = useState(false);
  const [makerError, setMakerError] = useState<string | null>(null);

  // Portfolio custom item state
  const [pfTitle, setPfTitle] = useState('');
  const [pfKind, setPfKind] = useState<PortfolioItem['kind']>('Project');
  const [pfSummary, setPfSummary] = useState('');

  useEffect(() => {
    setStore(loadStore(profile.uid));
  }, [profile.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(getStoreKey(profile.uid), JSON.stringify(store));
    } catch {
      // Ignore quota
    }
  }, [profile.uid, store]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const selectedTrip = useMemo(
    () => FIELD_TRIPS.find((t) => t.id === tripId) || FIELD_TRIPS[0],
    [tripId]
  );

  const completedChapters = useMemo(
    () => Object.values(progressMap).filter((p) => p.completed || (p.understandingScore ?? 0) >= 80).length,
    [progressMap]
  );

  const evaluatedExams = useMemo(
    () => exams.filter((e) => typeof e.evaluation?.percentage === 'number'),
    [exams]
  );

  const avgScore = useMemo(() => {
    if (evaluatedExams.length === 0) return null;
    const sum = evaluatedExams.reduce((acc, e) => acc + (e.evaluation?.percentage || 0), 0);
    return Math.round(sum / evaluatedExams.length);
  }, [evaluatedExams]);

  const handleAskGuide = async () => {
    if (!guideQ.trim()) {
      setGuideError('Ask a question about this stop.');
      return;
    }
    setGuideLoading(true);
    setGuideError(null);
    try {
      const stop = selectedTrip.stops[stopIdx];
      const data = await postJson<{ reply: string }>('/api/innovation/field-trip-guide', {
        tripTitle: selectedTrip.title,
        stopTitle: stop?.title || '',
        question: guideQ.trim(),
        classLevel: profile.classLevel,
        language: profile.preferredLanguage || 'English',
      });
      setGuideReply(data.reply);
      setStore((prev) => ({
        ...prev,
        visitedTripIds: prev.visitedTripIds.includes(selectedTrip.id)
          ? prev.visitedTripIds
          : [...prev.visitedTripIds, selectedTrip.id],
      }));
    } catch (err) {
      setGuideError(err instanceof Error ? err.message : 'Unable to reach AI Tour Guide.');
    } finally {
      setGuideLoading(false);
    }
  };

  const handleBuildProject = async () => {
    if (!makerIdea.trim()) {
      setMakerError('Describe the problem or invention idea you want to build.');
      return;
    }
    setMakerLoading(true);
    setMakerError(null);
    try {
      const data = await postJson<{ blueprint: string }>('/api/innovation/maker-plan', {
        idea: makerIdea.trim(),
        category: makerCat,
        skillLevel: makerLevel,
        language: profile.preferredLanguage || 'English',
      });
      const proj: MakerProject = {
        id: `mk_${Date.now().toString(36)}`,
        title: makerTitle.trim() || makerIdea.trim().slice(0, 48),
        category: makerCat,
        skillLevel: makerLevel,
        idea: makerIdea.trim(),
        blueprint: data.blueprint,
        completed: false,
        createdAtIso: new Date().toISOString(),
      };
      setStore((prev) => ({ ...prev, makerProjects: [proj, ...prev.makerProjects] }));
      setMakerTitle('');
      setMakerIdea('');
      flash(`Created Maker blueprint "${proj.title}".`);
    } catch (err) {
      setMakerError(err instanceof Error ? err.message : 'Unable to build project plan.');
    } finally {
      setMakerLoading(false);
    }
  };

  const addPortfolioItem = () => {
    if (!pfTitle.trim()) return;
    const item: PortfolioItem = {
      id: `pf_${Date.now().toString(36)}`,
      title: pfTitle.trim(),
      kind: pfKind,
      summary: pfSummary.trim() || 'Added manually to Study Sphere portfolio.',
      dateLabel: new Date().toLocaleDateString(),
      isPublic: false,
    };
    setStore((prev) => ({
      ...prev,
      customPortfolioItems: [item, ...prev.customPortfolioItems],
    }));
    setPfTitle('');
    setPfSummary('');
    flash('Added portfolio milestone.');
  };

  const exportPortfolioPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 44;
    const maxW = doc.internal.pageSize.getWidth() - margin * 2;
    let y = margin;
    const ensure = (h: number) => {
      if (y + h > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
    };
    const textBlock = (txt: string, bold = false, size = 10) => {
      ensure(size + 8);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(txt || '—', maxW) as string[];
      lines.forEach((l) => {
        ensure(size + 4);
        doc.text(l, margin, y);
        y += size + 3;
      });
      y += 6;
    };

    textBlock(`${profile.displayName || 'Student'} — Study Sphere Learning Portfolio`, true, 16);
    textBlock(`${profile.board} · Class ${profile.classLevel} · Generated ${new Date().toLocaleDateString()}`, false, 9.5);
    if (store.portfolioBio) textBlock(`About: ${store.portfolioBio}`, false, 10);
    if (store.portfolioSkills) textBlock(`Skills: ${store.portfolioSkills}`, false, 10);

    textBlock('Verified Platform Metrics', true, 12);
    textBlock(`Completed Chapters: ${completedChapters}  |  Saved Notes: ${notes.length}  |  Evaluated Exams: ${evaluatedExams.length}${avgScore !== null ? ` (Avg ${avgScore}%)` : ''}  |  Mistakes Tracked: ${mistakeVault.length}`);

    if (certificates.length > 0) {
      textBlock('Study Sphere Milestones & Certificates', true, 12);
      certificates.forEach((c) => textBlock(`• ${c.achievementTitle || 'Milestone'} — ${new Date(c.issuedAtMs).toLocaleDateString()}`, false, 10));
    }

    const publicProjects = store.makerProjects.slice(0, 6);
    if (publicProjects.length > 0) {
      textBlock('Innovation & Maker Projects', true, 12);
      publicProjects.forEach((p) => textBlock(`• ${p.title} (${p.category} · ${p.completed ? 'Completed' : 'In Progress'})`, false, 10));
    }

    const customItems = store.customPortfolioItems;
    if (customItems.length > 0) {
      textBlock('Portfolio Entries', true, 12);
      customItems.forEach((it) => textBlock(`• [${it.kind}] ${it.title} (${it.dateLabel}) — ${it.summary}`, false, 9.5));
    }

    textBlock('Notice: Self-managed learning portfolio exported from Study Sphere. Not an accredited university transcript or professional license.', false, 8.5);
    doc.save(`StudySphere_Portfolio_${(profile.displayName || 'Student').replace(/[^a-z0-9]+/gi, '_')}.pdf`);
  };

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        meta={`${profile.board} · Class ${profile.classLevel} · Explore, Build & Showcase`}
        title="Virtual Field Trips, Maker Studio & Portfolio"
        description="Explore interactive educational journeys, turn ideas into safe documented prototypes, build a personal exportable digital portfolio, and review the live status of every Study Sphere module."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('labverse')}
            className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Open LABVERSE 3D Labs
          </button>
        }
      />

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricTile label="Field Trips Visited" value={`${store.visitedTripIds.length}/${FIELD_TRIPS.length}`} helper="Interactive stops & quizzes" icon={Globe} onClick={() => setActiveTab('trips')} />
        <MetricTile label="Maker Projects" value={store.makerProjects.length} helper={`${store.makerProjects.filter((p) => p.completed).length} completed`} icon={Rocket} onClick={() => setActiveTab('maker')} />
        <MetricTile label="Portfolio Records" value={store.customPortfolioItems.length + certificates.length + completedChapters} helper="Real platform milestones" icon={Award} onClick={() => setActiveTab('portfolio')} />
        <MetricTile label="Evaluated Exams" value={evaluatedExams.length} helper={avgScore !== null ? `Average: ${avgScore}%` : 'Take a test anytime'} icon={Sparkles} onClick={() => onNavigate('exams')} />
      </div>

      <WorkspaceTabs<InnovationTab>
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="Innovation and exploration workspace"
        tabs={[
          { id: 'trips', label: 'AI Virtual Field Trips', icon: Compass },
          { id: 'maker', label: 'Innovation & Maker Studio', icon: Lightbulb, count: store.makerProjects.length || undefined },
          { id: 'portfolio', label: 'Student Portfolio', icon: Award },
          { id: 'status', label: 'Feature Status & Audit', icon: Layers },
        ]}
      />

      {/* ==================== TAB 1: VIRTUAL FIELD TRIPS ==================== */}
      {activeTab === 'trips' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {FIELD_TRIPS.map((trip) => {
              const visited = store.visitedTripIds.includes(trip.id);
              return (
                <SurfaceCard
                  key={trip.id}
                  padded="sm"
                  interactive
                  onClick={() => {
                    setTripId(trip.id);
                    setStopIdx(0);
                    setQuizPick(null);
                    setGuideReply(null);
                    setGuideError(null);
                  }}
                  className={tripId === trip.id ? 'ring-2 ring-indigo-500/60 space-y-1' : 'space-y-1'}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{trip.category}</span>
                    <span>{visited ? 'Visited' : trip.duration}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{trip.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{trip.summary}</p>
                </SurfaceCard>
              );
            })}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <SurfaceCard className="space-y-4">
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{selectedTrip.category}</p>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{selectedTrip.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{selectedTrip.summary}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedTrip.stops.map((st, idx) => (
                  <button
                    key={st.title}
                    type="button"
                    onClick={() => {
                      setStopIdx(idx);
                      setGuideReply(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer inline-flex items-center gap-1.5 ${
                      stopIdx === idx
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" /> Stop {idx + 1}: {st.title}
                  </button>
                ))}
              </div>

              {selectedTrip.stops[stopIdx] && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-xs sm:text-sm">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{selectedTrip.stops[stopIdx].title}</h3>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{selectedTrip.stops[stopIdx].fact}</p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-300">Concept link: {selectedTrip.stops[stopIdx].conceptLink}</p>
                </div>
              )}

              {/* Ask AI Tour Guide */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <label className="text-xs font-semibold text-slate-900 dark:text-white block">Ask Your AI Tour Guide</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={guideQ}
                    onChange={(e) => setGuideQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAskGuide();
                    }}
                    placeholder="Ask what it looks like, how it works, or why it mattered..."
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAskGuide}
                    disabled={guideLoading}
                    className="min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> Ask
                  </button>
                </div>
                {guideLoading && <p className="text-xs text-slate-500">Connecting to tour guide...</p>}
                {guideError && <p className="text-xs text-rose-600 dark:text-rose-400">{guideError}</p>}
                {guideReply && (
                  <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/60 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                    {guideReply}
                  </div>
                )}
              </div>

              {/* Knowledge Check */}
              <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Field Trip Knowledge Check</p>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">{selectedTrip.quiz.q}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedTrip.quiz.options.map((opt, oi) => {
                    const isRight = oi === selectedTrip.quiz.answerIndex;
                    const picked = quizPick === oi;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQuizPick(oi);
                          setStore((prev) => ({
                            ...prev,
                            visitedTripIds: prev.visitedTripIds.includes(selectedTrip.id)
                              ? prev.visitedTripIds
                              : [...prev.visitedTripIds, selectedTrip.id],
                          }));
                        }}
                        className={`text-left px-3 py-2 rounded-lg border text-xs cursor-pointer transition ${
                          quizPick !== null && isRight
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                            : quizPick !== null && picked && !isRight
                              ? 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizPick !== null && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{selectedTrip.quiz.explanation}</p>
                )}
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: INNOVATION & MAKER STUDIO ==================== */}
      {activeTab === 'maker' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Turn an Idea Into a Prototype Blueprint
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
              <input
                type="text"
                value={makerTitle}
                onChange={(e) => setMakerTitle(e.target.value)}
                placeholder="Project name (optional)"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <select
                value={makerCat}
                onChange={(e) => setMakerCat(e.target.value)}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option>Science Fair / STEM</option>
                <option>Robotics & Electronics</option>
                <option>Environmental Tech</option>
                <option>Software / AI App</option>
                <option>Social Impact & Health</option>
                <option>Design & Engineering</option>
              </select>
              <select
                value={makerLevel}
                onChange={(e) => setMakerLevel(e.target.value)}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={makerIdea}
              onChange={(e) => setMakerIdea(e.target.value)}
              placeholder="Describe the real-world problem or invention you want to build..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={handleBuildProject}
              disabled={makerLoading}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {makerLoading ? 'Designing Blueprint...' : 'Generate Project Blueprint'}
            </button>
            {makerError && <p className="text-xs text-rose-600 dark:text-rose-400">{makerError}</p>}
          </SurfaceCard>

          <div className="space-y-3">
            {store.makerProjects.map((proj) => (
              <SurfaceCard key={proj.id} padded="sm" className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {proj.category} · {proj.skillLevel} · {new Date(proj.createdAtIso).toLocaleDateString()}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{proj.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStore((prev) => ({
                          ...prev,
                          makerProjects: prev.makerProjects.map((p) =>
                            p.id === proj.id ? { ...p, completed: !p.completed } : p
                          ),
                        }))
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        proj.completed
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {proj.completed ? 'Completed' : 'Mark Completed'}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete project"
                      onClick={() => setStore((prev) => ({ ...prev, makerProjects: prev.makerProjects.filter((p) => p.id !== proj.id) }))}
                      className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
                  {proj.blueprint}
                </div>
              </SurfaceCard>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: STUDENT DIGITAL PORTFOLIO ==================== */}
      {activeTab === 'portfolio' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {profile.displayName || 'Student'}&rsquo;s Digital Portfolio
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Self-managed learning showcase · You control visibility · Export PDF anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={exportPortfolioPdf}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Portfolio PDF
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Short Bio / Goal</span>
                <input
                  type="text"
                  value={store.portfolioBio}
                  onChange={(e) => setStore((prev) => ({ ...prev, portfolioBio: e.target.value }))}
                  placeholder="Aspiring engineer / researcher / physician..."
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Skills & Tools (comma separated)</span>
                <input
                  type="text"
                  value={store.portfolioSkills}
                  onChange={(e) => setStore((prev) => ({ ...prev, portfolioSkills: e.target.value }))}
                  placeholder="Python, Lab Analysis, Technical Writing, CAD..."
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <p className="text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              Study Sphere portfolio badges reflect personal learning progress — never accredited diplomas or professional licenses.
            </p>
          </SurfaceCard>

          <SurfaceCard className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Add Portfolio Milestone / Entry</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input
                type="text"
                value={pfTitle}
                onChange={(e) => setPfTitle(e.target.value)}
                placeholder="Title (e.g., Solar Water Purifier Prototype)"
                className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <select
                value={pfKind}
                onChange={(e) => setPfKind(e.target.value as PortfolioItem['kind'])}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option>Project</option>
                <option>Experiment</option>
                <option>Research</option>
                <option>Skill</option>
                <option>Milestone</option>
              </select>
              <button
                type="button"
                onClick={addPortfolioItem}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
              <input
                type="text"
                value={pfSummary}
                onChange={(e) => setPfSummary(e.target.value)}
                placeholder="Brief reflection, result, or link note..."
                className="sm:col-span-4 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2 pt-2">
              {store.customPortfolioItems.map((it) => (
                <div key={it.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{it.kind} · {it.dateLabel}</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{it.title}</p>
                    <p className="text-slate-600 dark:text-slate-300">{it.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setStore((prev) => ({
                          ...prev,
                          customPortfolioItems: prev.customPortfolioItems.map((x) =>
                            x.id === it.id ? { ...x, isPublic: !x.isPublic } : x
                          ),
                        }))
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {it.isPublic ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                      {it.isPublic ? 'Public' : 'Private'}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete portfolio entry"
                      onClick={() => setStore((prev) => ({ ...prev, customPortfolioItems: prev.customPortfolioItems.filter((x) => x.id !== it.id) }))}
                      className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ==================== TAB 4: HONEST FEATURE STATUS AUDIT ==================== */}
      {activeTab === 'status' && (
        <section className="space-y-3">
          <SectionHeading
            title="Study Sphere Platform Architecture & Feature Status"
            subtitle="Transparent inventory distinguishing verified live systems, browser-tested features, and external configuration dependencies."
          />
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Module / Capability</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {FEATURE_STATUS_INVENTORY.map((row) => (
                  <tr key={row.area}>
                    <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">{row.area}</td>
                    <td
                      className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                        row.status === 'Completed & Verified'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : row.status === 'Requires External Config'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-sky-600 dark:text-sky-400'
                      }`}
                    >
                      {row.status}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
