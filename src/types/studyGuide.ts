export interface StudyGuideSyllabusItem {
  id: string;
  title: string;
  subtopics?: string[];
}

export interface StudyGuideSyllabusGroup {
  id: string;
  title: string;
  items: StudyGuideSyllabusItem[];
}

export interface StudyGuideSyllabusSection {
  id: string;
  discipline: string;
  sourceReference: string;
  groups: StudyGuideSyllabusGroup[];
}

export interface ExamStudyGuide {
  examId: string;
  roleCode: string;
  notice: string;
  syllabus: StudyGuideSyllabusSection[];
}
