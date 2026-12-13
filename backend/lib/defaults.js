/** Source-verified Hotel PMS case-study defaults. Commercial identity and outcome claims are omitted unless approved. */
export const DEFAULT_PROJECT = {
  title: "Connecting Hotel Guest Journeys with Daily Operations",
  subtitle: "A role-aware hotel platform spanning stays, service, dining, and events.",
  eyebrow: "Hotel operations platform · Product case study",
  summary: "Hotel PMS is a full-stack web application providing customer-facing hotel discovery and booking journeys alongside staff and administrative tools across room operations, reservations, dining, events, finance, and property services.",
  overviewHeading: "Business problem",
  overview: "Hotel service work spans guest interactions and multiple departments. The system is designed to centralize common operational workflows and provide role-aware access to relevant workspaces. This product context is not a claim about a verified commercial customer study.",
  liveUrl: "",
  facts: [
    { label: "Modules", value: "18 logical business modules" },
    { label: "Roles", value: "8 product user role values" },
    { label: "Platform", value: "Property and hotel chain data models" },
    { label: "Reporting", value: "Line and doughnut charts; CSV and XLSX exports" },
  ],
  features: [
    { title: "Solution", description: "A React web application with an Express API and MongoDB persistence, incorporating customer and staff route sets, role and department authorization, property context, operational workflows, payment integration code, and reporting views." },
    { title: "Engineering considerations", description: "Source analysis identifies reservation and booking consolidation, property isolation, and cross module payment states as engineering concerns. This does not describe a development timeline or production result." },
    { title: "Guest journeys", description: "Hotel discovery, booking journeys, dining requests, event enquiries, and customer profile workspaces." },
    { title: "Rooms and reservations", description: "Room records, reservation workflows, guest records, and authorized stay actions." },
    { title: "Dining operations", description: "Restaurant discovery, menus, dining requests, arrival, seating, orders, billing, and settlement." },
    { title: "Events", description: "Venue discovery, event requests, administrative review, and supported invoice and payment states." },
    { title: "Property services", description: "Housekeeping tasks, room status views, and maintenance ticket workflows." },
    { title: "Finance", description: "Financial charts, transaction records, invoices, expenses, and CSV/XLSX exports." },
  ],
  technologies: [
    { name: "React.js", category: "Frontend Development" },
    { name: "JavaScript", category: "Frontend Development" },
    { name: "React Router", category: "Frontend Development" },
    { name: "Axios", category: "Frontend Development" },
    { name: "CSS3", category: "Frontend Development" },
    { name: "Node.js", category: "Backend & Database" },
    { name: "Express.js", category: "Backend & Database" },
    { name: "MongoDB", category: "Backend & Database" },
    { name: "Mongoose", category: "Backend & Database" },
    { name: "REST API", category: "Backend & Database" },
    { name: "JWT Authentication", category: "Security, Analytics & Integrations" },
    { name: "bcrypt.js", category: "Security, Analytics & Integrations" },
    { name: "Chart.js", category: "Security, Analytics & Integrations" },
    { name: "XLSX / Excel Reporting", category: "Security, Analytics & Integrations" },
    { name: "PayHere Payment Integration*", category: "Security, Analytics & Integrations" },
    { name: "OpenAI SDK*", category: "Security, Analytics & Integrations" },
  ],
  responsibilities: [
    "Role-aware frontend routing and backend authorization",
    "Property scoped and department-aware operational workflows",
    "Room, reservation, guest, dining, and event workflows",
    "Payment and invoice records with integration code",
    "Housekeeping, maintenance, and attendance workspaces",
    "Financial reporting and supported data exports",
  ],
  outcomes: [],
};
export const DEFAULT_SETTINGS = {
  ownerName: "",
  contactEmail: "",
  socialLinks: [],
  seoTitle: "Hotel PMS | Connected Hotel Operations",
  seoDescription: "Explore a role-aware hotel management platform for rooms, reservations, guests, dining, events, housekeeping, maintenance, and financial operations.",
};
export const DEFAULT_CATEGORY_NAMES = ["Hotel interface", "Operations", "Guest journeys"];
export const DEFAULT_CATEGORIES = DEFAULT_CATEGORY_NAMES.map((name, i) => ({
  id: `default-${i}`, name, slug: name.toLowerCase().replaceAll(" ", "-"), displayOrder: i, isVisible: true,
}));
