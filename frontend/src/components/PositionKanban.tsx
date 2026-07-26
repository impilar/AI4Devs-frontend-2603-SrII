import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Container, Spinner } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import { Link, useParams } from 'react-router-dom';
import KanbanBoard from './kanban/KanbanBoard';
import {
  getCandidatesByPosition,
  getInterviewFlowByPosition,
  InterviewStep,
  PositionCandidate,
} from '../services/positionService';
import './PositionKanban.css';

const PositionKanban: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const positionId = Number(id);

  const [positionName, setPositionName] = useState('');
  const [steps, setSteps] = useState<InterviewStep[]>([]);
  const [candidates, setCandidates] = useState<PositionCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadBoard = useCallback(async () => {
    if (!id || Number.isNaN(positionId)) {
      setError('Identificador de posición no válido');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setActionError('');

    try {
      const [flow, positionCandidates] = await Promise.all([
        getInterviewFlowByPosition(positionId),
        getCandidatesByPosition(positionId),
      ]);

      setPositionName(flow.positionName);
      setSteps(flow.interviewSteps);
      setCandidates(positionCandidates);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al cargar el tablero de la posición'
      );
    } finally {
      setLoading(false);
    }
  }, [id, positionId]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  return (
    <div className="position-kanban-page">
      <Container fluid className="position-kanban-content py-4 px-3 px-md-4">
        <div className="position-kanban-header mb-4">
          <Link
            to="/positions"
            className="position-kanban-back"
            aria-label="Volver al listado de posiciones"
          >
            <ArrowLeft size={28} />
          </Link>
          <h1 className="position-kanban-title mb-0">
            {positionName ? `${positionName} Position` : 'Posición'}
          </h1>
        </div>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" role="status" variant="secondary">
              <span className="visually-hidden">Cargando...</span>
            </Spinner>
          </div>
        )}

        {!loading && error && (
          <Alert variant="danger" className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
            <span>{error}</span>
            <Button variant="outline-danger" size="sm" onClick={loadBoard}>
              Reintentar
            </Button>
          </Alert>
        )}

        {!loading && !error && actionError && (
          <Alert variant="warning" dismissible onClose={() => setActionError('')}>
            {actionError}
          </Alert>
        )}

        {!loading && !error && steps.length === 0 && (
          <Alert variant="info">Esta posición no tiene fases de entrevista configuradas.</Alert>
        )}

        {!loading && !error && steps.length > 0 && (
          <KanbanBoard
            steps={steps}
            candidates={candidates}
            onCandidatesChange={setCandidates}
            onError={setActionError}
          />
        )}
      </Container>
    </div>
  );
};

export default PositionKanban;
