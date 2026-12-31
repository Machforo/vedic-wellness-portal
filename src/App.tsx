import { PageGuard } from "@/components/SafeSection";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";


import Index from "./pages/Index";
import DynamicPageRenderer from "./components/DynamicPageRenderer";
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/ScrollToTop";

// About
const About = lazy(() => import("./pages/About"));
const PrincipalMessage = lazy(() => import("./pages/PrincipalMessage"));
const MissionVision = lazy(() => import("./pages/MissionVision"));
const Approvals = lazy(() => import("./pages/Approvals"));
const MandatoryDisclosure = lazy(() => import("./pages/MandatoryDisclosure"));
const WhyChooseUs = lazy(() => import("./pages/WhyChooseUs"));
const CodeOfConduct = lazy(() => import("./pages/CodeOfConduct"));
const FAQs = lazy(() => import("./pages/FAQs"));

// BAMS Programme
const DynamicCourse = lazy(() => import("./pages/DynamicCourse"));
const ScopeOfBAMS = lazy(() => import("./pages/ScopeOfBAMS"));
const Syllabus = lazy(() => import("./pages/Syllabus"));
const Admissions = lazy(() => import("./pages/Admissions"));
const Scholarships = lazy(() => import("./pages/Scholarships"));
const CertificatePrograms = lazy(() => import("./pages/CertificatePrograms"));

// Faculty
const Faculty = lazy(() => import("./pages/Faculty"));
const VisitingFaculty = lazy(() => import("./pages/VisitingFaculty"));

// 14 Departments
const DynamicDepartment = lazy(() => import("./pages/DynamicDepartment"));
const DepartmentsIndex = lazy(() => import("./pages/Departments"));

// Campus Facilities
const Infrastructure = lazy(() => import("./pages/Infrastructure"));
const HerbalGarden = lazy(() => import("./pages/HerbalGarden"));
const Hostel = lazy(() => import("./pages/Hostel"));
const Auditorium = lazy(() => import("./pages/Auditorium"));
const Sports = lazy(() => import("./pages/Sports"));
const Library = lazy(() => import("./pages/Library"));
const ITLab = lazy(() => import("./pages/ITLab"));
const CulturalActivities = lazy(() => import("./pages/CulturalActivities"));
const Hospital = lazy(() => import("./pages/Hospital"));
const AntiRagging = lazy(() => import("./pages/AntiRagging"));
const GrievanceRedressal = lazy(() => import("./pages/GrievanceRedressal"));
const AuditoriumSports = lazy(() => import("./pages/AuditoriumSports"));

// Events & Gallery
const NewsEvents = lazy(() => import("./pages/NewsEvents"));
const EventsCalendar = lazy(() => import("./pages/EventsCalendar"));
const PhotoGallery = lazy(() => import("./pages/PhotoGallery"));
const VideoGallery = lazy(() => import("./pages/VideoGallery"));
const PressCoverage = lazy(() => import("./pages/PressCoverage"));

// Student Zone
const Downloads = lazy(() => import("./pages/Downloads"));
const PastPapers = lazy(() => import("./pages/PastPapers"));
const FeePayment = lazy(() => import("./pages/FeePayment"));
const StudentPortal = lazy(() => import("./pages/StudentPortal"));

// Research & Placements
const ResearchJournal = lazy(() => import("./pages/ResearchJournal"));
const Publications = lazy(() => import("./pages/Publications"));
const ResearchProjects = lazy(() => import("./pages/ResearchProjects"));
const AlumniNetwork = lazy(() => import("./pages/AlumniNetwork"));
const Placements = lazy(() => import("./pages/Placements"));

// Contact
const Contact = lazy(() => import("./pages/Contact"));
const Feedback = lazy(() => import("./pages/Feedback"));
const Careers = lazy(() => import("./pages/Careers"));
const ThankYou = lazy(() => import("./pages/ThankYou"));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-[hsl(var(--gold))] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <PageGuard>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* ── 301 Redirects ── */}
              <Route path="/join-us" element={<Navigate to="/careers" replace />} />
              <Route path="/academics" element={<Navigate to="/departments" replace />} />
              <Route path="/campus" element={<Navigate to="/infrastructure" replace />} />
              {/* Hospital redirects — external, handled by vercel.json */}

              {/* ── Homepage ── */}
              <Route path="/" element={<Index />} />

              {/* ── About ── */}
              <Route path="/about" element={<About />} />
              <Route path="/principal-message" element={<PrincipalMessage />} />
              <Route path="/mission-vision" element={<MissionVision />} />
              <Route path="/approvals" element={<Approvals />} />
              <Route path="/mandatory-disclosure" element={<MandatoryDisclosure />} />
              <Route path="/why-choose-us" element={<WhyChooseUs />} />
              <Route path="/code-of-conduct" element={<CodeOfConduct />} />
              <Route path="/faqs" element={<FAQs />} />

              {/* ── BAMS Programme ── */}
              <Route path="/courses/:courseId" element={<DynamicCourse />} />
              <Route path="/scope-of-bams" element={<ScopeOfBAMS />} />
              <Route path="/syllabus" element={<Syllabus />} />
              <Route path="/admissions" element={<Admissions />} />
              <Route path="/scholarships" element={<Scholarships />} />
              <Route path="/certificate-programs" element={<CertificatePrograms />} />

              {/* ── Faculty ── */}
              <Route path="/faculty" element={<Faculty />} />
              <Route path="/visiting-faculty" element={<VisitingFaculty />} />

              {/* ── 14 Departments ── */}
              <Route path="/departments" element={<DepartmentsIndex />} />
              <Route path="/ayurvedic-siddhanta" element={<DynamicDepartment slug="ayurvedic-siddhanta" />} />
              <Route path="/rachana-sharir" element={<DynamicDepartment slug="rachana-sharir" />} />
              <Route path="/kriya-sharir" element={<DynamicDepartment slug="kriya-sharir" />} />
              <Route path="/dravyaguna-vigyana" element={<DynamicDepartment slug="dravyaguna-vigyana" />} />
              <Route path="/rasa-shastra" element={<DynamicDepartment slug="rasa-shastra" />} />
              <Route path="/kaumarabhritya" element={<DynamicDepartment slug="kaumarabhritya" />} />
              <Route path="/prasuti-stri-roga" element={<DynamicDepartment slug="prasuti-stri-roga" />} />
              <Route path="/kayachikitsa" element={<DynamicDepartment slug="kayachikitsa" />} />
              <Route path="/panchkarma" element={<DynamicDepartment slug="panchkarma" />} />
              <Route path="/shalya-tantra" element={<DynamicDepartment slug="shalya-tantra" />} />
              <Route path="/shalakya-tantra" element={<DynamicDepartment slug="shalakya-tantra" />} />
              <Route path="/swasthavritta-yoga" element={<DynamicDepartment slug="swasthavritta-yoga" />} />
              <Route path="/agada-tantra" element={<DynamicDepartment slug="agada-tantra" />} />
              <Route path="/samhita-sanskrit" element={<DynamicDepartment slug="samhita-sanskrit" />} />

              {/* ── Campus Facilities ── */}
              <Route path="/infrastructure" element={<Infrastructure />} />
              <Route path="/anti-ragging" element={<AntiRagging />} />
              <Route path="/grievance-redressal" element={<GrievanceRedressal />} />
              <Route path="/hospital" element={<Hospital />} />
              <Route path="/herbal-garden" element={<HerbalGarden />} />
              <Route path="/hostel" element={<Hostel />} />
              <Route path="/auditorium" element={<Auditorium />} />
              <Route path="/sports" element={<Sports />} />
              <Route path="/library" element={<Library />} />
              <Route path="/it-lab" element={<ITLab />} />
              <Route path="/cultural-activities" element={<CulturalActivities />} />
              <Route path="/auditorium-sports" element={<AuditoriumSports />} />

              {/* ── Events & Gallery ── */}
              <Route path="/news-events" element={<NewsEvents />} />
              <Route path="/events-calendar" element={<EventsCalendar />} />
              <Route path="/photo-gallery" element={<PhotoGallery />} />
              <Route path="/video-gallery" element={<VideoGallery />} />
              <Route path="/press-coverage" element={<PressCoverage />} />

              {/* ── Student Zone ── */}
              <Route path="/downloads" element={<Downloads />} />
              <Route path="/past-papers" element={<PastPapers />} />
              <Route path="/fee-payment" element={<FeePayment />} />
              <Route path="/student-portal" element={<StudentPortal />} />

              {/* ── Research & Placements ── */}
              <Route path="/research-journal" element={<ResearchJournal />} />
              <Route path="/publications" element={<Publications />} />
              <Route path="/research-projects" element={<ResearchProjects />} />
              <Route path="/alumni-network" element={<AlumniNetwork />} />
              <Route path="/placements" element={<Placements />} />

              {/* ── Contact ── */}
              <Route path="/contact" element={<Contact />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/thank-you" element={<ThankYou />} />

              <Route path="/p/:slug" element={<DynamicPageRenderer portal="ayurveda" />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </PageGuard>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
