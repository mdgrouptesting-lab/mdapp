export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
};

/** MD Group founding members & working team (photos in /public/team). */
export const team: TeamMember[] = [
  {
    slug: "md-alauddin",
    name: "Md. Alauddin",
    role: "CEO / MD",
    photo: "/team/md-alauddin.jpg",
    bio: "Founder and Managing Director. Leads MD Group's vision, client relationships and every project from the first plan to the final handover.",
  },
  {
    slug: "saptarshi-chakrabarty",
    name: "Mr. Saptarshi Chakrabarty",
    role: "Senior Architect",
    photo: "/team/saptarshi-chakrabarty.jpg",
    bio: "Designs floor plans, elevations and architectural 3D models around each client's needs and the building rules.",
  },
  {
    slug: "rahul-ghosh",
    name: "Mr. Rahul Ghosh",
    role: "Structural Engineer",
    photo: "/team/rahul-ghosh.jpg",
    bio: "Handles structural analysis & design so every footing, column, beam and slab is safe and economical.",
  },
  {
    slug: "avik-paul",
    name: "Mr. Avik Paul",
    role: "Geo-Technical Engineer",
    photo: "/team/avik-paul.jpg",
    bio: "Runs soil investigations and bearing-capacity tests that guide safe foundation design.",
  },
  {
    slug: "manik-miah",
    name: "Mr. Manik Miah",
    role: "Project Manager",
    photo: "/team/manik-miah.jpg",
    bio: "Plans schedules, manpower and materials on site and supervises the work until handover.",
  },
];
