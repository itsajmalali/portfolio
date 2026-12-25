import shutil
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models import (
    AboutContent,
    Certification,
    Education,
    Experience,
    HeroContent,
    PersonalProfile,
    Project,
    ProjectMetric,
    ProjectTechnology,
    ResumeVersion,
    Skill,
    SkillCategory,
    SocialLink,
    WebsiteSettings,
)
from app.services.uploads import ensure_upload_dirs
from app.core.config import get_settings

PORTFOLIO_FRONTEND_PUBLIC = Path(__file__).resolve().parents[3] / "frontend" / "public"


def seed_database(db: Session) -> dict[str, int]:
    """
    Idempotently seed the database with existing verified portfolio content.
    Never overwrites existing records if re-run.
    """
    if get_settings().is_production:
        raise RuntimeError("Seed data is prohibited in production environments.")

    counts: dict[str, int] = {}

    # 1. Personal Profile
    if not db.scalar(select(PersonalProfile.id).limit(1)):
        db.add(
            PersonalProfile(
                full_name="Ajmal Panthalan",
                short_name="Ajmal",
                professional_title="AI/ML Developer & Software Engineer",
                introduction=(
                    "Building intelligent systems, predictive models, and AI-powered software "
                    "that solve real-world problems."
                ),
                location="Kerala, India",
                email="itsajmalali@gmail.com",
                phone=None,
                availability_status="Open to AI/ML & Software Engineering Internships",
                availability_short="Available for internships",
                portrait_url="/profile1.jpeg",
                portrait_fallback_url="/profile.jpeg",
            )
        )
        counts["personal_profile"] = 1

    # 2. Hero Content
    if not db.scalar(select(HeroContent.id).limit(1)):
        db.add(
            HeroContent(
                heading="Ajmal Panthalan",
                subtitle="AI/ML Developer & Software Engineer",
                description=(
                    "Building intelligent systems, predictive models, and AI-powered software "
                    "that solve real-world problems."
                ),
                profile_image_url="/profile1.jpeg",
                availability_indicator="Available for internships",
                show_availability=True,
                primary_cta_label="View Projects",
                primary_cta_href="#projects",
                secondary_cta_label="Download Resume",
                secondary_cta_href="/api/public/resume/download",
                tertiary_cta_label="Contact Me",
                tertiary_cta_href="#contact",
                publish_status="published",
            )
        )
        counts["hero_content"] = 1

    # 3. About Content
    if not db.scalar(select(AboutContent.id).limit(1)):
        db.add(
            AboutContent(
                eyebrow="About",
                section_title="Engineering at the intersection of ML & software",
                section_description=(
                    "Combining computer science fundamentals, practical full-stack experience, "
                    "and honest applied machine learning."
                ),
                lead_text=(
                    "I am a Computer Science and Engineering undergraduate (graduating in 2027) "
                    "focused on turning machine learning models into reliable, usable software systems."
                ),
                body_paragraphs=[
                    "My academic foundation in computer science introduced me to algorithms, data structures, and systems thinking, while my curiosity pulled me toward Artificial Intelligence, Machine Learning, and Deep Learning.",
                    "During my internship as a Software Developer & QA Intern at Aakam360, I gained hands-on experience across the full development lifecycle — building responsive React.js interfaces, integrating Node.js/Express.js APIs with MySQL, and validating application quality through structured testing and debugging.",
                    "Today, I focus on applied AI/ML engineering: preparing time-series and tabular datasets, training and evaluating models honestly, serving predictions through clean APIs like FastAPI, and building interactive interfaces that help people understand what a model actually predicts.",
                ],
                pillars=[
                    {
                        "label": "Applied ML",
                        "detail": "Feature engineering, honest validation, and interpretable model selection over hype.",
                    },
                    {
                        "label": "Forecasting",
                        "detail": "Lag-based and rolling-window pipelines designed for real-world demand prediction.",
                    },
                    {
                        "label": "ML-to-Product",
                        "detail": "Bridging trained Scikit-learn models to FastAPI endpoints and interactive dashboards.",
                    },
                    {
                        "label": "Full-Stack Craft",
                        "detail": "Clean React.js frontends, REST API integration, and QA-minded software engineering.",
                    },
                ],
                career_interests=[
                    "Artificial Intelligence",
                    "Machine Learning",
                    "Deep Learning",
                    "Applied Machine Learning",
                    "Time Series Forecasting",
                    "Data Science",
                    "ML Model Deployment",
                    "AI-Powered Software Products",
                ],
                degree_badge_label="B.E. CSE '27",
                # Preserves the latest label from commit 9fb07bb; editable in Admin CMS.
                internship_badge_label="Cyber Square",
                publish_status="published",
            )
        )
        counts["about_content"] = 1

    # 4. Social Links
    if not db.scalar(select(SocialLink.id).limit(1)):
        db.add_all(
            [
                SocialLink(
                    platform="GitHub",
                    label="github.com/itsajmalali",
                    handle="itsajmalali",
                    url="https://github.com/itsajmalali",
                    icon="github",
                    display_order=0,
                    is_visible=True,
                    publish_status="published",
                ),
                SocialLink(
                    platform="Email",
                    label="itsajmalali@gmail.com",
                    handle="itsajmalali@gmail.com",
                    url="mailto:itsajmalali@gmail.com",
                    icon="mail",
                    display_order=1,
                    is_visible=True,
                    publish_status="published",
                ),
            ]
        )
        counts["social_links"] = 2

    # 5. Website Settings
    if not db.scalar(select(WebsiteSettings.id).limit(1)):
        db.add(
            WebsiteSettings(
                site_title="Ajmal Panthalan — AI/ML Developer & Software Engineer",
                seo_description=(
                    "Portfolio of Ajmal Panthalan, an AI/ML Developer and Software Engineer from Kerala, India "
                    "specializing in applied machine learning, time-series forecasting, Python, FastAPI, and full-stack web engineering."
                ),
                favicon_url="/favicon.svg",
                og_image_url="/profile1.jpeg",
                section_visibility={
                    "hero": True,
                    "about": True,
                    "skills": True,
                    "projects": True,
                    "experience": True,
                    "education": True,
                    "contact": True,
                },
                section_order=[
                    "hero",
                    "about",
                    "skills",
                    "projects",
                    "experience",
                    "education",
                    "contact",
                ],
                footer_text="Built with React, TypeScript, Tailwind CSS & FastAPI",
                internship_availability_enabled=True,
            )
        )
        counts["website_settings"] = 1

    # 6. Skill Categories & Skills
    skill_data = [
        (
            "Programming Languages",
            "languages",
            "Core languages for ML & engineering",
            "code",
            "blue",
            ["Python", "Java", "SQL", "JavaScript"],
        ),
        (
            "Machine Learning",
            "ml",
            "Modeling, validation & forecasting",
            "brain",
            "violet",
            [
                "Scikit-learn",
                "Time Series Forecasting",
                "Feature Engineering",
                "Regression Modeling",
                "Model Evaluation",
            ],
        ),
        (
            "Data Science",
            "data-science",
            "Data wrangling & visualization",
            "chart",
            "cyan",
            ["Pandas", "NumPy", "Plotly", "Streamlit"],
        ),
        (
            "Backend & APIs",
            "backend",
            "Model serving & web services",
            "server",
            "blue",
            ["FastAPI", "Node.js", "Express.js", "REST APIs"],
        ),
        (
            "Frontend Development",
            "frontend",
            "Responsive product interfaces",
            "layout",
            "violet",
            ["React.js", "Responsive UI"],
        ),
        (
            "Databases",
            "databases",
            "Relational data storage",
            "database",
            "cyan",
            ["MySQL", "SQL"],
        ),
        (
            "Development Tools",
            "tools",
            "Version control & QA workflow",
            "wrench",
            "blue",
            ["Git", "GitHub", "Software Testing", "Debugging"],
        ),
    ]
    cat_added = 0
    skill_added = 0
    for idx, (name, slug, subtitle, icon, accent, skills_list) in enumerate(skill_data):
        category = db.scalar(select(SkillCategory).where(SkillCategory.slug == slug))
        if not category:
            category = SkillCategory(
                name=name,
                slug=slug,
                subtitle=subtitle,
                icon=icon,
                accent=accent,
                display_order=idx,
                is_visible=True,
                publish_status="published",
            )
            db.add(category)
            db.flush()
            cat_added += 1

        existing_names = {
            s_name
            for s_name in db.scalars(
                select(Skill.name).where(Skill.category_id == category.id)
            ).all()
        }
        for s_idx, skill_name in enumerate(skills_list):
            if skill_name not in existing_names:
                db.add(
                    Skill(
                        category_id=category.id,
                        name=skill_name,
                        display_order=s_idx,
                        is_visible=True,
                        publish_status="published",
                    )
                )
                skill_added += 1
    if cat_added:
        counts["skill_categories"] = cat_added
    if skill_added:
        counts["skills"] = skill_added

    # 7. Projects
    project_records = [
        {
            "slug": "stocksense-ai",
            "title": "StockSense AI",
            "category": "Featured • Time-Series ML System",
            "project_type": "ai_ml",
            "tagline": (
                "End-to-end retail sales forecasting platform combining gradient-boosted ML, "
                "FastAPI serving, and an interactive Plotly dashboard."
            ),
            "short_description": (
                "An end-to-end retail sales forecasting system that uses machine learning to predict "
                "future product demand. Features engineered lag and rolling-average time-series signals, "
                "REST API inference, and interactive analytics."
            ),
            "detailed_description": (
                "Retail demand planning depends on accurately anticipating future product sales. Relying on raw averages "
                "or guesswork leads to either costly overstocking or lost sales from stockouts. StockSense AI addresses "
                "this by turning historical sales patterns into structured, reproducible machine learning forecasts served "
                "through a usable application."
            ),
            "role": "ML Engineering & Full-Stack Architecture",
            "status_label": "Open Source",
            "github_url": "https://github.com/itsajmalali/-stocksense-ai",
            "live_demo_url": None,
            "model_name": "HistGradientBoostingRegressor",
            "dataset_description": (
                "The pipeline ingests chronological retail product sales data processed with Pandas and NumPy. "
                "Time ordering is preserved throughout preprocessing so future information never leaks into past feature rows."
            ),
            "approach": (
                "Instead of feeding raw dates directly into a regressor, the demand forecasting problem is framed as a "
                "supervised tabular regression task using lag-based features (capturing prior period demand) and rolling "
                "averages (smoothing short-term noise and surfacing local trend direction)."
            ),
            "model_selection": (
                "HistGradientBoostingRegressor from Scikit-learn was selected for its strong performance on structured "
                "nonlinear features, fast histogram-based training, and low overhead for serving via a Python API. Both "
                "standard single-step evaluation and recursive multi-step forecasting were measured to understand how "
                "prediction error compounds over a forecast horizon."
            ),
            "challenges": (
                "Managing recursive multi-step error propagation where prior predictions feed back into lag features."
            ),
            "results": (
                "In standard evaluation, HistGradientBoostingRegressor achieved an MAE of 6.33 and an RMSE of 8.23. "
                "Under more realistic recursive multi-step forecasting — where prior predictions feed back into lag features — "
                "error naturally increased moderately to MAE 7.53 and RMSE 9.8, demonstrating stable error propagation rather than runaway drift."
            ),
            "deployment_notes": (
                "The architecture cleanly separates ML inference from presentation: the trained model is exposed through a "
                "FastAPI REST API, while a Streamlit frontend powered by Plotly renders interactive demand analytics and forecast charts."
            ),
            "features": [
                "Time-series forecasting pipeline",
                "Feature engineering for demand data",
                "Lag-based historical features",
                "Rolling average trend signals",
                "Machine learning model training",
                "Single-step & recursive evaluation",
                "FastAPI REST API integration",
                "Interactive Streamlit + Plotly dashboard",
            ],
            "limitations": [
                "Recursive multi-step forecasting accumulates error over longer horizons (MAE shifts from 6.33 to 7.53), making horizon monitoring essential.",
                "Future iterations can incorporate exogenous retail signals such as promotions, holidays, or pricing changes where available in data.",
                "Adding automated drift tracking and periodic retraining pipelines would further harden production readiness.",
            ],
            "chart_data": [
                {
                    "metric": "MAE",
                    "singleStep": 6.33,
                    "recursive": 7.53,
                    "note": "Mean Absolute Error (lower is better)",
                },
                {
                    "metric": "RMSE",
                    "singleStep": 8.23,
                    "recursive": 9.8,
                    "note": "Root Mean Squared Error (lower is better)",
                },
            ],
            "architecture_nodes": [
                {
                    "id": "data",
                    "step": "01",
                    "title": "Historical Sales Data",
                    "subtitle": "Time-series ingestion",
                    "detail": "Chronologically ordered product demand records prepared for supervised forecasting.",
                    "accent": "blue",
                },
                {
                    "id": "features",
                    "step": "02",
                    "title": "Feature Engineering",
                    "subtitle": "Pandas & NumPy",
                    "detail": "Constructs lag-based features and rolling averages to capture momentum, recent demand, and local trends.",
                    "accent": "cyan",
                },
                {
                    "id": "model",
                    "step": "03",
                    "title": "ML Model Engine",
                    "subtitle": "Scikit-learn HistGBR",
                    "detail": "Scikit-learn HistGradientBoostingRegressor trained and evaluated across both standard and recursive horizons.",
                    "accent": "violet",
                },
                {
                    "id": "api",
                    "step": "04",
                    "title": "FastAPI Service",
                    "subtitle": "REST inference layer",
                    "detail": "Decouples the trained forecasting model behind structured REST API endpoints for clean integration.",
                    "accent": "blue",
                },
                {
                    "id": "dashboard",
                    "step": "05",
                    "title": "Analytics Dashboard",
                    "subtitle": "Streamlit & Plotly",
                    "detail": "Interactive visualization workspace enabling users to inspect historical demand and generated forecasts.",
                    "accent": "cyan",
                },
            ],
            "technologies": [
                "Python",
                "Scikit-learn",
                "Pandas",
                "NumPy",
                "FastAPI",
                "Streamlit",
                "Plotly",
            ],
            "metrics": [
                {"label": "Model", "value": "HistGBR", "context": "Gradient Boosting", "accent": "violet"},
                {"label": "MAE", "value": "6.33", "context": "Standard evaluation", "accent": "blue"},
                {"label": "RMSE", "value": "8.23", "context": "Standard evaluation", "accent": "cyan"},
                {"label": "Recursive MAE", "value": "7.53", "context": "Multi-step forecast", "accent": "blue"},
                {"label": "Recursive RMSE", "value": "9.8", "context": "Multi-step forecast", "accent": "violet"},
            ],
            "is_featured": True,
            "is_secondary": False,
            "display_order": 0,
        },
        {
            "slug": "student-performance-predictor",
            "title": "Student Performance Predictor",
            "category": "Applied ML • Regression Prototype",
            "project_type": "ai_ml",
            "tagline": (
                "A regression workflow modeling how study habits and academic factors correlate with student academic performance."
            ),
            "short_description": (
                "A machine learning project that predicts student academic performance using study habits and academic factors. "
                "Built as a transparent, reproducible modeling experiment using Python, Pandas, and Scikit-learn."
            ),
            "detailed_description": (
                "Understanding how measurable study habits and academic factors relate to student outcomes is a classic "
                "applied regression problem. The goal of this project was to practice building a clean, end-to-end "
                "supervised ML pipeline from tabular inputs to quantitative evaluation."
            ),
            "role": "Data Preparation & ML Modeling",
            "status_label": "Experimental Prototype",
            "github_url": None,
            "live_demo_url": None,
            "model_name": "Scikit-learn Regression Model",
            "dataset_description": (
                "The initial experimental dataset contains only 20 records capturing study habits and academic factors. "
                "Because 20 rows is very small for machine learning, every metric reported here must be interpreted strictly "
                "as an early exploratory result with high variance potential."
            ),
            "dataset_note_title": "Small Experimental Dataset (20 Records)",
            "dataset_note_body": (
                "The initial dataset contains only 20 records. These metrics reflect an early experimental workflow rather than "
                "a production-validated generalizable model. Collecting a larger, diverse dataset and applying cross-validation "
                "is essential before drawing real-world conclusions."
            ),
            "approach": (
                "Input records are cleaned and structured in Pandas before splitting and fitting a Scikit-learn regression workflow. "
                "Evaluation focuses on complementary regression metrics — MAE for average absolute error magnitude, RMSE to penalize "
                "larger misses, and R² for explained variance on the test slice."
            ),
            "model_selection": (
                "Lightweight Scikit-learn regression modeling was used to keep the experiment interpretable and appropriate for "
                "a small tabular dataset without introducing unnecessary model complexity."
            ),
            "challenges": "Preventing over-interpretation of strong metrics on a very small 20-row sample.",
            "results": (
                "On the initial 20-record experimental dataset, the model recorded MAE: 0.83, RMSE: 0.95, and R²: 0.96. "
                "While numerically strong on this small sample, high R² on a 20-row dataset is easily influenced by sample size "
                "and low noise, and is explicitly framed here as a prototype benchmark rather than proof of generalization."
            ),
            "deployment_notes": (
                "Currently maintained as a Python modeling project using Pandas and Scikit-learn. No live deployment or public "
                "repository link is invented or listed here."
            ),
            "features": [
                "Tabular data loading and preprocessing with Pandas",
                "Supervised regression modeling in Scikit-learn",
                "Quantitative error evaluation (MAE, RMSE, R²)",
                "Transparent documentation of dataset size constraints",
            ],
            "limitations": [
                "Only 20 records are present in the initial dataset, which limits statistical reliability and generalization.",
                "Expanding the dataset and evaluating with k-fold cross-validation would provide a realistic estimate of out-of-sample error.",
                "Checking residual plots and feature sensitivity on larger data would help verify that relationships are meaningful rather than overfit.",
            ],
            "chart_data": [],
            "architecture_nodes": [],
            "technologies": ["Python", "Pandas", "Scikit-learn"],
            "metrics": [
                {"label": "MAE", "value": "0.83", "context": "20-record experiment", "accent": "blue"},
                {"label": "RMSE", "value": "0.95", "context": "20-record experiment", "accent": "cyan"},
                {"label": "R²", "value": "0.96", "context": "20-record experiment", "accent": "violet"},
            ],
            "is_featured": True,
            "is_secondary": False,
            "display_order": 1,
        },
        {
            "slug": "portfolio-website",
            "title": "AI/ML Portfolio Platform",
            "category": "Frontend Engineering • Design System",
            "project_type": "software",
            "tagline": (
                "This portfolio website — redesigned from a multi-page light canvas into a dark-first, recruiter-friendly AI engineering showcase."
            ),
            "short_description": (
                "Designed and engineered with React, TypeScript, Vite, Tailwind CSS, and Framer Motion, featuring a custom HTML5 "
                "neural network canvas, StockSense AI architecture diagram, benchmark visualizations, and full reduced-motion accessibility."
            ),
            "detailed_description": (
                "The original portfolio was oriented around an early frontend aesthetic with placeholder links and light-mode subpages "
                "that did not reflect an applied AI/ML engineering direction."
            ),
            "role": "UI/UX Design & Frontend Engineering",
            "status_label": "Open Source",
            "github_url": "https://github.com/itsajmalali/portfolio",
            "live_demo_url": None,
            "model_name": None,
            "dataset_description": (
                "Now powered by PostgreSQL/SQLAlchemy via FastAPI with a private React/TypeScript Admin CMS."
            ),
            "approach": (
                "Rebuilt into a dark-first, bento-grid design system with glassmorphic surfaces, subtle electric blue/violet/cyan accents, "
                "scroll-spy sticky navigation, dedicated case study pages, and a lightweight canvas neural network hero visual."
            ),
            "model_selection": (
                "No external charting or heavy 3D libraries were added; bespoke responsive SVG components handle the architecture diagram "
                "and metric comparison chart to keep bundle size lean."
            ),
            "challenges": "Balancing visual polish with fast load times and strict reduced-motion accessibility.",
            "results": (
                "A cohesive, responsive, accessible portfolio that puts verified ML projects and engineering clarity front and center "
                "for international internship applications."
            ),
            "deployment_notes": (
                "Static production build generated by Vite (`tsc -b && vite build`) backed by a FastAPI + PostgreSQL CMS API."
            ),
            "features": [
                "Dark-first AI engineering design system",
                "Custom DPR-aware HTML5 neural network canvas",
                "Interactive SVG architecture & benchmark charts",
                "Full keyboard navigation & reduced-motion support",
            ],
            "limitations": [
                "LinkedIn URL can be added directly from the Admin CMS whenever ready.",
                "Upload updated resume PDF versions anytime through the Admin Resume Manager.",
            ],
            "chart_data": [],
            "architecture_nodes": [],
            "technologies": ["React.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Vite"],
            "metrics": [
                {"label": "Stack", "value": "React + TS", "context": "Vite & Tailwind CSS", "accent": "blue"},
                {"label": "Motion", "value": "Reduced-Safe", "context": "Respects OS preferences", "accent": "cyan"},
            ],
            "is_featured": False,
            "is_secondary": True,
            "display_order": 2,
        },
    ]

    projects_added = 0
    for rec in project_records:
        existing = db.scalar(select(Project).where(Project.slug == rec["slug"]))
        if existing:
            continue
        techs = rec.pop("technologies")
        mets = rec.pop("metrics")
        proj = Project(**rec, publish_status="published")
        db.add(proj)
        db.flush()
        for t_idx, tech in enumerate(techs):
            db.add(ProjectTechnology(project_id=proj.id, name=tech, display_order=t_idx))
        for m_idx, met in enumerate(mets):
            db.add(ProjectMetric(project_id=proj.id, display_order=m_idx, **met))
        projects_added += 1
    if projects_added:
        counts["projects"] = projects_added

    # 8. Experience
    if not db.scalar(select(Experience.id).limit(1)):
        db.add(
            Experience(
                company_name="Aakam360",
                job_title="Software Developer & QA Intern",
                employment_type="Internship",
                start_date=None,
                end_date=None,
                location=None,
                summary=(
                    "Contributed to full-stack web application development and software quality assurance "
                    "across React.js, Node.js, Express.js, and MySQL workflows."
                ),
                responsibilities=[
                    "Responsive web application development across desktop and mobile viewports.",
                    "React.js frontend development with reusable component patterns.",
                    "Backend and MySQL database integration using Node.js and Express.js.",
                    "REST API integration between frontend interfaces and server endpoints.",
                    "Software testing and structured defect reporting to maintain release quality.",
                    "Debugging issues and implementing iterative application improvements.",
                    "Collaboration within team-based software development workflows.",
                ],
                technologies=[
                    "React.js",
                    "Node.js",
                    "Express.js",
                    "MySQL",
                    "REST APIs",
                    "QA Testing",
                ],
                display_order=0,
                publish_status="published",
            )
        )
        counts["experiences"] = 1

    # 9. Education
    if not db.scalar(select(Education.id).limit(1)):
        db.add(
            Education(
                institution_name="",
                degree="B.E. Computer Science and Engineering",
                department="Computer Science and Engineering",
                start_year=None,
                graduation_year="Expected Graduation: 2027",
                grade_or_cgpa=None,
                status_label="In Progress",
                description=(
                    "Building strong foundations in core computer science concepts while specializing in "
                    "applied artificial intelligence, machine learning, time-series forecasting, and software "
                    "engineering through hands-on projects."
                ),
                relevant_coursework=["Compiler Design (NPTEL)"],
                display_order=0,
                publish_status="published",
            )
        )
        counts["educations"] = 1

    # 10. Certifications (NPTEL Compiler Design)
    if not db.scalar(select(Certification.id).limit(1)):
        db.add(
            Certification(
                title="Compiler Design",
                issuing_organization="NPTEL",
                issue_date=None,
                description=(
                    "Completed NPTEL coursework covering foundational compiler design principles, "
                    "lexical analysis, parsing, and translation concepts."
                ),
                status_label="Completed",
                display_order=0,
                publish_status="published",
            )
        )
        counts["certifications"] = 1

    # 11. Active Resume Version (copies existing frontend/public/resume.pdf if available)
    if not db.scalar(select(ResumeVersion.id).limit(1)):
        source_pdf = PORTFOLIO_FRONTEND_PUBLIC / "resume.pdf"
        if source_pdf.is_file():
            root = ensure_upload_dirs()
            storage_key = "resumes/initial-resume.pdf"
            dest = root / storage_key
            if not dest.exists():
                shutil.copy2(source_pdf, dest)
            size_bytes = dest.stat().st_size
            db.add(
                ResumeVersion(
                    version_label="Initial Portfolio Resume",
                    file_name="Ajmal-Panthalan-Resume.pdf",
                    storage_key=storage_key,
                    file_url=f"/uploads/{storage_key}",
                    file_size_bytes=size_bytes,
                    mime_type="application/pdf",
                    notes="Seeded from existing portfolio public/resume.pdf.",
                    is_active=True,
                )
            )
            counts["resume_versions"] = 1

    db.commit()
    return counts
