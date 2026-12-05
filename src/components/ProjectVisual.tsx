import type { ProjectVisualVariant } from '../data/projects';
import { AdvertisementsShowcase } from './showcase/AdvertisementsShowcase';
import { PortfolioShowcase } from './showcase/PortfolioShowcase';
import { PostersShowcase } from './showcase/PostersShowcase';
import { ResumeShowcase } from './showcase/ResumeShowcase';
import { VerdeStoreShowcase } from './showcase/VerdeStoreShowcase';
import { WorkflowSimulationCanvas } from './WorkflowSimulationCanvas';

interface ProjectVisualProps {
  readonly variant: ProjectVisualVariant;
  readonly mode?: 'card' | 'modal';
  readonly reducedMotion?: boolean;
  readonly workflowInteractive?: boolean;
  readonly workflowRunSignal?: number;
  readonly onWorkflowStatusChange?: (status: string, isRunning: boolean) => void;
}

export function ProjectVisual({
  variant,
  mode = 'card',
  reducedMotion = false,
  workflowInteractive = false,
  workflowRunSignal = 0,
  onWorkflowStatusChange,
}: ProjectVisualProps) {
  switch (variant) {
    case 'v1':
      return <PortfolioShowcase mode={mode} />;
    case 'v2':
      return <AdvertisementsShowcase mode={mode} />;
    case 'v3':
      return <ResumeShowcase mode={mode} />;
    case 'v4':
      return <VerdeStoreShowcase mode={mode} />;
    case 'v6':
      return <PostersShowcase mode={mode} />;
    case 'v5':
      return (
        <div className="visual v5">
          <div className="inner">
            <WorkflowSimulationCanvas
              reducedMotion={reducedMotion}
              interactiveControls={workflowInteractive}
              runSignal={workflowRunSignal}
              onStatusChange={onWorkflowStatusChange}
            />
          </div>
        </div>
      );
  }
}
