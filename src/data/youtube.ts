import { ExamGroup } from "@/types/cele";

export interface FilipinoCeChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  specialty: string;
  groups: ExamGroup[];
}

export interface TopicVideoLink {
  title: string;
  channelName: string;
  channelHandle: string;
  url: string;
  tag: string;
}

export const FILIPINO_CE_CHANNELS: FilipinoCeChannel[] = [
  {
    id: "engr-delacruz",
    name: "Engr. Jobert S. De La Cruz",
    handle: "@EngrDeLaCruz",
    url: "https://www.youtube.com/@EngrDeLaCruz",
    specialty: "PSAD, HGE & MSTC Past CE Board Exam Solutions (JDCELEARN)",
    groups: ["PSAD", "HGE", "MSTC"],
  },
  {
    id: "ce-box",
    name: "CE Box",
    handle: "@CEBoxTutorial",
    url: "https://www.youtube.com/@CEBoxTutorial",
    specialty: "Statics, Strength of Materials, RCD, Steel Design & PRC Calculator Techniques",
    groups: ["PSAD", "MSTC", "HGE"],
  },
  {
    id: "gillesania",
    name: "Gillesania Engineering Videos (GERTC)",
    handle: "@GillesaniaEngineeringVideos",
    url: "https://www.youtube.com/@GillesaniaEngineeringVideos",
    specialty: "Hydraulics, Geotechnical, Surveying, Engineering Economy & CELE Modules",
    groups: ["HGE", "MSTC", "PSAD"],
  },
  {
    id: "vj-villafuerte",
    name: "VJ Villafuerte",
    handle: "@vjvillafuerte",
    url: "https://www.youtube.com/@vjvillafuerte",
    specialty: "Free CELE Board Exam Review Streams, HPGE & MSTE Breakdowns",
    groups: ["HGE", "MSTC"],
  },
];

function channelSearch(handle: string, query: string) {
  return `https://www.youtube.com/${handle}/search?query=${encodeURIComponent(query)}`;
}

/**
 * Curated Filipino CE Board Exam YouTube video links mapped to every PRC CELE topic.
 */
export const TOPIC_YOUTUBE_VIDEOS: Record<string, TopicVideoLink[]> = {
  // ===== MSTC =====
  "mstc-algebra-trig": [
    {
      title: "CELE Algebra & Trigonometry Board Exam Solutions",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "algebra trigonometry"),
      tag: "MSTC",
    },
    {
      title: "Analytic Geometry & Conic Sections Review",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "analytic geometry"),
      tag: "MSTC",
    },
  ],
  "mstc-calculus": [
    {
      title: "Differential & Integral Calculus CE Board Problems",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "calculus"),
      tag: "MSTC",
    },
    {
      title: "Maxima/Minima & Related Rates Walkthrough",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "calculus"),
      tag: "MSTC",
    },
  ],
  "mstc-diffeq-num": [
    {
      title: "Differential Equations & Growth/Decay CELE",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "differential equations"),
      tag: "MSTC",
    },
    {
      title: "Numerical Methods & Calculator Techniques",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "differential equations"),
      tag: "MSTC",
    },
  ],
  "mstc-prob-stats-econ": [
    {
      title: "Engineering Economy (Annuity, Depreciation & B/C)",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "engineering economy"),
      tag: "MSTC",
    },
    {
      title: "Probability & Statistics CE Board Review",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "probability"),
      tag: "MSTC",
    },
  ],
  "mstc-surveying-plane": [
    {
      title: "Surveying: Leveling, Traversing & Taping Corrections",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "surveying"),
      tag: "MSTC",
    },
    {
      title: "Plane Surveying Past Board Exam Problems",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "surveying"),
      tag: "MSTC",
    },
  ],
  "mstc-route-curves": [
    {
      title: "Simple, Compound & Reversed Horizontal Curves",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "horizontal curve"),
      tag: "MSTC",
    },
    {
      title: "Vertical Parabolic Curves & Earthwork Volumes",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "vertical curve"),
      tag: "MSTC",
    },
  ],
  "mstc-transportation": [
    {
      title: "Highway & Transportation Engineering (SSD, Superelevation, Traffic)",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "transportation"),
      tag: "MSTC",
    },
    {
      title: "MSTE Highway & Traffic Engineering Terminologies",
      channelName: "VJ Villafuerte",
      channelHandle: "@vjvillafuerte",
      url: channelSearch("@vjvillafuerte", "MSTE"),
      tag: "MSTC",
    },
  ],
  "mstc-construction-mgmt": [
    {
      title: "Construction Management, PERT/CPM & Quantity Takeoff",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "construction"),
      tag: "MSTC",
    },
    {
      title: "CE Board Exam Construction & Project Management Terms",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "construction"),
      tag: "MSTC",
    },
  ],

  // ===== HGE =====
  "hge-fluid-statics": [
    {
      title: "Hydrostatic Force on Plane & Curved Surfaces + Buoyancy",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "hydraulics"),
      tag: "HGE",
    },
    {
      title: "HPGE Buoyancy & Hydrostatics Board Problems",
      channelName: "VJ Villafuerte",
      channelHandle: "@vjvillafuerte",
      url: channelSearch("@vjvillafuerte", "HPGE"),
      tag: "HGE",
    },
  ],
  "hge-fluid-dynamics": [
    {
      title: "Bernoulli's Equation, Pipe Flow & Darcy-Weisbach",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "hydraulics pipe"),
      tag: "HGE",
    },
    {
      title: "Pumps, Orifices, Weirs & Pipe Networks",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "pipe flow"),
      tag: "HGE",
    },
  ],
  "hge-open-channel": [
    {
      title: "Open Channel Flow, Manning's Equation & Hydraulic Jump",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "open channel"),
      tag: "HGE",
    },
    {
      title: "Most Efficient Channel Sections & Specific Energy",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "open channel"),
      tag: "HGE",
    },
  ],
  "hge-soil-phase": [
    {
      title: "Soil Phase Relationships, Void Ratio & Unit Weights",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "geotechnical"),
      tag: "HGE",
    },
    {
      title: "Soil Classification (USCS/AASHTO) & Compaction",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "soil mechanics"),
      tag: "HGE",
    },
  ],
  "hge-seepage-stress": [
    {
      title: "Permeability, Darcy's Law, Seepage & Effective Stress",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "seepage"),
      tag: "HGE",
    },
    {
      title: "Effective Stress & Quick Sand Condition Review",
      channelName: "VJ Villafuerte",
      channelHandle: "@vjvillafuerte",
      url: channelSearch("@vjvillafuerte", "geotechnical"),
      tag: "HGE",
    },
  ],
  "hge-consolidation-shear": [
    {
      title: "Consolidation Settlement & Triaxial Shear Strength",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "consolidation"),
      tag: "HGE",
    },
    {
      title: "Geotechnical Shear Strength & Mohr-Coulomb",
      channelName: "Gillesania Engineering Videos",
      channelHandle: "@GillesaniaEngineeringVideos",
      url: channelSearch("@GillesaniaEngineeringVideos", "geotechnical"),
      tag: "HGE",
    },
  ],
  "hge-earth-bearing": [
    {
      title: "Rankine Lateral Earth Pressure & Terzaghi Bearing Capacity",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "bearing capacity"),
      tag: "HGE",
    },
    {
      title: "Retaining Walls & Shallow/Pile Foundation Design",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "foundation"),
      tag: "HGE",
    },
  ],

  // ===== PSAD =====
  "psad-mechanics": [
    {
      title: "Statics, Equilibrium, Friction & Moment of Inertia",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "statics"),
      tag: "PSAD",
    },
    {
      title: "Engineering Mechanics CE Board Exam Solutions",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "mechanics"),
      tag: "PSAD",
    },
  ],
  "psad-strength": [
    {
      title: "Strength of Materials: Axial, Torsion, Flexural & Mohr's Circle",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "strength of materials"),
      tag: "PSAD",
    },
    {
      title: "Combined Stresses & Column Buckling (PSAD)",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "mohr"),
      tag: "PSAD",
    },
  ],
  "psad-determinate": [
    {
      title: "Beam Deflection: Area-Moment & Conjugate Beam Methods",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "beam deflection"),
      tag: "PSAD",
    },
    {
      title: "Shear & Moment Diagrams, Trusses & Influence Lines",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "structural theory"),
      tag: "PSAD",
    },
  ],
  "psad-indeterminate": [
    {
      title: "Moment Distribution, Three-Moment & Slope Deflection",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "moment distribution"),
      tag: "PSAD",
    },
    {
      title: "Indeterminate Beams & Portal Method (PSAD)",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "indeterminate"),
      tag: "PSAD",
    },
  ],
  "psad-rc-design": [
    {
      title: "Reinforced Concrete Design (NSCP 2015) Beams, Slabs & Columns",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "reinforced concrete"),
      tag: "PSAD",
    },
    {
      title: "NSCP 2015 RC Beam & Shear Stirrup Design Tutorial",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "reinforced concrete"),
      tag: "PSAD",
    },
  ],
  "psad-steel-timber": [
    {
      title: "Structural Steel Design (LRFD/ASD) Tension, Compression & Bolts",
      channelName: "Engr. Jobert S. De La Cruz",
      channelHandle: "@EngrDeLaCruz",
      url: channelSearch("@EngrDeLaCruz", "steel design"),
      tag: "PSAD",
    },
    {
      title: "NSCP 2015 Steel & Timber Design Board Problems",
      channelName: "CE Box",
      channelHandle: "@CEBoxTutorial",
      url: channelSearch("@CEBoxTutorial", "steel design"),
      tag: "PSAD",
    },
  ],
};

export function getVideosForTopic(topicId: string): TopicVideoLink[] {
  return TOPIC_YOUTUBE_VIDEOS[topicId] || [];
}
