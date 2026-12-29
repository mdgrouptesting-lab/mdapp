export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  icon: "building" | "ruler" | "layers" | "map" | "flask" | "home" | "sofa";
  features: string[];
  accent: string; // tailwind gradient classes
};

export type ServiceSubsection = Omit<Service, "icon" | "accent">;

export type ServiceCategory = {
  slug: string;
  title: string;
  short: string;
  icon: Service["icon"];
  accent: string;
  subsections: ServiceSubsection[];
};

export const services: Service[] = [
  {
    slug: "construction",
    title: "Construction",
    short: "Residential, commercial & industrial construction from foundation to finish.",
    description:
      "Complete turnkey construction handled by experienced engineers and supervisors. We manage labour, material procurement, quality checks and timelines so you get a strong structure delivered on schedule and on budget.",
    icon: "building",
    features: ["Turnkey & labour contracts", "RCC framed structures", "Commercial & industrial buildings", "Renovation & extension", "Daily site supervision", "Transparent BOQ & billing"],
    accent: "from-brand-400 to-brand-600",
  },
  {
    slug: "planning",
    title: "Planning & Design",
    short: "Architectural plans, structural design, 3D elevation and approvals.",
    description:
      "Our planning team turns your idea into practical drawings — Vastu-friendly floor plans, 3D elevations, structural design and estimation — and helps with building plan approvals.",
    icon: "ruler",
    features: ["2D floor plans", "3D elevation & walkthrough", "Structural drawings", "Estimation & BOQ", "Vastu-compliant layouts", "Plan approval assistance"],
    accent: "from-sky-400 to-blue-600",
  },
  {
    slug: "soil-testing",
    title: "Soil Testing",
    short: "Geotechnical investigation to know your ground before you build.",
    description:
      "Know the bearing capacity and soil properties of your plot before designing the foundation. We carry out bore-hole drilling, SPT, sampling and laboratory analysis with a detailed report.",
    icon: "layers",
    features: ["Bore-hole drilling & SPT", "Safe bearing capacity", "Plate load test", "Water table analysis", "Lab analysis of samples", "Foundation recommendation report"],
    accent: "from-amber-500 to-orange-700",
  },
  {
    slug: "survey",
    title: "Land Survey",
    short: "Accurate digital land survey, contour & layout marking.",
    description:
      "Precise surveys using Total Station and DGPS — plot boundary, contour, topographic and layout marking — so your design starts from correct ground data.",
    icon: "map",
    features: ["Total Station survey", "DGPS survey", "Contour & topographic maps", "Plot demarcation", "Building layout marking", "Road & layout survey"],
    accent: "from-emerald-400 to-teal-600",
  },
  {
    slug: "material-testing",
    title: "Material Testing",
    short: "Quality testing of cement, concrete, steel, bricks & aggregates.",
    description:
      "Make sure the materials going into your building meet standards. We test cement, concrete cubes, steel, bricks, sand and aggregates and issue clear test reports.",
    icon: "flask",
    features: ["Concrete cube test", "Cement & sand testing", "Steel (TMT) testing", "Brick & block testing", "Aggregate testing", "Mix design"],
    accent: "from-violet-400 to-purple-600",
  },
  {
    slug: "g-plus-1-construction",
    title: "G+1 House Construction",
    short: "Your dream ground + first floor home, built with a fixed plan & budget.",
    description:
      "Specialised packages for independent G+1 houses — planning, approvals, construction and finishing — with clear per-sq.ft pricing and milestone-based payments.",
    icon: "home",
    features: ["Per sq.ft packages", "Plan + elevation included", "Quality branded materials", "Milestone-based payments", "Electrical & plumbing", "Handover with finishing"],
    accent: "from-rose-400 to-red-600",
  },
  {
    slug: "interior",
    title: "Interior Design",
    short: "Modular kitchens, wardrobes, false ceilings and complete home interiors.",
    description:
      "Beautiful, functional interiors designed around the way you live — modular kitchen, wardrobes, TV units, false ceiling, lighting, painting and décor, executed by our own craftsmen.",
    icon: "sofa",
    features: ["Modular kitchen", "Wardrobes & storage", "False ceiling & lighting", "TV & study units", "Painting & wall textures", "Office interiors"],
    accent: "from-fuchsia-400 to-pink-600",
  },
];

/** The nine services listed in the MD Group brochure, linked to their service pages. */
export const brochureServices: { title: string; slug: string }[] = [
  { title: "Building Plan & Estimation", slug: "building-plan-estimation" },
  { title: "Architectural 3D Modeling", slug: "architectural-3d-modeling" },
  { title: "Building Construction", slug: "building-construction" },
  { title: "Interior Design", slug: "interior-design" },
  { title: "Interior Work", slug: "turnkey-interior-projects" },
  { title: "Structural Analysis & Design", slug: "structural-analysis-design" },
  { title: "Soil Test", slug: "soil-test" },
  { title: "Supervision", slug: "site-supervision" },
  { title: "Land Surveying", slug: "land-surveying" },
];

export const serviceCategories: ServiceCategory[] = [
  {
    slug: "surveying",
    title: "Surveying",
    short: "Accurate land measurements and site data to guide your project.",
    icon: "map",
    accent: "from-emerald-400 to-teal-600",
    subsections: [
      {
        slug: "land-surveying",
        title: "Land Surveying",
        short: "Reliable boundary, contour and topographic surveys for your site.",
        description:
          "Get an accurate picture of your land before planning or construction begins. Our team measures site boundaries and levels, records important features and prepares clear survey data that helps architects and engineers make informed decisions.",
        features: ["Plot boundary measurement", "Contour and level survey", "Topographic site mapping", "Total Station survey", "Site data for design and planning"],
      },
      {
        slug: "total-station-survey",
        title: "Total Station Survey",
        short: "Precise electronic angle and distance measurement for site mapping.",
        description:
          "A Total Station survey records accurate angles, distances and levels across your site. The collected data is processed into drawings that architects and engineers can use for planning, design and setting out.",
        features: ["Electronic distance and angle measurement", "Site feature and level recording", "Processed survey data", "Drawing-ready output", "Suitable for plots and large sites"],
      },
      {
        slug: "dgps-survey",
        title: "DGPS Survey",
        short: "Satellite-based positioning for accurate coordinates over large areas.",
        description:
          "DGPS surveying uses corrected satellite positioning to establish accurate coordinates and control points. It is well suited to larger sites, open land and projects that need survey data tied to geographic coordinates.",
        features: ["Corrected satellite positioning", "Control point establishment", "Coordinate-referenced data", "Suited to large and open sites", "Data for mapping and design"],
      },
      {
        slug: "contour-topographic-survey",
        title: "Contour & Topographic Survey",
        short: "Map ground levels, slopes and site features before design begins.",
        description:
          "A contour and topographic survey records ground levels, slopes and existing features such as trees, roads, drains and structures. The resulting map helps plan grading, drainage, foundations and building placement.",
        features: ["Ground level recording", "Contour map preparation", "Existing feature mapping", "Slope and drainage information", "Input for grading and foundation design"],
      },
      {
        slug: "plot-demarcation",
        title: "Plot Demarcation",
        short: "Mark your plot boundaries clearly on the ground.",
        description:
          "Plot demarcation identifies and marks the boundary points of your land on site based on the available measurements and documents, so you can fence, plan and build with clarity about where your plot begins and ends.",
        features: ["Boundary point identification", "On-site boundary marking", "Measurement against documents", "Support before fencing or building", "Clear boundary record"],
      },
      {
        slug: "building-layout-marking",
        title: "Building Layout Marking",
        short: "Transfer the approved plan accurately onto the ground before excavation.",
        description:
          "Layout marking sets out the building's centre lines, column positions and foundation outlines on site from the approved drawings, so excavation and construction start from accurate positions.",
        features: ["Centre-line setting out", "Column and footing positions", "Marking from approved drawings", "Checks before excavation", "Coordination with site team"],
      },
      {
        slug: "road-layout-survey",
        title: "Road & Layout Survey",
        short: "Survey and marking for roads, plotted layouts and site access.",
        description:
          "Road and layout surveys record and set out alignments, plot divisions and access routes for colonies, campuses and private roads, giving planners and contractors reliable ground data to work from.",
        features: ["Road alignment survey", "Plotted layout marking", "Level and gradient recording", "Access route planning data", "Drawings for planning and execution"],
      },
    ],
  },
  {
    slug: "planning",
    title: "Planning",
    short: "Practical building plans shaped around your site and project needs.",
    icon: "ruler",
    accent: "from-sky-400 to-blue-600",
    subsections: [
      {
        slug: "building-plan-estimation",
        title: "Building Plan & Estimation",
        short: "AMC-approvable building plans with a clear cost estimate.",
        description:
          "As a Grade-1 Building Planner approved by Agartala Municipal Corporation and Sonamura Nagar Panchayat, we prepare building plans that follow the Tripura Building Rules (TBR 2022) — with a detailed estimate of quantities and cost so you know your budget before work starts. Plans approved by AMC from ground floor up to G+10.",
        features: ["Grade-1 AMC-approved building planner", "Plans from ground floor to G+10", "Drawings as per TBR 2022 setbacks & heights", "Detailed quantity & cost estimate", "Plan approval submission support"],
      },
      {
        slug: "architectural-3d-modeling",
        title: "Architectural 3D Modeling",
        short: "Realistic 3D elevations so you see your building before it is built.",
        description:
          "Using 3D modelling for architectural construction and design allows the architect to make constant changes as the 3D model is developed and apply variations to suit the client's requirements. This results in not only a better finished design but also a more efficient utilisation of the materials used.",
        features: ["3D front elevation", "Exterior colour & material options", "Revisions as the model develops", "3D interior views", "Better use of materials"],
      },
      {
        slug: "structural-analysis-design",
        title: "Structural Analysis & Design",
        short: "Safe, economical structural design for footings, columns, beams and slabs.",
        description:
          "Our structural engineer analyses the loads on your building and designs the foundation, columns, beams and slabs to be safe and economical, with structural drawings your site team can build from.",
        features: ["Load analysis", "Foundation & footing design", "Column, beam & slab design", "Reinforcement detailing", "Structural drawings for site"],
      },
      {
        slug: "ground-floor-plan",
        title: "Ground Floor",
        short: "Thoughtful ground-floor layouts for new homes and buildings.",
        description:
          "Plan a comfortable and practical ground floor around the dimensions of your plot, how you use each space and the requirements of your project. We help coordinate rooms, circulation, light and ventilation in a clear architectural layout.",
        features: ["Plot-specific room layout", "Space and circulation planning", "Natural light and ventilation", "Architectural floor plan", "Coordination with structural needs"],
      },
      {
        slug: "g-plus-1-floor-plan",
        title: "G+1 Planning",
        short: "A coordinated ground and first-floor plan for your building.",
        description:
          "Our G+1 planning service brings the ground and first floors together as one functional design. We consider access, room placement, stair location and structural coordination so the completed plan works as a whole.",
        features: ["Ground and first-floor layouts", "Staircase and access planning", "Room-by-room space planning", "Structural coordination", "Project-specific drawings"],
      },
      {
        slug: "g-plus-2-floor-plan",
        title: "G+2 Planning",
        short: "Multi-level planning for ground plus two-floor buildings.",
        description:
          "Get a coordinated plan for a ground plus two-floor building, with layouts that make good use of the site and support comfortable movement between floors. Design decisions are coordinated across levels and with structural requirements.",
        features: ["Layouts for all three levels", "Vertical circulation planning", "Space use across floors", "Structural coordination", "Clear architectural drawings"],
      },
      {
        slug: "g-plus-3-floor-plan",
        title: "G+3 Planning",
        short: "Coordinated architectural layouts for ground plus three floors.",
        description:
          "We prepare connected layouts for ground plus three-floor projects, considering how each level functions individually and how the building works as a whole. Plans are developed to suit your site, intended use and engineering requirements.",
        features: ["Layouts for all four levels", "Floor-to-floor access planning", "Functional room arrangements", "Structural coordination", "Project-specific drawings"],
      },
      {
        slug: "g-plus-4-floor-plan",
        title: "G+4 Planning",
        short: "Building plans coordinated across ground plus four floors.",
        description:
          "Plan a ground plus four-floor building with layouts that balance the needs of each level, circulation and the overall use of the site. Architectural decisions are developed in coordination with structural and project requirements.",
        features: ["Layouts for all five levels", "Staircase and circulation planning", "Use-specific floor arrangements", "Structural coordination", "Clear architectural drawings"],
      },
      {
        slug: "g-plus-5-floor-plan",
        title: "G+5 Planning",
        short: "Integrated planning for ground plus five-floor developments.",
        description:
          "Our G+5 planning service coordinates the layout of a multi-storey building across all levels. We consider access, floor use and the relationship between architectural and structural needs when preparing project-specific plans.",
        features: ["Layouts for all six levels", "Vertical circulation planning", "Coordinated floor use", "Structural coordination", "Project-specific architectural drawings"],
      },
      {
        slug: "hospital-planning",
        title: "Hospital Planning",
        short: "Healthcare layouts planned around patient, staff and service flows.",
        description:
          "Hospital planning focuses on clear movement between patient areas, staff spaces and essential services. We develop layouts around the facility's requirements, site conditions and coordination needs for a functional healthcare environment.",
        features: ["Functional zoning and layouts", "Patient and staff circulation", "Space planning for departments", "Service-area coordination", "Project-specific drawings"],
      },
      {
        slug: "industrial-planning",
        title: "Industrial Planning",
        short: "Site and building layouts for operational industrial facilities.",
        description:
          "We plan industrial facilities to support the intended workflow, space requirements and site access. Layouts consider production areas, storage, circulation and coordination with the project's engineering needs.",
        features: ["Operational area planning", "Production and storage layouts", "Site access and circulation", "Engineering coordination", "Project-specific drawings"],
      },
      {
        slug: "school-planning",
        title: "School Planning",
        short: "Organised learning spaces designed for students and staff.",
        description:
          "School planning brings classrooms, shared learning areas and supporting spaces into a clear, practical layout. We consider circulation, age-appropriate use and the requirements of the site and institution.",
        features: ["Classroom and learning-area layouts", "Student and staff circulation", "Shared-space planning", "Site-specific design", "Project coordination"],
      },
      {
        slug: "commercial-planning",
        title: "Commercial Planning",
        short: "Efficient building layouts for offices, shops and commercial use.",
        description:
          "Plan commercial spaces around how customers, staff and services will use the building. We develop layouts to suit your business needs, available site and project requirements, with clear coordination for implementation.",
        features: ["Use-specific space planning", "Customer and staff circulation", "Office or retail layouts", "Site and project coordination", "Architectural drawings"],
      },
    ],
  },
  {
    slug: "construction",
    title: "Construction",
    short: "Building work and quality materials, from foundation to finish.",
    icon: "building",
    accent: "from-brand-400 to-brand-600",
    subsections: [
      {
        slug: "building-construction",
        title: "Building Construction",
        short: "G, G+1, G+2, G+3 and B+G+3 buildings built with branded materials.",
        description:
          "We construct residential and commercial buildings — G, G+1, G+2, G+3 and B+G+3 — using branded materials: TATA / SRMB / SAIL rods, Star / Dalmia / UltraTech cement, 1st class bricks, Kajaria / Johnson / Somany tiles, Havells / Kolors electricals, Hindware / Jaquar fittings and Asian Paints / Berger paints, with skilled workers from Kolkata.",
        features: ["G, G+1, G+2, G+3 & B+G+3 buildings", "TATA / SRMB / SAIL rods", "Star / Dalmia / UltraTech cement", "All-plywood shuttering", "Branded tiles, fittings, electricals & paint", "Skilled workforce from Kolkata"],
      },
      {
        slug: "site-supervision",
        title: "Supervision",
        short: "Engineer supervision of your site at every stage of construction.",
        description:
          "Our engineers supervise your construction stage by stage — layout, foundation, reinforcement, concreting and finishing — checking that work follows the approved drawings and that materials meet the agreed quality.",
        features: ["Stage-wise site inspection", "Checks against approved drawings", "Reinforcement checks before casting", "Material quality checks", "Progress reporting to the owner"],
      },
      {
        slug: "turnkey-construction",
        title: "Turnkey Construction",
        short: "One team handling your building from foundation to handover.",
        description:
          "With turnkey construction, our team manages labour, materials, supervision and scheduling for your project under one agreed scope, so you have a single point of contact from the start of work to handover.",
        features: ["Single agreed project scope", "Labour and material management", "Site supervision", "Milestone-based progress", "Handover on completion"],
      },
      {
        slug: "labour-contract",
        title: "Labour Contract",
        short: "Skilled site labour while you supply the materials.",
        description:
          "Under a labour contract, we provide skilled masons, carpenters, bar benders and helpers along with supervision, while you procure the materials. It suits owners who want control over material purchase.",
        features: ["Skilled and verified workers", "Masonry, shuttering and bar bending", "Site supervision", "Work planned by stage", "You control material purchase"],
      },
      {
        slug: "rcc-structure-work",
        title: "RCC Structure Work",
        short: "Footings, columns, beams and slabs built to your structural drawings.",
        description:
          "We execute reinforced concrete work — footings, columns, beams and slabs — following your structural drawings, with attention to reinforcement placement, shuttering, concreting and curing.",
        features: ["Footings, columns and beams", "Slab casting", "Reinforcement as per drawings", "Shuttering and concreting", "Curing and quality checks"],
      },
      {
        slug: "renovation-extension",
        title: "Renovation & Extension",
        short: "Upgrade, repair or add floors and rooms to an existing building.",
        description:
          "Renovation and extension work covers repairs, layout changes and adding new rooms or floors to existing buildings. We review the current structure and plan the work so new and old parts fit together.",
        features: ["Existing structure review", "Repairs and upgrades", "Room and floor additions", "Layout modifications", "Finishing to match existing work"],
      },
      {
        slug: "cement",
        title: "Cement",
        short: "Cement supply coordinated for concrete, masonry and plaster work.",
        description:
          "Get cement suited to your application — structural concrete, masonry or plaster. We help you plan quantities and coordinate supply to site in line with your work schedule.",
        features: ["Cement for different applications", "Quantity planning support", "Supply coordination", "Delivery aligned to schedule", "Enquiry-based ordering"],
      },
      {
        slug: "tmt-steel-bars",
        title: "TMT Steel Bars",
        short: "Reinforcement steel supply for footings, columns, beams and slabs.",
        description:
          "Arrange TMT reinforcement bars in the diameters your structural drawings call for. We help plan the required quantities and coordinate supply to site for your RCC work.",
        features: ["Bars in required diameters", "Quantity planning from drawings", "Supply coordination", "For all RCC elements", "Enquiry-based ordering"],
      },
      {
        slug: "bricks-blocks",
        title: "Bricks & Blocks",
        short: "Bricks and blocks for walls, partitions and boundary work.",
        description:
          "Source bricks or blocks suited to your walls, partitions and boundary work. We help choose an appropriate type for the application and coordinate supply to site.",
        features: ["Bricks and blocks for masonry", "Application-based selection", "Quantity planning support", "Supply coordination", "Enquiry-based ordering"],
      },
      {
        slug: "sand",
        title: "Sand",
        short: "Sand supply for concrete, masonry and other construction work.",
        description:
          "Choose the appropriate sand for your construction requirements. We help with sourcing suitable material for the intended application and coordinate supply to support consistent, reliable work on site.",
        features: ["Sand for construction applications", "Guidance on material selection", "Supply coordination", "Suitable for project requirements", "Enquiry-based quantity planning"],
      },
      {
        slug: "stone",
        title: "Stone",
        short: "Stone and aggregate supply coordinated for your project.",
        description:
          "Arrange construction stone and aggregate for the needs of your project. We help identify material requirements and coordinate supply for foundations, concrete and other building applications.",
        features: ["Construction stone and aggregate", "Application-based selection", "Supply coordination", "Quantity planning support", "Material requirements review"],
      },
    ],
  },
  {
    slug: "soil-testing",
    title: "Soil Testing",
    short: "Soil and construction-material tests to support quality and safety.",
    icon: "flask",
    accent: "from-amber-500 to-orange-700",
    subsections: [
      {
        slug: "soil-test",
        title: "Soil Test",
        short: "Understand soil properties and bearing capacity before building.",
        description:
          "A soil investigation helps engineers understand ground conditions before designing foundations. We collect and assess site soil information and provide findings to support foundation planning for your project.",
        features: ["Site soil investigation", "Soil sampling and assessment", "Bearing-capacity information", "Ground-condition findings", "Engineering report for planning"],
      },
      {
        slug: "cube-test",
        title: "Cube Test",
        short: "Check concrete compressive strength using cube specimens.",
        description:
          "Concrete cube testing measures the compressive strength of cast concrete specimens after curing. The results help assess whether the concrete meets the specified strength requirements for the work.",
        features: ["Concrete specimen testing", "Compressive strength assessment", "Curing-age test reporting", "Results for quality records", "Support for site quality checks"],
      },
      {
        slug: "sand-test",
        title: "Sand Test",
        short: "Assess construction sand for key material properties.",
        description:
          "Sand testing checks relevant properties of fine aggregate used in construction. Test results help teams assess material suitability and maintain consistent quality in concrete and masonry work.",
        features: ["Fine aggregate assessment", "Material property checks", "Suitability review", "Test report for records", "Support for quality control"],
      },
      {
        slug: "cement-test",
        title: "Cement Test",
        short: "Evaluate cement properties for construction quality control.",
        description:
          "Cement testing assesses material properties that affect construction performance. Testing helps verify supplied cement against applicable project requirements and provides useful quality information before use.",
        features: ["Cement sample assessment", "Relevant property checks", "Quality verification support", "Test report for project records", "Construction quality control"],
      },
      {
        slug: "aggregate-test",
        title: "Aggregate Test",
        short: "Check coarse aggregates used in concrete and construction.",
        description:
          "Aggregate testing provides information about the properties of coarse aggregates used in concrete and other construction work. The results support material selection and consistent site quality checks.",
        features: ["Coarse aggregate assessment", "Material quality checks", "Suitability review", "Test report for records", "Support for concrete quality control"],
      },
      {
        slug: "tmt-bar-test",
        title: "TMT Bar Test",
        short: "Test reinforcement bars for important mechanical properties.",
        description:
          "TMT bar testing assesses reinforcement steel properties relevant to structural construction. Test findings help verify the supplied bars against project specifications and maintain material quality records.",
        features: ["Reinforcement sample testing", "Mechanical property assessment", "Specification verification support", "Test report for records", "Structural material quality control"],
      },
      {
        slug: "brick-test",
        title: "Brick Test",
        short: "Assess brick quality and properties for masonry work.",
        description:
          "Brick testing checks relevant physical and strength properties of masonry units. Results help project teams review material suitability and keep quality documentation for construction.",
        features: ["Brick sample assessment", "Strength and quality checks", "Material suitability review", "Test report for records", "Support for masonry quality control"],
      },
      {
        slug: "structural-stability-test",
        title: "Structural Stability Test",
        short: "Get an engineering assessment of a building's structural condition.",
        description:
          "A structural stability assessment reviews the condition and performance of a building based on its age, observed condition and intended use. An engineering report can help owners understand concerns and plan appropriate next steps.",
        features: ["Building condition review", "Structural observations", "Engineering assessment", "Findings and recommendations", "Report for maintenance or approval needs"],
      },
      {
        slug: "bitumen-test",
        title: "Bitumen Test",
        short: "Evaluate bitumen properties for road and paving applications.",
        description:
          "Bitumen testing evaluates material properties important to paving and road construction. Test findings support quality checks and help confirm material suitability for the specified application.",
        features: ["Bitumen sample assessment", "Application-relevant property checks", "Material suitability review", "Test report for records", "Support for paving quality control"],
      },
    ],
  },
  {
    slug: "interior",
    title: "Interior",
    short: "Custom interior elements designed for comfortable, functional spaces.",
    icon: "sofa",
    accent: "from-fuchsia-400 to-pink-600",
    subsections: [
      {
        slug: "interior-design",
        title: "Interior Design",
        short: "Bedroom, living room, smart kitchen and washroom design to your wishes.",
        description:
          "Create your dream with us. MD Group of Planning & Construction serves interior design as well as construction — bedroom, living room design, smart kitchen, washroom and more — according to your wishes, from concept and 3D views to finished work.",
        features: ["Bedroom design", "Living room design", "Smart / modular kitchen", "Washroom design", "Pooja unit, wardrobes & TV units"],
      },
      {
        slug: "turnkey-interior-projects",
        title: "Turnkey-Based Projects",
        short: "A coordinated interior project from planning through installation.",
        description:
          "Turnkey interior projects bring design coordination, material selection and execution together under one team. We work with you to understand the space, agree on the scope and coordinate the work through completion.",
        features: ["Project scope and planning", "Design and finish coordination", "Material selection support", "Work scheduling and execution", "Completion review and handover"],
      },
      {
        slug: "modular-kitchen",
        title: "Modular Kitchen",
        short: "A kitchen layout and cabinetry tailored to your space and routine.",
        description:
          "A modular kitchen is modern kitchen furniture built in modules or units — cabinets with selected elements of standard sizes, usually a combination of wall units and base units. Choose from island, parallel, straight, L-shape, U-shape, open and galley layouts: an L-shaped kitchen suits homes that do not need much worktop space, while a galley kitchen is suitable for small homes.",
        features: ["Island, parallel, straight, L, U, open & galley layouts", "Wall units and base units", "Finish and hardware selection", "Worktop coordination", "Installation planning"],
      },
      {
        slug: "wardrobe",
        title: "Wardrobe",
        short: "Made-to-fit wardrobe storage planned around your room.",
        description:
          "Wardrobe solutions are designed to fit your room dimensions and storage requirements. Choose an interior arrangement and finish that makes everyday storage practical while complementing your space.",
        features: ["Room-specific measurements", "Storage and shelving layout", "Door and finish choices", "Space-efficient configurations", "Installation coordination"],
      },
      {
        slug: "false-ceiling",
        title: "False Ceiling",
        short: "Ceiling finishes coordinated with lighting and room design.",
        description:
          "False ceiling work can give a room a clean, finished look while coordinating lighting and services. We plan the design and installation to suit the room, ceiling height and the intended finish.",
        features: ["Room-specific ceiling layout", "Lighting coordination", "Finish and design selection", "Service access planning", "Installation coordination"],
      },
      {
        slug: "tv-cabinet",
        title: "TV Cabinet",
        short: "A custom TV unit combining display, storage and cable planning.",
        description:
          "A TV cabinet is designed around the screen, room layout and storage you need. We coordinate proportions, shelves, finishes and cable access to create a practical focal point for your living space.",
        features: ["Wall and screen measurements", "Storage and display planning", "Cable management consideration", "Finish coordination", "Made-to-fit installation"],
      },
      {
        slug: "bed",
        title: "Bed",
        short: "Bedroom bed and storage solutions made to suit your space.",
        description:
          "Plan a bed solution that fits your bedroom dimensions and preferred style. Options can include a made-to-fit frame, coordinated finishes and practical storage designed around the room.",
        features: ["Bedroom space planning", "Bed size and layout coordination", "Storage options", "Material and finish selection", "Installation coordination"],
      },
      {
        slug: "wall-panelling",
        title: "All Types of Wall Panelling",
        short: "Decorative wall panelling to add texture and character to a room.",
        description:
          "Wall panelling can introduce texture, visual interest and a finished feature to living spaces, bedrooms and other interiors. We help choose a style and layout that complements the room and coordinate its installation.",
        features: ["Feature-wall design options", "Material and finish selection", "Room-specific layout", "Coordination with existing interiors", "Installation planning"],
      },
    ],
  },
];

const subsectionServices: Service[] = serviceCategories.flatMap((category) =>
  category.subsections.map((subsection) => ({
    ...subsection,
    icon: category.icon,
    accent: category.accent,
  })),
);

export const allServices = [...services, ...subsectionServices];

export const getService = (slug: string) => allServices.find((s) => s.slug === slug);

export function getRelatedServices(slug: string): Service[] {
  const category = serviceCategories.find((item) => item.subsections.some((subsection) => subsection.slug === slug));
  if (category) {
    return category.subsections
      .filter((subsection) => subsection.slug !== slug)
      .map((subsection) => subsectionServices.find((service) => service.slug === subsection.slug))
      .filter((service): service is Service => Boolean(service))
      .slice(0, 4);
  }
  return services.filter((service) => service.slug !== slug).slice(0, 4);
}
