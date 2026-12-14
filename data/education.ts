/**
 * EDUCATION — entries with `placeholder: true` render with a visible
 * "To fill" tag. Replace the text and remove the flag.
 */

export interface EducationItem {
  qualification: string;
  institution: string;
  period: string;
  detail?: string;
  coursework?: string[];
  placeholder?: boolean;
}

export const education: EducationItem[] = [
  {
    qualification: "B.Tech, Computer Science & Engineering (AI & ML)",
    institution: "Narula Institute of Technology, Kolkata",
    period: "2025 – 2029",
    detail: "Currently in 2nd year.",
  },
  {
    qualification: "Class XII & Class X",
    institution: "Nava Nalanda High School",
    period: "Until 2025",
  },
];

/** Current education line shown in the About section. */
export const currentEducation = {
  text: "B.Tech CSE (AI & ML), 2nd year · Narula Institute of Technology",
  placeholder: false,
};
