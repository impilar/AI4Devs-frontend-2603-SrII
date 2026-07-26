import API_BASE_URL from './apiConfig';

export type InterviewStep = {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
};

export type PositionInterviewFlow = {
  positionName: string;
  interviewSteps: InterviewStep[];
};

export type PositionCandidate = {
  id: number;
  applicationId: number;
  fullName: string;
  currentInterviewStep: string;
  averageScore: number;
};

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data.message || data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getInterviewFlowByPosition(
  positionId: number
): Promise<PositionInterviewFlow> {
  const res = await fetch(`${API_BASE_URL}/position/${positionId}/interviewflow`);

  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Error al obtener el proceso de entrevistas')
    );
  }

  const data = await res.json();
  // Backend responde { interviewFlow: { positionName, interviewFlow: { interviewSteps } } }
  const payload = data.interviewFlow ?? data;
  const positionName: string = payload.positionName ?? '';
  const steps: InterviewStep[] =
    payload.interviewFlow?.interviewSteps ?? payload.interviewSteps ?? [];

  return {
    positionName,
    interviewSteps: [...steps].sort((a, b) => a.orderIndex - b.orderIndex),
  };
}

export async function getCandidatesByPosition(
  positionId: number
): Promise<PositionCandidate[]> {
  const res = await fetch(`${API_BASE_URL}/position/${positionId}/candidates`);

  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Error al obtener los candidatos de la posición')
    );
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}
