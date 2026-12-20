import { profile } from "./profile";

export const resumeData = {
  name: profile.name,
  title: profile.title,
  summary: profile.aboutLead,
  skills: profile.skillCategories,
  experience: profile.experience,
  education: profile.education,
  coursework: profile.coursework,
  availability: profile.availability,
  pdfLink: profile.resumePath,
};
