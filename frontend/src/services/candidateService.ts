import API_BASE_URL from './apiConfig';

export type UpdateCandidateStagePayload = {
  applicationId: number | string;
  currentInterviewStep: number | string;
};

export type UpdateCandidateStageResponse = {
  message: string;
  data: {
    id: number;
    positionId: number;
    candidateId: number;
    applicationDate: string;
    currentInterviewStep: number;
    notes: string | null;
    interviews: unknown[];
  };
};

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data.message || data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function updateCandidateStage(
  candidateId: number,
  payload: UpdateCandidateStagePayload
): Promise<UpdateCandidateStageResponse> {
  const res = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      applicationId: String(payload.applicationId),
      currentInterviewStep: String(payload.currentInterviewStep),
    }),
  });

  if (res.status === 200) {
    return res.json();
  }

  if (res.status === 400) {
    throw new Error(await parseErrorMessage(res, 'Datos inválidos al actualizar la fase'));
  }

  if (res.status === 404) {
    throw new Error(await parseErrorMessage(res, 'Candidato o aplicación no encontrados'));
  }

  if (res.status === 500) {
    throw new Error('Error interno del servidor');
  }

  throw new Error(await parseErrorMessage(res, 'Error al actualizar la fase del candidato'));
}

export async function uploadCV(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Error al subir el archivo'));
  }

  return res.json();
}

export async function sendCandidateData(candidateData: unknown) {
  const res = await fetch(`${API_BASE_URL}/candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData),
  });

  if (res.status === 201) {
    return res.json();
  }

  if (res.status === 400) {
    throw new Error(await parseErrorMessage(res, 'Datos inválidos'));
  }

  if (res.status === 500) {
    throw new Error('Error interno del servidor');
  }

  throw new Error(await parseErrorMessage(res, 'Error al enviar datos del candidato'));
}
