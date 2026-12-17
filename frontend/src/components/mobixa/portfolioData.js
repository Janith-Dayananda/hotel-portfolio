/** Hotel PMS marketing defaults. Product name and commercial details remain editable in the CMS. */
export const BRAND = {
  name: 'Hotel PMS', tagline: 'One connected view of the guest journey.', company: '',
  logo: '', icon: '', whatsapp: '', email: '', phone: '', address: '',
  footerName: 'Serendib Sanctuary',
  footerDescription: 'Intelligent Hotel Management. Exceptional Guest Experiences.',
  footerCompanyLogo: '', showFooterCompanyLogo: true,
  seoTitle: 'Hotel PMS | Connected Hotel Operations',
  seoDescription: 'Explore a role-aware hotel management platform for rooms, reservations, guests, dining, events, housekeeping, maintenance, and financial operations.',
};

export const HERO = {
  headline: 'Exceptional hospitality. Effortless operations.',
  sub: 'Connect every guest journey, every department, and every important hotel operation through one management platform.',
  rotating: ['Guest journeys and hotel teams', 'Rooms and reservations', 'Dining, events, and service', 'Clear operational workspaces'],
  primaryCta: 'Request a Product Demo', secondaryCta: 'Explore the Platform',
  salesCard: { enabled: true, title: "Today's Sales", currency: 'LKR', amount: 192500 },
};

export const NAV = [
  ['overview', 'Overview'], ['features', 'Features'], ['customers', 'Customers'], ['videos', 'Videos'],
  ['pricing', 'Price'], ['feedback', 'Feedback'], ['gallery', 'Gallery'], ['stack', 'Stack'],
  ['about', 'About'], ['contact', 'Contact'],
];

export const STATS = [
  ['🧩', '18', 'Logical business modules'], ['👤', '8', 'Product user role values'],
  ['🏢', '4', 'Department grant areas'], ['📊', '2', 'Financial chart types'],
];
export const CLIENTS = [];

const mod = (emoji, title, shot, desc, subtopics = [], steps = []) => ({ emoji, title, shot, desc, subtopics, steps });
export const ROLES = [
  { id: 'customer', emoji: '🧳', name: 'Hotel Guest', intro: 'Guest facing tools for discovering stays and managing a visit.', modules: [
    mod('🔎', 'Hotel Discovery', 'customer-home', 'Browse hotel information, rooms, offers, and available stays.', ['Property discovery', 'Room details', 'Offers'], ['Explore a property', 'Choose dates and room preferences', 'Continue to the booking journey']),
    mod('🛎️', 'My Bookings', 'customer-bookings', 'Review reservation information and stay details.', ['My bookings', 'Reservation details', 'Stay history']),
    mod('🍽️', 'Dining Reservations', 'customer-dining', 'Explore restaurants and submit dining reservation requests.', ['Restaurant discovery', 'Menus', 'Table requests']),
    mod('🎉', 'Event Enquiries', 'customer-events', 'Explore event venues and submit an event booking request for staff review.', ['Venue details', 'Food packages', 'Request status']),
    mod('👤', 'Profile and Notifications', 'customer-profile', 'Manage customer profile details and view in app notifications.', ['Profile', 'Booking information', 'In app notifications']),
    mod('🤖', 'AI Concierge', 'customer-concierge', 'Optional conversational assistance; availability depends on service configuration.', ['Guest questions', 'Hotel information'], ['Open the concierge', 'Ask a question', 'Review the configured response']),
  ]},
  { id: 'admin', emoji: '🧭', name: 'Hotel Administrator', intro: 'Administrative workspaces for hotel operations and property teams.', modules: [
    mod('📊', 'Operations Dashboard', 'staff-dashboard', 'Review operational information available to the administrator.', ['Staff workspace', 'Operational overview']),
    mod('🛏️', 'Rooms and Reservations', 'admin-rooms', 'Maintain room records, room status, reservations, and guest records.', ['Room records', 'Reservation records', 'Guest records']),
    mod('💳', 'Finance and Payments', 'finance-dashboard', 'Review payment and finance views. Provider configuration and payment states require environment verification.', ['Transactions', 'Financial charts', 'Exports']),
    mod('🍽️', 'Restaurant Operations', 'restaurant-operations', 'Support arrival, seating, orders, billing, settlement, and sales workflows.', ['Restaurant operations', 'Orders', 'Settlement']),
    mod('📋', 'Menus and Offers', 'menu-management', 'Manage restaurant menus, buffets, and dining offers.', ['Menus', 'Buffets', 'Dining offers']),
    mod('🎪', 'Event Management', 'admin-events', 'Review event requests and manage event operations.', ['Event requests', 'Venues', 'Event dashboard']),
    mod('🧹', 'Housekeeping and Maintenance', 'housekeeping-board', 'Oversee housekeeping work and maintenance tickets.', ['Task oversight', 'Room status', 'Maintenance']),
    mod('🕒', 'Attendance and Records', 'admin-attendance', 'Review staff attendance, lost and found, and travel agent records.', ['Attendance', 'Lost and found', 'Travel agents']),
  ]},
  { id: 'staff', emoji: '🧑‍💼', name: 'Hotel Operations Staff', intro: 'Role and department aware tools for front desk and service work.', modules: [
    mod('🛎️', 'Front Desk', 'admin-reservations', 'Work with reservations, guest information, and authorized check in or check out actions.', ['Reservations', 'Guest lookup', 'Stay actions']),
    mod('🧹', 'Service Operations', 'housekeeping-board', 'View and update operational service work available to your department.', ['Housekeeping tasks', 'Service status']),
    mod('🕘', 'Attendance', 'staff-attendance', 'Use the staff attendance workspace.', ['Attendance records']),
    mod('👥', 'Guest and Room Records', 'admin-guests', 'Access guest and room context permitted for your work.', ['Guest records', 'Room context']),
    mod('🍽️', 'Department Operations', 'restaurant-operations', 'Restaurant operations are available to staff with the required department access.', ['Arrival', 'Orders', 'Billing']),
  ]},
  { id: 'manager', emoji: '🧑‍💼', name: 'Hotel Manager', intro: 'Supervisory views across rooms, departments, service, and finance.', modules: [
    mod('🛏️', 'Room Oversight', 'room-dashboard', 'Review room status and room operations.', ['Room dashboard', 'Room status']),
    mod('📊', 'Department Dashboards', 'event-dashboard', 'Review supported event and department dashboard views.', ['Events', 'Department overview']),
    mod('🔧', 'Service Supervision', 'maintenance-board', 'Review maintenance tickets and service workflows.', ['Maintenance tickets', 'Service status']),
    mod('💹', 'Financial Oversight', 'finance-dashboard', 'Review financial reporting views available to the manager role.', ['Finance overview', 'Reports']),
  ]},
  { id: 'finance', emoji: '💹', name: 'Finance Team', intro: 'Financial records, expenses, invoices, and export workspaces.', modules: [
    mod('📊', 'Financial Overview', 'finance-dashboard', 'Explore line and doughnut chart views with period filters.', ['Line chart', 'Doughnut chart', 'Period filters']),
    mod('📤', 'Transactions and Exports', 'finance-dashboard', 'Review transaction records and export supported data.', ['Transactions', 'CSV export', 'XLSX export']),
    mod('🧾', 'Invoices and Payments', 'finance-dashboard', 'Review invoice and payment records across supported workflows.', ['Invoices', 'Payment records']),
    mod('🧮', 'Expense Management', 'finance-dashboard', 'Review expenses and associated finance records.', ['Expenses', 'Finance records']),
  ]},
  { id: 'housekeeping', emoji: '🧹', name: 'Housekeeping Team', intro: 'Housekeeping tasks and authorized room status tools.', modules: [
    mod('🧽', 'Housekeeping Tasks', 'housekeeping-board', 'Work through assigned tasks and supported task states.', ['Assigned tasks', 'Start and complete', 'Inspection']),
    mod('🛏️', 'Room Status', 'admin-rooms', 'Review room details and permitted housekeeping room controls.', ['Room status', 'Room records']),
  ]},
  { id: 'maintenance', emoji: '🧰', name: 'Maintenance Team', intro: 'Maintenance tickets and room controls for authorized users.', modules: [
    mod('🔧', 'Maintenance Tickets', 'maintenance-board', 'Review and update maintenance ticket workflows.', ['Tickets', 'Work status']),
    mod('🚪', 'Room Availability', 'admin-rooms', 'View room context and availability controls permitted to maintenance.', ['Room details', 'Availability context']),
  ]},
  { id: 'super_admin', emoji: '🏨', name: 'Super Administrator', intro: 'Property, access, and audit workspaces across the system.', modules: [
    mod('🏨', 'Properties and Hotel Chains', 'superadmin-properties', 'Manage property and chain records. This does not imply verified chain wide real time operations.', ['Properties', 'Hotel chains']),
    mod('🔐', 'Users and Roles', 'superadmin-access', 'Manage users, role values, and property assignments.', ['User management', 'Role assignments', 'Property access']),
    mod('🧾', 'Reports and Audit', 'superadmin-audit', 'Review reports and audit views.', ['Reports', 'Audit records']),
  ]},
];

export const VIDEOS = [];
export const DEMO_PLANS = [
  { id: 'essential', emoji: '', name: 'Essential', lkr: 14900, usd: null, annualLkr: 143040, annualUsd: null, for: 'Boutique hotels and small hospitality properties', description: 'The essential tools to organize daily hotel operations and manage the guest journey.', features: ['Room inventory management', 'Reservation management', 'Guest profiles', 'Check-in and check-out tools', 'Housekeeping workspace', 'Basic financial overview', 'Role-based access', 'Customer booking portal'], popular: false },
  { id: 'professional', emoji: '', name: 'Professional', lkr: 29900, usd: null, annualLkr: 287040, annualUsd: null, for: 'Growing hotels, resorts, and full-service hospitality businesses', description: 'A more comprehensive operational platform for hotels managing multiple departments and guest services.', features: ['Everything in Essential', 'Restaurant and dining operations', 'Menu and buffet management', 'Event and banquet management', 'Food package management', 'Advanced financial dashboard', 'Invoice and payment management', 'Maintenance management', 'Staff attendance', 'CSV and XLSX financial exports', 'Supported payment gateway integration'], popular: true },
  { id: 'enterprise', emoji: '', name: 'Enterprise', lkr: null, usd: null, annualLkr: null, annualUsd: null, for: 'Larger hotels, hospitality groups, and multi-property businesses', description: 'A configurable solution for more complex property operations and management requirements.', features: ['Everything in Professional', 'Property administration', 'Hotel chain administration', 'Department-level access controls', 'Super administrator workspace', 'Advanced operational workspaces', 'Discuss property requirements with the product team'], popular: false },
];

export const DEMO_COMPARE = [
  ['Room management', true, true, true], ['Reservations', true, true, true], ['Guest management', true, true, true],
  ['Housekeeping', true, true, true], ['Financial reporting', true, true, true], ['Restaurant operations', false, true, true],
  ['Event management', false, true, true], ['Maintenance', false, true, true], ['Staff attendance', false, true, true],
  ['Property administration', false, false, true], ['Department permissions', true, true, true], ['Hotel chain administration', false, false, true],
];

// Development-only design preview. This content is never used as the CMS fallback or in production builds.
export const canUseDemoPricing = (environment) => environment?.DEV === true && environment?.VITE_DEMO_PRICING === 'true';
export const DEMO_PRICING_ENABLED = canUseDemoPricing(import.meta.env);
export const CMS_PLANS = [];
export const PLANS = DEMO_PRICING_ENABLED ? DEMO_PLANS : CMS_PLANS;
export const COMPARE = DEMO_PRICING_ENABLED ? DEMO_COMPARE : [];
export const FAQ = [
  { question: 'What types of hospitality businesses can explore Hotel PMS?', answer: 'Boutique hotels, resorts, and other hospitality businesses can explore the guest and staff workspaces in a product demonstration.' },
  { question: 'Can I request a demonstration before choosing a solution?', answer: 'Yes. Use the configured contact options on this page to request a product demonstration and discuss your requirements.' },
  { question: 'Does the platform include restaurant and event management?', answer: 'The product includes restaurant operations, dining workflows, event venues, enquiries, and event administration workspaces.' },
  { question: 'Does Hotel PMS support role-based access?', answer: 'The product includes eight role values and role, department, and property authorization in its application design.' },
  { question: 'Can it manage multiple property records?', answer: 'Property and hotel-chain administration records are represented in the product. Specific operating requirements should be reviewed with the product team.' },
  { question: 'Are payment gateway integrations available?', answer: 'Payment gateway integration code is present. Availability depends on provider and environment configuration.' },
  { question: 'Is software pricing configurable?', answer: 'Pricing details can be managed through the website CMS. Any packages shown here require commercial approval and do not describe enforced software entitlements.' },
  { question: 'How can I contact the product team?', answer: 'Use the approved email or WhatsApp options displayed in the contact section when they are configured.' },
];
export const TESTIMONIALS = [];
export const VOICE_VIDEOS = [];

export const WHY_US = [
  ['🧳', 'Connected Experiences', 'Bring guest discovery, booking journeys, and staff operations together in one connected product experience.'],
  ['🛏️', 'Seamless Reservations', 'Manage reservations, guest records, room availability, and supported stay lifecycle operations.'],
  ['🍽️', 'Elevated Dining', 'Connect restaurant discovery, dining reservations, and staff-side service operations.'],
  ['🎪', 'Exceptional Events', 'Coordinate event venues, booking enquiries, food packages, and event administration.'],
  ['💹', 'Financial visibility', 'Review finance charts, transactions, invoices, expenses, and exports.'],
  ['🔐', 'Role aware workspaces', 'Present tools according to role, property, department, and endpoint permissions.'],
  ['🧹', 'Service and maintenance', 'Coordinate housekeeping tasks and maintenance ticket workflows.'],
  ['🏨', 'Property scoped administration', 'Manage property and access records within the supported system design.'],
];

export const GALLERY = [];
export const STACK = [
  { group: 'Frontend Development', items: [['React', 'React.js'], ['JS', 'JavaScript'], ['RR', 'React Router'], ['AX', 'Axios'], ['CSS', 'CSS3']] },
  { group: 'Backend & Database', items: [['Node', 'Node.js'], ['Express', 'Express.js'], ['MongoDB', 'MongoDB'], ['Mongoose', 'Mongoose'], ['API', 'REST API']] },
  { group: 'Security, Analytics & Integrations', items: [['JWT', 'JWT Authentication'], ['bcrypt', 'bcrypt.js'], ['Chart', 'Chart.js'], ['XLSX', 'XLSX / Excel Reporting'], ['PayHere', 'PayHere Payment Integration*'], ['AI', 'OpenAI SDK*']] },
];
export const ABOUT = {
  about: 'Connecting people, technology, and essential hotel operations through one modern hospitality management platform.',
  values: [
    ['📖', 'Redefining the way hotels operate.', 'Hotel PMS brings guest-facing journeys and day-to-day hotel operations together, supporting reservations, rooms, dining, events, finance, and service teams.'],
    ['🎯', 'Empowering every hospitality experience.', 'Connect guest-facing services with authorized staff workspaces so teams can coordinate essential operations around each stay.'],
    ['🔭', 'Shaping the future of intelligent hospitality.', 'Support better-connected guest and team experiences through practical technology designed for modern hotel operations.'],
  ], websites: [],
};
// Preview-only copy. It describes the product concept and makes no claims about a real company.
export const DEMO_ABOUT = {
  about: 'Connecting people, technology, and essential hotel operations through one modern hospitality management platform.',
  values: [
    ['📖', 'Redefining the way hotels operate.', 'Hotel PMS brings guest-facing journeys and day-to-day hotel operations together, supporting reservations, rooms, dining, events, finance, and service teams.'],
    ['🎯', 'Empowering every hospitality experience.', 'Connect guest-facing services with authorized staff workspaces so teams can coordinate essential operations around each stay.'],
    ['🔭', 'Shaping the future of intelligent hospitality.', 'Support better-connected guest and team experiences through practical technology designed for modern hotel operations.'],
  ],
  websites: [],
};
