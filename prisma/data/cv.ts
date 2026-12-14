/**
 * Contenu extrait du CV fourni par Aminata DIANE (Aminata_DIANE_CV (7).pdf, reçu le 2026-12-13).
 * Source autorisée : document transmis par la propriétaire.
 * Exclus volontairement : numéro de téléphone et email (coordonnées privées, choix de l'email public à valider).
 * Rien n'est publié par l'import : brouillons / éléments masqués à valider dans le CMS.
 */

export type CvTechnology = { name: string; slug: string };

export const technologies: readonly CvTechnology[] = [
  { name: "React.js", slug: "react" },
  { name: "Vite", slug: "vite" },
  { name: "Laravel", slug: "laravel" },
  { name: "PostgreSQL", slug: "postgresql" },
  { name: "Tailwind CSS", slug: "tailwind-css" },
  { name: "Django", slug: "django" },
  { name: "PHP", slug: "php" },
  { name: "HTML5", slug: "html5" },
  { name: "CSS3", slug: "css3" },
  { name: "JavaScript", slug: "javascript" },
  { name: "Java", slug: "java" },
  { name: "Spring Boot", slug: "spring-boot" },
  { name: "MySQL", slug: "mysql" },
  { name: "Git / GitHub", slug: "git-github" },
  { name: "Apache", slug: "apache" },
  { name: "WordPress", slug: "wordpress" },
  { name: "UML", slug: "uml" },
  { name: "Python", slug: "python" },
];

type TechSlug = (typeof technologies)[number]["slug"];

/** Compétences telles que formulées dans le CV (niveaux indiqués par la propriétaire). */
export const skillGroups: ReadonlyArray<{
  name: string;
  skills: ReadonlyArray<{ name: string; tech?: TechSlug }>;
}> = [
  {
    name: "Développement web",
    skills: [
      { name: "PHP", tech: "php" },
      { name: "HTML5", tech: "html5" },
      { name: "CSS3", tech: "css3" },
      { name: "JavaScript", tech: "javascript" },
      { name: "React.js (débutante)", tech: "react" },
      { name: "Spring Boot (débutante)", tech: "spring-boot" },
      { name: "WordPress", tech: "wordpress" },
    ],
  },
  {
    name: "Bases de données",
    skills: [{ name: "SQL (MySQL)", tech: "mysql" }],
  },
  {
    name: "Langages",
    skills: [{ name: "Python (certifiée Cisco — Python Essentials)", tech: "python" }],
  },
  {
    name: "Outils et méthodes",
    skills: [
      { name: "Git / GitHub", tech: "git-github" },
      { name: "Apache", tech: "apache" },
      { name: "UML", tech: "uml" },
      { name: "Notions d'Agile / Kanban" },
    ],
  },
];

export const categories = [
  { name: "Stage", slug: "stage" },
  { name: "Projet académique", slug: "projet-academique" },
  { name: "Projet personnel", slug: "projet-personnel" },
] as const;

type CategorySlug = (typeof categories)[number]["slug"];

export type ProjectCover = { file: string; alt: string; width: number; height: number };

export type CvProject = {
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  role?: string;
  context?: string;
  demoUrl?: string;
  /** Projets principaux, présentés en détail sur l'accueil. */
  featured?: boolean;
  /** Capture de la démo en ligne, servie depuis public/projets/ (sans photo de personne). */
  cover?: ProjectCover;
  technologies: TechSlug[];
  /** Vide quand le CV ne précise pas la nature du projet (« Autres projets »). */
  categories: CategorySlug[];
};

export const projects: readonly CvProject[] = [
  {
    title: "Sunu Daara",
    slug: "sunu-daara",
    excerpt:
      "Plateforme de recensement, cartographie, gestion et suivi des talibés et daaras au Sénégal.",
    description:
      "Plateforme de recensement, cartographie, gestion et suivi des talibés et daaras au Sénégal. " +
      "Trois volets : site public, espace d'administration et application mobile (PWA).\n\n" +
      "Les trois volets sont déployés en ligne ; le lien de démo ouvre le site public.",
    context: "Projet de fin de cycle, Licence 3 en Génie Logiciel (ISI, Dakar).",
    demoUrl: "https://talibevoice-publicweb.vercel.app",
    cover: {
      file: "sunu-daara.jpg",
      alt: "Site public de Sunu Daara : section « Comment ça marche ? » en quatre étapes.",
      width: 1350,
      height: 540,
    },
    featured: true,
    technologies: ["react", "vite", "laravel", "postgresql"],
    categories: ["projet-academique"],
  },
  {
    title: "Plateforme RH",
    slug: "plateforme-rh",
    excerpt:
      "Gestion des ressources humaines : employés, congés, recrutement, formation et performance, avec accès par rôles.",
    description:
      "Application de gestion des ressources humaines couvrant les employés, les congés, le recrutement, " +
      "la formation et la performance, avec des accès par rôles.",
    context: "Projet personnel.",
    demoUrl: "https://rh-plateform-frontend.vercel.app",
    cover: {
      file: "plateforme-rh.jpg",
      alt: "Page carrières publique de la Plateforme RH.",
      width: 1350,
      height: 540,
    },
    featured: true,
    technologies: ["react", "laravel", "postgresql"],
    categories: ["projet-personnel"],
  },
  {
    title: "MoneyWise",
    slug: "moneywise",
    excerpt:
      "Application de gestion financière développée en équipe pendant le stage chez Volkeno.",
    description:
      "Application de gestion financière développée en groupe dans le cadre du stage de " +
      "développeuse web fullstack chez Volkeno.",
    role:
      "Développeuse web fullstack (stagiaire) au sein d'une équipe : conception d'interfaces " +
      "dynamiques, gestion des bases de données et intégration d'API.",
    featured: true,
    context: "Stage chez Volkeno, Dakar (09/2025 – 12/2025).",
    technologies: ["react", "postgresql", "tailwind-css"],
    categories: ["stage"],
  },
  {
    title: "EasyCompta",
    slug: "easycompta",
    excerpt: "Application de comptabilité simplifiée pour petites entreprises (en cours).",
    description:
      "Application de comptabilité simplifiée pour petites entreprises, développée en équipe " +
      "dans le cadre du stage chez Volkeno. Projet en cours.",
    role:
      "Développeuse web fullstack (stagiaire) au sein d'une équipe : conception d'interfaces " +
      "dynamiques, gestion des bases de données et intégration d'API.",
    featured: true,
    context: "Stage chez Volkeno, Dakar (09/2025 – 12/2025).",
    technologies: ["react", "tailwind-css", "postgresql", "django"],
    categories: ["stage"],
  },
  {
    title: "Red Product",
    slug: "red-product",
    excerpt: "Plateforme de location d'hôtels.",
    description:
      "Plateforme de location d'hôtels développée avec React.js, Tailwind CSS et Laravel.",
    featured: true,
    technologies: ["react", "tailwind-css", "laravel"],
    categories: [],
  },
  {
    title: "Gestion de stock d'une pharmacie",
    slug: "gestion-stock-pharmacie",
    excerpt: "Application de gestion de stock pour une pharmacie.",
    description: "Application de gestion de stock pour une pharmacie, développée en PHP.",
    technologies: ["php"],
    categories: [],
  },
  {
    title: "Gestion d'hôtel",
    slug: "gestion-hotel",
    excerpt: "Gestion des réservations, des clients et des chambres d'un hôtel.",
    description: "Application de gestion d'hôtel en Java : réservations, clients et chambres.",
    technologies: ["java"],
    categories: [],
  },
  {
    title: "Gestion de livres",
    slug: "gestion-livres",
    excerpt: "Application de gestion de livres développée avec Spring Boot.",
    description: "Application de gestion de livres développée avec Spring Boot, déployée en ligne.",
    demoUrl: "https://mini-projet-spring-boot.onrender.com",
    technologies: ["spring-boot"],
    categories: [],
  },
  {
    title: "SenEleva",
    slug: "seneleva",
    excerpt: "Site vitrine SenEleva.",
    description: "Site vitrine SenEleva, déployé en ligne.",
    demoUrl: "https://senelevanosproduits.netlify.app",
    cover: {
      file: "seneleva.jpg",
      alt: "Page d'accueil du site vitrine SenEleva, produits bio et naturels.",
      width: 1350,
      height: 600,
    },
    technologies: [],
    categories: [],
  },
  {
    title: "Site vitrine café gourmand",
    slug: "site-vitrine-cafe-gourmand",
    excerpt: "Site vitrine pour un café gourmand.",
    description: "Site vitrine pour un café gourmand, déployé en ligne.",
    demoUrl: "https://grand-squirrel-cdca62.netlify.app",
    cover: {
      file: "site-vitrine-cafe-gourmand.jpg",
      alt: "Page d'accueil du site vitrine du café gourmand.",
      width: 1350,
      height: 600,
    },
    technologies: [],
    categories: [],
  },
  {
    title: "Plateforme d'apprentissage en ligne",
    slug: "plateforme-apprentissage-en-ligne",
    excerpt: "Plateforme d'apprentissage en ligne.",
    description: "Plateforme d'apprentissage en ligne, déployée en ligne.",
    demoUrl: "https://monpremiersitedeployer.netlify.app",
    cover: {
      file: "plateforme-apprentissage-en-ligne.jpg",
      alt: "Section HTML de la plateforme d'apprentissage en ligne : cartes de cours illustrées.",
      width: 1350,
      height: 600,
    },
    technologies: [],
    categories: [],
  },
];

/** Dates au format AAAA-MM-JJ. Le CV donne mois/année (expérience) ou année seule (formation). */
export const experiences = [
  {
    organization: "Volkeno",
    role: "Développeuse Web Fullstack (Stagiaire)",
    location: "Dakar, Sénégal",
    startDate: "2025-09-01",
    endDate: "2025-12-31",
    description:
      "Participation à plusieurs projets web en équipe : MoneyWise (gestion financière) et EasyCompta " +
      "(comptabilité simplifiée pour petites entreprises). Contribution à la conception d'interfaces " +
      "dynamiques, à la gestion des bases de données et à l'intégration d'API.",
  },
] as const;

export const education = [
  {
    kind: "DEGREE",
    institution: "Institut Supérieur d'Informatique (ISI), Dakar",
    degree: "Licence 3",
    field: "Génie Logiciel",
    // Le CV indique « 2025 – 2026 » sans mois : 1er janvier par convention, à préciser.
    startDate: "2025-01-01",
    endDate: "2026-01-01",
    description: null,
  },
  {
    // Ajouté par Aminata le 2026-12-14 (absent du CV d'origine).
    kind: "DEGREE",
    institution: "Lycée Sambou Oumani Touré, Médina Sabakh (Kaolack)",
    degree: "Baccalauréat série S2",
    field: null,
    startDate: "2022-01-01",
    endDate: "2023-01-01",
    description: null,
  },
  {
    // Certification citée dans le CV ; année non communiquée (validé par Aminata le 2026-12-14).
    kind: "CERTIFICATION",
    institution: "Cisco Networking Academy",
    degree: "Python Essentials",
    field: null,
    startDate: null,
    endDate: null,
    description: null,
  },
] as const;

export const siteSettings = {
  displayName: "Aminata DIANE",
  // Accroche et disponibilité du Hero (modifiables dans le CMS, À propos).
  tagline:
    "Diplômée en Génie Logiciel (ISI, Dakar), je développe des applications web avec React, Laravel et PostgreSQL.",
  availability: "Disponible pour un stage ou une alternance en développement web",
  shortBio:
    "Jeune diplômée en Licence Génie Logiciel de l'Institut Supérieur d'Informatique (ISI, Dakar), " +
    "combinant rigueur académique et curiosité technique. Certifiée Python Essentials par la Cisco " +
    "Networking Academy, maîtrisant les bases de données SQL ainsi que les technologies web " +
    "(PHP, HTML, CSS, React). À la recherche d'un stage ou d'une alternance en développement web.\n\n" +
    "Langues : français (professionnel), wolof (langue maternelle), anglais (débutante).",
  // Coordonnées publiques validées par Aminata (2026-12-13).
  publicEmail: "aminatadiane175@gmail.com",
  publicPhone: "+221 77 992 92 09",
  location: "Dakar, Sénégal",
  // Liens professionnels fournis par Aminata (https uniquement, validés par parseSocialLinks).
  socialLinks: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/aminata-diane-57b4b8327/" },
    { label: "GitHub", url: "https://github.com/aminata-byte" },
  ],
  seoTitle: "Aminata DIANE — Développeuse Web Junior",
  seoDescription:
    "Portfolio d'Aminata DIANE, développeuse web junior diplômée en Génie Logiciel (ISI, Dakar) : projets, compétences et parcours.",
} as const;
