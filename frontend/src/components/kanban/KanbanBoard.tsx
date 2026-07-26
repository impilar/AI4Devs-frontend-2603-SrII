import React, { useState } from 'react';
import KanbanColumn from './KanbanColumn';
import { InterviewStep, PositionCandidate } from '../../services/positionService';
import { updateCandidateStage } from '../../services/candidateService';

type KanbanBoardProps = {
  steps: InterviewStep[];
  candidates: PositionCandidate[];
  onCandidatesChange: (candidates: PositionCandidate[]) => void;
  onError: (message: string) => void;
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({
  steps,
  candidates,
  onCandidatesChange,
  onError,
}) => {
  const [draggingCandidate, setDraggingCandidate] = useState<PositionCandidate | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleDropCandidate = async (targetStep: InterviewStep) => {
    if (!draggingCandidate || isUpdating) {
      return;
    }

    if (draggingCandidate.currentInterviewStep === targetStep.name) {
      setDraggingCandidate(null);
      return;
    }

    const previousCandidates = candidates;
    const previousStepName = draggingCandidate.currentInterviewStep;

    const optimisticCandidates = candidates.map((candidate) =>
      candidate.applicationId === draggingCandidate.applicationId
        ? { ...candidate, currentInterviewStep: targetStep.name }
        : candidate
    );
    onCandidatesChange(optimisticCandidates);
    setIsUpdating(true);

    try {
      await updateCandidateStage(draggingCandidate.id, {
        applicationId: draggingCandidate.applicationId,
        currentInterviewStep: targetStep.id,
      });
    } catch (error) {
      onCandidatesChange(previousCandidates);
      const message =
        error instanceof Error
          ? error.message
          : `No se pudo mover a ${targetStep.name} desde ${previousStepName}`;
      onError(message);
    } finally {
      setIsUpdating(false);
      setDraggingCandidate(null);
    }
  };

  return (
    <div className={`kanban-board ${isUpdating ? 'kanban-board--updating' : ''}`}>
      {steps.map((step) => (
        <KanbanColumn
          key={step.id}
          step={step}
          candidates={candidates.filter(
            (candidate) => candidate.currentInterviewStep === step.name
          )}
          onDragStart={setDraggingCandidate}
          onDropCandidate={handleDropCandidate}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;
