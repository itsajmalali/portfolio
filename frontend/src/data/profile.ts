export type SkillCategory = {
  id: string;
  title: string;
  subtitle: string;
  icon:
    | "code"
    | "brain"
    | "chart"
    | "server"
    | "layout"
    | "database"
    | "wrench";
  accent: "blue" | "violet" | "cyan";
  skills: string[];
};

export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  period?: string;
  location?: string;
  type: string;
  summary: string;
  responsibilities: string[];
  technologies: string[];
};

export type EducationItem = {
  degree: string;
  field?: string;
  graduation: string;
  status: string;
  description: string;
};

export type CourseworkItem = {
  title: string;
  provider: string;
  status: string;
  description: string;
};

export const profile = {
  name: "Ajmal Panthalan",
  shortName: "Ajmal",
  title: "AI/ML Developer & Software Engineer",
  heroSupporting:
    "Building intelligent systems, predictive models, and AI-powered software that solve real-world problems.",
  location: "Kerala, India",
  availability: "Open to AI/ML & Software Engineering Internships",
  availabilityShort: "Available for internships",
  email: "itsajmalali@gmail.com",
  github: "https://github.com/itsajmalali",
  githubHandle: "itsajmalali",
  // Add your verified LinkedIn profile URL here to display it across the site.
  linkedin: "",
  resumePath: "/resume.pdf",
  portrait: "/profile1.jpeg",
  portraitFallback: "/profile.jpeg",

  aboutLead:
    "I am a Computer Science and Engineering undergraduate (graduating in 2027) focused on turning machine learning models into reliable, usable software systems.",

  aboutParagraphs: [
    "My academic foundation in computer science introduced me to algorithms, data structures, and systems thinking, while my curiosity pulled me toward Artificial Intelligence, Machine Learning, and Deep Learning.",
    "During my internship as a Software Developer & QA Intern at Aakam360, I gained hands-on experience across the full development lifecycle — building responsive React.js interfaces, integrating Node.js/Express.js APIs with MySQL, and validating application quality through structured testing and debugging.",
    "Today, I focus on applied AI/ML engineering: preparing time-series and tabular datasets, training and evaluating models honestly, serving predictions through clean APIs like FastAPI, and building interactive interfaces that help people understand what a model actually predicts.",
  ],

  focusAreas: [
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Applied Machine Learning",
    "Time Series Forecasting",
    "Data Science",
    "ML Model Deployment",
    "AI-Powered Software Products",
  ],

  pillars: [
    {
      label: "Applied ML",
      detail:
        "Feature engineering, honest validation, and interpretable model selection over hype.",
    },
    {
      label: "Forecasting",
      detail:
        "Lag-based and rolling-window pipelines designed for real-world demand prediction.",
    },
    {
      label: "ML-to-Product",
      detail:
        "Bridging trained Scikit-learn models to FastAPI endpoints and interactive dashboards.",
    },
    {
      label: "Full-Stack Craft",
      detail:
        "Clean React.js frontends, REST API integration, and QA-minded software engineering.",
    },
  ],

  skillCategories: [
    {
      id: "languages",
      title: "Programming Languages",
      subtitle: "Core languages for ML & engineering",
      icon: "code",
      accent: "blue",
      skills: ["Python", "Java", "SQL", "JavaScript"],
    },
    {
      id: "ml",
      title: "Machine Learning",
      subtitle: "Modeling, validation & forecasting",
      icon: "brain",
      accent: "violet",
      skills: [
        "Scikit-learn",
        "Time Series Forecasting",
        "Feature Engineering",
        "Regression Modeling",
        "Model Evaluation",
      ],
    },
    {
      id: "data-science",
      title: "Data Science",
      subtitle: "Data wrangling & visualization",
      icon: "chart",
      accent: "cyan",
      skills: ["Pandas", "NumPy", "Plotly", "Streamlit"],
    },
    {
      id: "backend",
      title: "Backend & APIs",
      subtitle: "Model serving & web services",
      icon: "server",
      accent: "blue",
      skills: ["FastAPI", "Node.js", "Express.js", "REST APIs"],
    },
    {
      id: "frontend",
      title: "Frontend Development",
      subtitle: "Responsive product interfaces",
      icon: "layout",
      accent: "violet",
      skills: ["React.js", "Responsive UI"],
    },
    {
      id: "databases",
      title: "Databases",
      subtitle: "Relational data storage",
      icon: "database",
      accent: "cyan",
      skills: ["MySQL", "SQL"],
    },
    {
      id: "tools",
      title: "Development Tools",
      subtitle: "Version control & QA workflow",
      icon: "wrench",
      accent: "blue",
      skills: ["Git", "GitHub", "Software Testing", "Debugging"],
    },
  ] as SkillCategory[],

  experience: [
    {
      id: "aakam360",
      role: "Software Developer & QA Intern",
      company: "Aakam360",
      type: "Internship",
      summary:
        "Contributed to full-stack web application development and software quality assurance across React.js, Node.js, Express.js, and MySQL workflows.",
      responsibilities: [
        "Responsive web application development across desktop and mobile viewports.",
        "React.js frontend development with reusable component patterns.",
        "Backend and MySQL database integration using Node.js and Express.js.",
        "REST API integration between frontend interfaces and server endpoints.",
        "Software testing and structured defect reporting to maintain release quality.",
        "Debugging issues and implementing iterative application improvements.",
        "Collaboration within team-based software development workflows.",
      ],
      technologies: [
        "React.js",
        "Node.js",
        "Express.js",
        "MySQL",
        "REST APIs",
        "QA Testing",
      ],
    },
  ] as ExperienceItem[],

  education: [
    {
      degree: "B.E. Computer Science and Engineering",
      graduation: "Expected Graduation: 2027",
      status: "In Progress",
      description:
        "Building strong foundations in core computer science concepts while specializing in applied artificial intelligence, machine learning, time-series forecasting, and software engineering through hands-on projects.",
    },
  ] as EducationItem[],

  coursework: [
    {
      title: "Compiler Design",
      provider: "NPTEL",
      status: "Completed",
      description:
        "Completed NPTEL coursework covering foundational compiler design principles, lexical analysis, parsing, and translation concepts.",
    },
  ] as CourseworkItem[],
} as const;
