export type ProjectMetric = {
  label: string;
  value: string;
  context?: string;
  accent?: "blue" | "violet" | "cyan";
};

export type ArchitectureNode = {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: "blue" | "violet" | "cyan";
};

export type ChartBar = {
  metric: string;
  singleStep: number;
  recursive: number;
  note: string;
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  featured?: boolean;
  secondary?: boolean;
  tagline: string;
  description: string;
  role: string;
  status: string;
  stack: string[];
  githubUrl?: string;
  features: string[];
  metrics: ProjectMetric[];
  datasetNote?: {
    title: string;
    body: string;
  };
  chartData?: ChartBar[];
  architecture?: ArchitectureNode[];
  caseStudy: {
    problem: string;
    dataset: string;
    approach: string;
    modelSelection: string;
    results: string;
    deployment: string;
    limitationsAndNext: string[];
  };
};

export const projects: Project[] = [
  {
    slug: "stocksense-ai",
    title: "StockSense AI",
    category: "Featured • Time-Series ML System",
    featured: true,
    tagline:
      "End-to-end retail sales forecasting platform combining gradient-boosted ML, FastAPI serving, and an interactive Plotly dashboard.",
    description:
      "An end-to-end retail sales forecasting system that uses machine learning to predict future product demand. Features engineered lag and rolling-average time-series signals, REST API inference, and interactive analytics.",
    role: "ML Engineering & Full-Stack Architecture",
    status: "Open Source",
    stack: [
      "Python",
      "Scikit-learn",
      "Pandas",
      "NumPy",
      "FastAPI",
      "Streamlit",
      "Plotly",
    ],
    githubUrl: "https://github.com/itsajmalali/-stocksense-ai",
    features: [
      "Time-series forecasting pipeline",
      "Feature engineering for demand data",
      "Lag-based historical features",
      "Rolling average trend signals",
      "Machine learning model training",
      "Single-step & recursive evaluation",
      "FastAPI REST API integration",
      "Interactive Streamlit + Plotly dashboard",
    ],
    metrics: [
      {
        label: "Model",
        value: "HistGBR",
        context: "Gradient Boosting",
        accent: "violet",
      },
      {
        label: "MAE",
        value: "6.33",
        context: "Standard evaluation",
        accent: "blue",
      },
      {
        label: "RMSE",
        value: "8.23",
        context: "Standard evaluation",
        accent: "cyan",
      },
      {
        label: "Recursive MAE",
        value: "7.53",
        context: "Multi-step forecast",
        accent: "blue",
      },
      {
        label: "Recursive RMSE",
        value: "9.8",
        context: "Multi-step forecast",
        accent: "violet",
      },
    ],
    chartData: [
      {
        metric: "MAE",
        singleStep: 6.33,
        recursive: 7.53,
        note: "Mean Absolute Error (lower is better)",
      },
      {
        metric: "RMSE",
        singleStep: 8.23,
        recursive: 9.8,
        note: "Root Mean Squared Error (lower is better)",
      },
    ],
    architecture: [
      {
        id: "data",
        step: "01",
        title: "Historical Sales Data",
        subtitle: "Time-series ingestion",
        detail: "Chronologically ordered product demand records prepared for supervised forecasting.",
        accent: "blue",
      },
      {
        id: "features",
        step: "02",
        title: "Feature Engineering",
        subtitle: "Pandas & NumPy",
        detail: "Constructs lag-based features and rolling averages to capture momentum, recent demand, and local trends.",
        accent: "cyan",
      },
      {
        id: "model",
        step: "03",
        title: "ML Model Engine",
        subtitle: "Scikit-learn HistGBR",
        detail: "Scikit-learn HistGradientBoostingRegressor trained and evaluated across both standard and recursive horizons.",
        accent: "violet",
      },
      {
        id: "api",
        step: "04",
        title: "FastAPI Service",
        subtitle: "REST inference layer",
        detail: "Decouples the trained forecasting model behind structured REST API endpoints for clean integration.",
        accent: "blue",
      },
      {
        id: "dashboard",
        step: "05",
        title: "Analytics Dashboard",
        subtitle: "Streamlit & Plotly",
        detail: "Interactive visualization workspace enabling users to inspect historical demand and generated forecasts.",
        accent: "cyan",
      },
    ],
    caseStudy: {
      problem:
        "Retail demand planning depends on accurately anticipating future product sales. Relying on raw averages or guesswork leads to either costly overstocking or lost sales from stockouts. StockSense AI addresses this by turning historical sales patterns into structured, reproducible machine learning forecasts served through a usable application.",
      dataset:
        "The pipeline ingests chronological retail product sales data processed with Pandas and NumPy. Time ordering is preserved throughout preprocessing so future information never leaks into past feature rows.",
      approach:
        "Instead of feeding raw dates directly into a regressor, the demand forecasting problem is framed as a supervised tabular regression task using lag-based features (capturing prior period demand) and rolling averages (smoothing short-term noise and surfacing local trend direction).",
      modelSelection:
        "HistGradientBoostingRegressor from Scikit-learn was selected for its strong performance on structured nonlinear features, fast histogram-based training, and low overhead for serving via a Python API. Both standard single-step evaluation and recursive multi-step forecasting were measured to understand how prediction error compounds over a forecast horizon.",
      results:
        "In standard evaluation, HistGradientBoostingRegressor achieved an MAE of 6.33 and an RMSE of 8.23. Under more realistic recursive multi-step forecasting — where prior predictions feed back into lag features — error naturally increased moderately to MAE 7.53 and RMSE 9.8, demonstrating stable error propagation rather than runaway drift.",
      deployment:
        "The architecture cleanly separates ML inference from presentation: the trained model is exposed through a FastAPI REST API, while a Streamlit frontend powered by Plotly renders interactive demand analytics and forecast charts.",
      limitationsAndNext: [
        "Recursive multi-step forecasting accumulates error over longer horizons (MAE shifts from 6.33 to 7.53), making horizon monitoring essential.",
        "Future iterations can incorporate exogenous retail signals such as promotions, holidays, or pricing changes where available in data.",
        "Adding automated drift tracking and periodic retraining pipelines would further harden production readiness.",
      ],
    },
  },
  {
    slug: "student-performance-predictor",
    title: "Student Performance Predictor",
    category: "Applied ML • Regression Prototype",
    featured: true,
    tagline:
      "A regression workflow modeling how study habits and academic factors correlate with student academic performance.",
    description:
      "A machine learning project that predicts student academic performance using study habits and academic factors. Built as a transparent, reproducible modeling experiment using Python, Pandas, and Scikit-learn.",
    role: "Data Preparation & ML Modeling",
    status: "Experimental Prototype",
    stack: ["Python", "Pandas", "Scikit-learn"],
    features: [
      "Tabular data loading and preprocessing with Pandas",
      "Supervised regression modeling in Scikit-learn",
      "Quantitative error evaluation (MAE, RMSE, R²)",
      "Transparent documentation of dataset size constraints",
    ],
    metrics: [
      {
        label: "MAE",
        value: "0.83",
        context: "20-record experiment",
        accent: "blue",
      },
      {
        label: "RMSE",
        value: "0.95",
        context: "20-record experiment",
        accent: "cyan",
      },
      {
        label: "R²",
        value: "0.96",
        context: "20-record experiment",
        accent: "violet",
      },
    ],
    datasetNote: {
      title: "Small Experimental Dataset (20 Records)",
      body: "The initial dataset contains only 20 records. These metrics reflect an early experimental workflow rather than a production-validated generalizable model. Collecting a larger, diverse dataset and applying cross-validation is essential before drawing real-world conclusions.",
    },
    caseStudy: {
      problem:
        "Understanding how measurable study habits and academic factors relate to student outcomes is a classic applied regression problem. The goal of this project was to practice building a clean, end-to-end supervised ML pipeline from tabular inputs to quantitative evaluation.",
      dataset:
        "The initial experimental dataset contains only 20 records capturing study habits and academic factors. Because 20 rows is very small for machine learning, every metric reported here must be interpreted strictly as an early exploratory result with high variance potential.",
      approach:
        "Input records are cleaned and structured in Pandas before splitting and fitting a Scikit-learn regression workflow. Evaluation focuses on complementary regression metrics — MAE for average absolute error magnitude, RMSE to penalize larger misses, and R² for explained variance on the test slice.",
      modelSelection:
        "Lightweight Scikit-learn regression modeling was used to keep the experiment interpretable and appropriate for a small tabular dataset without introducing unnecessary model complexity.",
      results:
        "On the initial 20-record experimental dataset, the model recorded MAE: 0.83, RMSE: 0.95, and R²: 0.96. While numerically strong on this small sample, high R² on a 20-row dataset is easily influenced by sample size and low noise, and is explicitly framed here as a prototype benchmark rather than proof of generalization.",
      deployment:
        "Currently maintained as a Python modeling project using Pandas and Scikit-learn. No live deployment or public repository link is invented or listed here.",
      limitationsAndNext: [
        "Only 20 records are present in the initial dataset, which limits statistical reliability and generalization.",
        "Expanding the dataset and evaluating with k-fold cross-validation would provide a realistic estimate of out-of-sample error.",
        "Checking residual plots and feature sensitivity on larger data would help verify that relationships are meaningful rather than overfit.",
      ],
    },
  },
  {
    slug: "portfolio-website",
    title: "AI/ML Portfolio Platform",
    category: "Frontend Engineering • Design System",
    secondary: true,
    tagline:
      "This portfolio website — redesigned from a multi-page light canvas into a dark-first, recruiter-friendly AI engineering showcase.",
    description:
      "Designed and engineered with React, TypeScript, Vite, Tailwind CSS, and Framer Motion, featuring a custom HTML5 neural network canvas, StockSense AI architecture diagram, benchmark visualizations, and full reduced-motion accessibility.",
    role: "UI/UX Design & Frontend Engineering",
    status: "Open Source",
    stack: ["React.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Vite"],
    githubUrl: "https://github.com/itsajmalali/portfolio",
    features: [
      "Dark-first AI engineering design system",
      "Custom DPR-aware HTML5 neural network canvas",
      "Interactive SVG architecture & benchmark charts",
      "Full keyboard navigation & reduced-motion support",
    ],
    metrics: [
      {
        label: "Stack",
        value: "React + TS",
        context: "Vite & Tailwind CSS",
        accent: "blue",
      },
      {
        label: "Motion",
        value: "Reduced-Safe",
        context: "Respects OS preferences",
        accent: "cyan",
      },
    ],
    caseStudy: {
      problem:
        "The original portfolio was oriented around an early frontend aesthetic with placeholder links and light-mode subpages that did not reflect an applied AI/ML engineering direction.",
      dataset:
        "Structured portfolio content stored in typed TypeScript data modules (`profile.ts` and `projects.ts`) using only verified skills, experience, metrics, and links.",
      approach:
        "Rebuilt into a dark-first, bento-grid design system with glassmorphic surfaces, subtle electric blue/violet/cyan accents, scroll-spy sticky navigation, dedicated case study pages, and a lightweight canvas neural network hero visual.",
      modelSelection:
        "No external charting or heavy 3D libraries were added; bespoke responsive SVG components handle the architecture diagram and metric comparison chart to keep bundle size lean.",
      results:
        "A cohesive, responsive, accessible portfolio that puts verified ML projects and engineering clarity front and center for international internship applications.",
      deployment:
        "Static production build generated by Vite (`tsc -b && vite build`), ready to host on any modern static platform.",
      limitationsAndNext: [
        "LinkedIn URL can be added directly inside `src/data/profile.ts` once ready.",
        "Replace `public/resume.pdf` anytime with an updated custom PDF resume.",
      ],
    },
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const primaryFeaturedProject = projects[0];
export const secondaryProjects = projects.filter((p) => p.secondary);
