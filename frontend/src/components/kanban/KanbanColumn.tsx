import React from 'react';
import CandidateCard from './CandidateCard';
import { InterviewStep, PositionCandidate } from '../../services/positionService';

type KanbanColumnProps = {
  step: InterviewStep;
  candidates: PositionCandidate[];
  onDragStart: (candidate: PositionCandidate) => void;
  onDropCandidate: (step: InterviewStep) => void;
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  step,
  candidates,
  onDragStart,
  onDropCandidate,
}) => {
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    onDropCandidate(step);
  };

  return (
    <div
      className="kanban-column"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      role="list"
      aria-label={step.name}
    >
      <h3 className="kanban-column__title">{step.name}</h3>
      <div className="kanban-column__cards">
        {candidates.map((candidate) => (
          <CandidateCard
            key={`${candidate.id}-${candidate.applicationId}`}
            candidate={candidate}
            onDragStart={onDragStart}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumn;
