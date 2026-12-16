import type { ExamMetadata } from '../types/exam';

export interface ResourceAvailability {
  fileName: string | null;
  url: string | null;
  isConfigured: boolean;
  isAvailable: boolean;
}

export interface ExamDetailsPayload {
  metadata: ExamMetadata;
  basePath: string;
  questionFiles: {
    objective: ResourceAvailability;
    discursive: ResourceAvailability;
  };
  pdfFiles: {
    exam: ResourceAvailability;
    basicExam?: ResourceAvailability;
    answerKey: ResourceAvailability;
    notice: ResourceAvailability;
  };
}

async function checkJsonAvailability(
  basePath: string,
  fileName?: string | null
): Promise<ResourceAvailability> {
  if (!fileName) {
    return {
      fileName: null,
      url: null,
      isConfigured: false,
      isAvailable: false,
    };
  }

  const url = `${basePath}/${fileName}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { fileName, url, isConfigured: true, isAvailable: false };
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { fileName, url, isConfigured: true, isAvailable: false };
    }

    await response.json();
    return { fileName, url, isConfigured: true, isAvailable: true };
  } catch {
    return { fileName, url, isConfigured: true, isAvailable: false };
  }
}

async function checkPdfAvailability(
  basePath: string,
  fileName?: string | null
): Promise<ResourceAvailability> {
  if (!fileName) {
    return {
      fileName: null,
      url: null,
      isConfigured: false,
      isAvailable: false,
    };
  }

  const url = `${basePath}/${fileName}`;

  try {
    const response = await fetch(url, { method: 'HEAD' });
    if (!response.ok) {
      return { fileName, url, isConfigured: true, isAvailable: false };
    }

    const contentType = response.headers.get('content-type') ?? '';
    const isPdf = contentType.includes('application/pdf');
    return { fileName, url, isConfigured: true, isAvailable: isPdf };
  } catch {
    return { fileName, url, isConfigured: true, isAvailable: false };
  }
}

export async function fetchExamDetails(
  examId: string,
  catalogPath?: string
): Promise<ExamDetailsPayload> {
  const basePath = catalogPath ?? `/data/exams/${examId}`;
  const metadataUrl = `${basePath}/metadata.json`;

  const response = await fetch(metadataUrl);
  if (!response.ok) {
    throw new Error(
      `Não foi possível carregar os detalhes da prova (HTTP ${response.status}).`
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('Prova não encontrada ou arquivo metadata.json inválido.');
  }

  const metadata = (await response.json()) as ExamMetadata;

  if (!metadata || typeof metadata !== 'object' || !metadata.id) {
    throw new Error('O formato do arquivo metadata.json é inválido.');
  }

  const [objective, discursive, examPdf, basicExamPdf, answerKeyPdf, noticePdf] = await Promise.all([
    checkJsonAvailability(basePath, metadata.files?.objective),
    checkJsonAvailability(basePath, metadata.files?.discursive),
    checkPdfAvailability(basePath, metadata.sources?.examFile),
    checkPdfAvailability(basePath, metadata.sources?.basicExamFile),
    checkPdfAvailability(basePath, metadata.sources?.answerKeyFile),
    checkPdfAvailability(basePath, metadata.sources?.noticeFile),
  ]);

  return {
    metadata,
    basePath,
    questionFiles: {
      objective,
      discursive,
    },
    pdfFiles: {
      exam: examPdf,
      basicExam: basicExamPdf,
      answerKey: answerKeyPdf,
      notice: noticePdf,
    },
  };
}
