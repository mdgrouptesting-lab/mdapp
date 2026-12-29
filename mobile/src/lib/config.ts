/**
 * ✏️  EDIT THIS FILE with MD Group's real details.
 * Everything on the website (header, footer, contact page, emails) reads from here.
 * Details below are taken from the official MD Group brochure (MDGPC.pdf).
 */
export const siteConfig = {
  name: "MD Group",
  legalName: "MD Group of Planning & Construction",
  tagline: "We Build Your Dream Home",
  description:
    "MD Group of Planning & Construction is a Grade-1 Building Planner approved by Agartala Municipal Corporation — building plan & estimation, architectural 3D modeling, construction, structural design, soil test, supervision, land surveying and interiors across Tripura.",
  website: "www.mdgpc.in",
  phone: "+91 96129 09791",
  phoneHref: "tel:+919612909791",
  phone2: "+91 70051 61824",
  phone2Href: "tel:+917005161824",
  whatsapp: "https://wa.me/919612909791",
  email: "mdgroupofplan2018construction@gmail.com",
  address: "Dhaleswar Road No. 1, Agartala, Tripura (West) – 799007",
  branchAddress: "Outdoor Chowmuhani (Near Sonamura Nagar Panchayat), Sepahijala, Tripura – 799131",
  licence: "235/EE/PD/AMCL20L4LL50",
  approval: "Grade-1 Building Planner approved by Agartala Municipal Corporation & Sonamura Nagar Panchayat",
  brochure: "/MD-Group-Brochure.pdf",
  mapEmbedUrl: "https://maps.google.com/maps?q=Dhaleswar%20Road%20No.%201%2C%20Agartala%2C%20Tripura%20799007&output=embed", // Google Maps embed for the corporate office
  hours: "Mon – Sat · 9:00 AM – 7:00 PM",
  social: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    linkedin: "#",
  },
  // Numbers shown on the homepage (from the brochure)
  stats: [
    { prefix: "Grade-", value: 1, suffix: "", label: "Building planner approved by AMC" },
    { prefix: "G+", value: 10, suffix: "", label: "Building plans approved by AMC" },
    { prefix: "", value: 10, suffix: "+", label: "Buildings completed & ongoing" },
    { prefix: "", value: 9, suffix: "", label: "Core services under one roof" },
  ],
};

/** Vision & mission, as published in the MD Group brochure. */
export const vision =
  "To be the industry leader and a market driven engineering construction company renowned for excellence, quality, performance and reliability in all types of construction.";

export const mission = [
  "To be the customer's preferred choice for providing construction services.",
  "Constantly assess the needs, realities and values of the customer and set goals to satisfy their needs.",
  "Continually innovate, develop and adopt state-of-the-art technologies, methodologies and materials to deliver customer satisfaction through better, faster and cheaper construction services.",
  "Continually aspire to deliver higher standards of safety, occupational health and environment protection at work.",
  "Continually develop and maintain a robust supply chain that helps us deliver value to the customer on time and to expectations.",
  "Continually improve the competence of our people through education, strict principles of conduct and responsibility, high standards of performance, and respect for individuals and their work.",
  "Organise work for effectiveness in delivering results and always look to commit today's resources to the future.",
  "To build a reputation of trust and reliability amongst our customers, other stakeholders and society.",
];

/** Building projects listed in the brochure. */
export const projects = {
  completed: {
    period: "2021 – 2022",
    items: [
      { client: "Mallik Majumder", floors: "G+1", place: "Ramnagar Road-1, Agartala" },
      { client: "Prashanjit Debnath", floors: "G+2", place: "Chandrapur, Agartala" },
      { client: "Nilopama Das", floors: "G+2", place: "Chandrapur, Agartala" },
      { client: "Dabojit Debnath", floors: "G+2", place: "AD Nagar, Agartala" },
      { client: "Ajoy Deb", floors: "G+2", place: "GB Road, Agartala" },
      { client: "Argha Chakraborty", floors: "G+1", place: "Rashom Bagan, Agartala" },
    ],
  },
  ongoing: {
    period: "2022 – 2023",
    items: [
      { client: "Dr. Mahabur Rahaman", floors: "B+G+4", place: "Krishnanagar, Agartala" },
      { client: "Rajesh Battacharji", floors: "G+2", place: "Abhainagar, Agartala" },
      { client: "Subir Ray", floors: "G+2", place: "Bankumari, Agartala" },
      { client: "Ritash Battacharji", floors: "G+1", place: "Ramnagar, Agartala" },
    ],
  },
};

/** Construction materials & brands used, from the brochure. */
export const materials = [
  { item: "Rod", spec: "TATA / SRMB / SAIL" },
  { item: "Cement", spec: "Star / Dalmia / UltraTech" },
  { item: "Aggregate", spec: "Stone / Brick chips" },
  { item: "Brick", spec: "1st class brick" },
  { item: "Sand", spec: "White sand or red sand" },
  { item: "Shuttering", spec: "All plywood structure" },
  { item: "Plumbing", spec: "Prince / Supreme" },
  { item: "Tiles", spec: "Kajaria / Johnson / Somany" },
  { item: "Electrical", spec: "Havells / Kolors" },
  { item: "Bathroom fittings", spec: "Hindware / Jaquar" },
  { item: "Paint", spec: "Asian Paints / Berger" },
  { item: "Doors & windows", spec: "Sagun / Gamai / Glass" },
  { item: "Workforce", spec: "Skilled labour from Kolkata" },
];

/** Membership pricing (in rupees). Server uses these values to create payment orders. */
export const pricing = {
  client: { amount: 50, label: "Client Lifetime Membership", period: "one-time · lifetime" },
  worker: { amount: 50, label: "Worker Membership", period: "per year · renewable" },
} as const;

export type PlanKey = keyof typeof pricing;

/**
 * "demo": every Pay button opens the QR code (set in the app admin) with test Pass / Failure buttons
 * (temporary, until Razorpay is integrated). "razorpay": the real Razorpay checkout.
 */
export const paymentMode: "demo" | "razorpay" = "demo";
