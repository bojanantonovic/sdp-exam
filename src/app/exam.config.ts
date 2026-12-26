import { ExamConfig } from './exam-config.model';

export const EXAM: ExamConfig = {
  badge: "SDP",
  badgeColor: "#a8441d",
  title: "SAFe DevOps Practitioner",
  questionCount: 45,
  timeLimitMinutes: 90,
  passMark: 0.73,
  formats: "multiple choice questions with one answer each",
  questionCounts: [15, 30, 45],
  timeLimits: [0, 30, 60, 90],
  tip: "Continuous Exploration is the largest domain: expect many questions on hypotheses, research and architecting for continuous delivery.",
  colophon: "Independent practice app, not affiliated with or endorsed by Scaled Agile, Inc. SAFe and Scaled Agile Framework are registered trademarks of Scaled Agile, Inc. Questions written for this app, based on the book series.",
};
