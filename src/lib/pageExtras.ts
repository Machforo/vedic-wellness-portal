export type PageExtra = {
  endpoint: string;
  /** Part of the saved data to read, e.g. "aboutus" → "chairmanMessage". */
  section?: string;
  /** For lists saved per page: use the entry whose slug is this page's address. */
  bySlug?: boolean;
  images?: string[];
  texts?: { field: string; heading?: string; link?: string }[];
  cards?: { field?: string; heading?: string; title: string; image?: string; lines: string[] };
};

/** Page address → admin fields to show at the end of that page. */
export const PAGE_EXTRAS: Record<string, PageExtra[]> = {
  "/": [
    { endpoint: "homepage", cards: { field: "accreditations", heading: "Approved By & Partnered With", title: "name", image: "image", lines: [] } },
  ],
  "/hostel": [
    { endpoint: "facilities", images: ["hostel.securityCctvImages"] },
  ],
  "/about": [
    { endpoint: "aboutus", texts: [{ field: "groupHistory.content", heading: "Our Group" }], cards: { field: "chairmanMessage", heading: "Chairman's Message", title: "name", image: "image", lines: ["message"] } },
    { endpoint: "aboutus", images: ["chairmanMessage.candidImage"] },
  ],
  "/principal-message": [
    { endpoint: "aboutus", images: ["principalMessage.candidImage"] },
  ],
  "/mission-vision": [
    { endpoint: "aboutus", images: ["missionVision.bannerImage", "missionVision.editorialPhotos"] },
  ],
  "/approvals": [
    { endpoint: "aboutus", images: ["approvalsSection.campusCredibilityPhoto"] },
  ],
  "/mandatory-disclosure": [
    { endpoint: "mandatorydisclosure", images: ["image"] },
  ],
  "/code-of-conduct": [
    { endpoint: "codeofconduct", texts: [{ field: "intro" }, { field: "content" }] },
  ],
  "/courses/bams": [
    { endpoint: "academics", texts: [{ field: "bamsProgram.intake", heading: "Annual Intake" }] },
  ],
  "/scope-of-bams": [
    { endpoint: "academics", images: ["scopeOfBams.bannerImage"] },
  ],
  "/scholarships": [
    { endpoint: "admissions", images: ["scholarships.bannerImage"] },
  ],
  "/fee-payment": [
    { endpoint: "admissions", texts: [{ field: "feeStructure.instructions", heading: "Fee Instructions" }, { field: "feeStructure.link", link: "View the fee structure" }] },
    { endpoint: "digital", texts: [{ field: "feePayment.instructions" }] },
  ],
  "/auditorium-sports": [
    { endpoint: "facilities", images: ["auditorium.heroWideAngle", "auditorium.entranceImage", "sports.heroWideAngle", "sports.eventPhoto", "sports.entranceImage"] },
  ],
  "/research-projects": [
    { endpoint: "research", texts: [{ field: "researchProjects.description" }] },
  ],
  "/contact": [
    { endpoint: "contact", cards: { field: "collegeContacts", heading: "College Contacts", title: "collegeName", lines: ["phone", "email", "address"] } },
  ],
  "/hospital": [
    { endpoint: "hospital", section: "overview", images: ["image"], texts: [{ field: "description" }] },
    { endpoint: "hospital", cards: { field: "opdDepartments", heading: "OPD Departments", title: "name", lines: ["description"] } },
    { endpoint: "hospital", section: "panchkarma", images: ["image"], texts: [{ field: "description", heading: "Panchkarma" }], cards: { field: "therapies", title: "name", lines: ["description"] } },
  ],
};
