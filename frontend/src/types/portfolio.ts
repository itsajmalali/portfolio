export type SkillIcon =
  | "code"
  | "brain"
  | "chart"
  | "server"
  | "layout"
  | "database"
  | "wrench";

export type AccentColor = "blue" | "violet" | "cyan";

export type SkillCategory = {
  id: string;
  title: string;
  subtitle: string;
  icon: SkillIcon;
  accent: AccentColor;
  skills: string[];
};

export type ProjectMetric = {
  label: string;
  value: string;
  context?: string;
  accent?: AccentColor;
};

export type ArchitectureNode = {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: AccentColor;
};

export type ChartBar = {
  metric: string;
  singleStep: number;
  recursive: number;
  note: string;
};
