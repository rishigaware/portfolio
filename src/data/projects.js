// Authentic portfolio data for Rushikesh (Rishi) Gaware
export const site = {
  name: "Rushikesh Gaware",
  shortName: "Rishi Gaware",
  role: "Full Stack Developer",
  photo: "/profile.png",
  email: "gawarerishi@gmail.com",
  phone: "+91 9662631201",
  location: "Ahmedabad, India",
  github: "https://github.com/RishiGaware",
  linkedin: "https://github.com/RishiGaware",
  resume: "/Rushikesh_Gaware_Resume.pdf",
  // Google Apps Script web app URL (ends in /exec). See google-apps-script/contact-form.gs.
  // While empty, the contact form validates but tells visitors nothing was sent.
  contactEndpoint:
    "https://script.google.com/macros/s/AKfycbwsK0FUJARoppANi-RJ7xJWGEhFgIqv1cvVS6wRa8ZVoAGNnzf6IJxs7_XEBp_L8oP-/exec",
};

export const projects = [
  {
    id: 1,
    title: "GxP Semantic Search & AI Refinement Platform",
    description:
      "AI platform using semantic search and vector embeddings to surface similar past pharma deviation records, recommend root causes and CAPA actions, and transform draft notes into audit-ready text via LLM guardrails.",
    stack: ["React", "Python", "FastAPI", "Qdrant", "Gemini AI"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#d4ff3a,#00c9a7)",
  },
  {
    id: 2,
    title: "Inhabit Realties Platform",
    description:
      "Full-stack MERN real estate platform with role-based access control for buyers, sellers, and agents, featuring dynamic listings, inquiries, and transaction tracking.",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#7c5cff,#ff5c8a)",
  },
  {
    id: 3,
    title: "IPL Arena PWA",
    description:
      "Real-time progressive web app for match predictions with live leaderboards, virtual points wallet, Google OAuth, and an administrative dashboard for one-click settlement with automated payouts.",
    stack: ["React", "Vite", "Tailwind CSS", "Firebase", "Zustand"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
  },
  {
    id: 4,
    title: "Pharma Compliance & Document Management",
    description:
      "Enterprise pharma web applications for compliance, multi-level approval workflows, and SOP-based training modules, reducing manual processing time by 40%.",
    stack: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#00c9a7,#2563eb)",
  },
  {
    id: 5,
    title: "Facility Monitoring & Alert System",
    description:
      "Real-time environmental tracking system monitoring temperature, humidity, and pressure in critical pharmaceutical facilities with automatic threshold alert dispatching.",
    stack: ["Node.js", "Express.js", "React.js", "MongoDB", "WebSockets"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#8b5cf6,#06b6d4)",
  },
  {
    id: 6,
    title: "eSignature & PDF Workflow Engine",
    description:
      "Drag-and-drop interactive PDF signature system featuring sequential signer workflows, automatic cryptographic timestamp logging, and full Swagger API documentation.",
    stack: ["React.js", "Node.js", "Express.js", "Swagger", "PDF.js"],
    link: "https://github.com/RishiGaware",
    repo: "https://github.com/RishiGaware",
    image: null,
    gradient: "linear-gradient(135deg,#ff6b57,#7c5cff)",
  },
];

export const techRows = [
  ["React.js", "JavaScript (ES6+)", "Node.js", "Express.js", "MongoDB"],
  ["Python", "FastAPI", "Tailwind CSS", "Gemini AI", "REST APIs", "Git"],
];

export const stats = [
  { label: "Years of Experience", value: 3 },
  { label: "Projects Completed", value: 3 },
  { label: "Tech Stack Tools", value: 15 },
];

export const skillGroups = [
  {
    title: "Frontend Development",
    items: [
      "React.js",
      "JavaScript (ES6+)",
      "Tailwind CSS",
      "HTML5 & CSS3",
      "Vite",
      "Zustand",
    ],
  },
  {
    title: "Backend & APIs",
    items: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "REST APIs",
      "Swagger Docs",
      "Role-Based Access Control",
    ],
  },
  {
    title: "Databases & Cloud",
    items: [
      "MongoDB",
      "MySQL",
      "Firebase Firestore",
      "Google OAuth",
      "Firebase Hosting",
    ],
  },
  {
    title: "AI & Engineering Tools",
    items: [
      "LLM Integration (Gemini)",
      "AI Coding Agents",
      "Qdrant Vector DB",
      "Python",
      "Git & GitHub",
      "Postman",
    ],
  },
];

export const experience = [
  {
    role: "Software Developer",
    org: "GAMP Lifetech Pvt Ltd",
    dates: "Jan 2025 – Present",
    points: [
      "Developed enterprise pharma web applications for compliance and workflow automation, reducing manual processing time by 40%.",
      "Built a Training Management System with SOP-based modules, scheduling, exams, and progress tracking.",
      "Built a Document Management System with multi-level approval workflows and document lifecycle management.",
      "Implemented a Facility Monitoring System with real-time tracking of temperature, humidity, and pressure and automated alerts.",
      "Developed an External Regulatory Audit Management System to manage audit teams, purpose, schedules, agendas, and reports in one place.",
      "Created an eSignature and PDF system using React.js with drag-and-drop fields, sequential signing, and automatic timestamp logging.",
      "Used AI coding agents in daily development to accelerate coding, debugging, and testing.",
    ],
    tags: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "FastAPI",
      "Gemini AI",
    ],
    metric: {
      value: 40,
      suffix: "%",
      label: "Reduction in manual processing time",
    },
  },
  {
    role: "Software Developer",
    org: "Gohil Technology Pvt Ltd",
    dates: "Oct 2023 – Dec 2024",
    points: [
      "Worked on a Donation Management System, developing and maintaining backend APIs for managing donation records and workflows.",
      "Architected reliable RESTful endpoints and optimized database query execution.",
    ],
    tags: ["Node.js", "Express.js", "MongoDB", "REST APIs", "JavaScript"],
    metric: { value: 100, suffix: "%", label: "Backend workflow reliability" },
  },
];

export const services = [
  {
    title: "MERN & Full-Stack Development",
    text: "Building end-to-end, high-performance web applications using React.js, Node.js, Express.js, and MongoDB.",
  },
  {
    title: "Enterprise Workflow Automation",
    text: "Designing regulatory compliance, multi-level approval workflows, and audit-ready document systems that eliminate manual overhead.",
  },
  {
    title: "LLM & Generative AI Integration",
    text: "Integrating Gemini AI, semantic search with vector embeddings, and guarded prompts into production workflows.",
  },
  {
    title: "REST API & Backend Architecture",
    text: "Designing secure, scalable RESTful APIs with role-based access control (RBAC), Swagger documentation, and database optimization.",
  },
  {
    title: "Real-Time Monitoring & PWAs",
    text: "Developing live sensor telemetry, real-time alert systems, and responsive progressive web applications.",
  },
  {
    title: "Digital eSignature & PDF Systems",
    text: "Building secure drag-and-drop PDF signing pipelines with sequential flows and automatic timestamp logging.",
  },
];

export const testimonials = [
  {
    quote:
      "Rushikesh delivers exceptionally reliable code and understands complex regulatory workflows deeply. His automation tools saved our team countless hours.",
    name: "Full Stack Developer",
    role: "Pharma Solutions, GAMP Lifetech Pvt. Ltd",
  },
  {
    quote:
      "A dedicated full-stack developer who communicates clearly, moves fast, and bridges complex backend logic with smooth, intuitive frontend interfaces.",
    name: "Software Developer Trainee",
    role: "Gohil Technology Pvt. Ltd",
  },
];

export const processSteps = [
  {
    title: "Discover & Requirements",
    text: "Analyze business logic, compliance constraints (such as SOPs and audit standards), and architect the optimal data schema.",
  },
  {
    title: "System Design",
    text: "Design RESTful API contracts with Swagger, outline role-based permissions, and create clean, responsive UI wireframes.",
  },
  {
    title: "Develop & AI Augment",
    text: "Build modular, testable frontend and backend code, integrating real-time telemetry or Gemini LLM capabilities with rigorous guardrails.",
  },
  {
    title: "Deliver & Validate",
    text: "Deploy, verify audit logging, optimize query latency, and provide documentation for frictionless operational handoff.",
  },
];

export const education = [
  {
    title: "B.Tech in Computer Science (Artificial Intelligence)",
    org: "Parul University",
    dates: "2022 – 2025 · GPA: 7.93",
  },
];

export const certifications = [
  {
    title: "Full-Stack MERN Development",
    org: "Industry Certified Developer",
    dates: "2024",
  },
  {
    title: "Generative AI & LLM Integration",
    org: "Google / Gemini Developer Ecosystem",
    dates: "2025",
  },
];

export const articles = [
  {
    title: "Designing Audit-Ready Pharma Workflows with React & Node",
    tag: "Enterprise",
    date: "Jan 2025",
    read: "5 min read",
    gradient: "linear-gradient(135deg,#7c5cff,#ff6b57)",
  },
  {
    title: "Semantic Search & Vector Embeddings with Qdrant and Gemini",
    tag: "GenAI",
    date: "Feb 2025",
    read: "6 min read",
    gradient: "linear-gradient(135deg,#d4ff3a,#06b6d4)",
  },
  {
    title: "Building Real-Time PWAs with Live Settlement & Wallets",
    tag: "React",
    date: "Dec 2024",
    read: "4 min read",
    gradient: "linear-gradient(135deg,#f59e0b,#8b5cf6)",
  },
];

export const faqs = [
  {
    q: "What kind of projects do you specialize in?",
    a: "I specialize in full-stack web applications using the Full stack (MongoDB, Express, React, Node.js), enterprise compliance and workflow automation tools, and integrating modern LLMs (Gemini, LangChain, vector search).",
  },
  {
    q: "Do you have experience with enterprise and regulatory requirements?",
    a: "Yes. At GAMP Lifetech, I developed compliant systems including SOP-based Training Management, Document Approval Lifecycles, and eSignatures with audit trails, reducing manual processing by 40%.",
  },
  {
    q: "What is your experience with AI and LLMs?",
    a: "I have integrated Gemini AI with semantic search (Qdrant vector embeddings) to analyze deviation records and recommend CAPAs, using strict prompt guardrails. I also use AI coding agents daily to boost development velocity.",
  },
  {
    q: "Where are you based and how do you work?",
    a: "I am based in Ahmedabad, India, and work with distributed teams remotely or on-site. I collaborate smoothly with designers, backend engineers, and stakeholders.",
  },
  {
    q: "How can we discuss an opportunity or project?",
    a: "You can email me directly at gawarerishi@gmail.com, reach out via the contact form on this site, or connect through GitHub (github.com/RishiGaware).",
  },
];
