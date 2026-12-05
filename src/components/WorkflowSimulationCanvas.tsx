import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '../motion/gsapConfig';

export type WorkflowNodeId = 'webhook' | 'agent' | 'switch' | 'sheets' | 'email';
type NodeState = 'idle' | 'active' | 'done';

interface WorkflowSimulationCanvasProps {
  readonly reducedMotion: boolean;
  readonly interactiveControls?: boolean;
  readonly runSignal?: number;
  readonly onStatusChange?: (status: string, isRunning: boolean) => void;
}

const INITIAL_NODE_STATES: Record<WorkflowNodeId, NodeState> = {
  webhook: 'idle',
  agent: 'idle',
  switch: 'idle',
  sheets: 'idle',
  email: 'idle',
};

const NODE_DEFINITIONS: ReadonlyArray<{
  id: WorkflowNodeId;
  code: string;
  title: string;
  subtitle: string;
  kindLabel: string;
  accentClass: string;
  colClass: string;
  hasInPort?: boolean;
  hasOutPort?: boolean;
}> = [
  {
    id: 'webhook',
    code: '01 · TRIGGER',
    title: 'Webhook',
    subtitle: 'POST /lead-intake',
    kindLabel: 'JSON Payload',
    accentClass: 'is-accent-acid',
    colClass: 'wf-node-webhook',
    hasOutPort: true,
  },
  {
    id: 'agent',
    code: '02 · AI AGENT',
    title: 'AI Agent',
    subtitle: 'Classify & draft',
    kindLabel: 'Structured LLM',
    accentClass: 'is-accent-lilac',
    colClass: 'wf-node-agent',
    hasInPort: true,
    hasOutPort: true,
  },
  {
    id: 'switch',
    code: '03 · ROUTER',
    title: 'Switch',
    subtitle: 'Priority branch',
    kindLabel: '2 Output Rules',
    accentClass: 'is-accent-coral',
    colClass: 'wf-node-switch',
    hasInPort: true,
    hasOutPort: true,
  },
  {
    id: 'sheets',
    code: '04A · SHEETS',
    title: 'Google Sheets',
    subtitle: 'Append CRM row',
    kindLabel: 'Route 1 · Qualified',
    accentClass: 'is-accent-sage',
    colClass: 'wf-node-sheets',
    hasInPort: true,
  },
  {
    id: 'email',
    code: '04B · EMAIL',
    title: 'Email',
    subtitle: 'Send confirmation',
    kindLabel: 'Route 2 · Notify',
    accentClass: 'is-accent-ivory',
    colClass: 'wf-node-email',
    hasInPort: true,
  },
];

export function WorkflowSimulationCanvas({
  reducedMotion,
  interactiveControls = false,
  runSignal = 0,
  onStatusChange,
}: WorkflowSimulationCanvasProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const pulseRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const [nodeStates, setNodeStates] = useState<Record<WorkflowNodeId, NodeState>>(
    INITIAL_NODE_STATES,
  );
  const [statusText, setStatusText] = useState<string>('Ready · Simulated n8n canvas (5 nodes)');
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const emitStatus = useCallback(
    (text: string, running: boolean) => {
      setStatusText(text);
      setIsRunning(running);
      onStatusChange?.(text, running);
    },
    [onStatusChange],
  );

  const cleanupAnimation = useCallback(() => {
    ctxRef.current?.revert();
    ctxRef.current = null;
  }, []);

  const executeSimulation = useCallback(() => {
    cleanupAnimation();

    if (reducedMotion) {
      setNodeStates({
        webhook: 'done',
        agent: 'done',
        switch: 'done',
        sheets: 'done',
        email: 'done',
      });
      emitStatus('Simulated run complete · 5/5 nodes (reduced motion)', false);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    ensureGsapRegistered();
    setNodeStates(INITIAL_NODE_STATES);
    emitStatus('Running · 01/04 Receiving Webhook payload…', true);

    const animateAlongPath = (
      pathKey: string,
      pulseKey: string,
      duration: number,
    ): gsap.core.Tween => {
      const path = pathRefs.current[pathKey];
      const pulse = pulseRefs.current[pulseKey];
      const proxy = { p: 0 };

      if (!path || !pulse) {
        return gsap.to(proxy, { p: 1, duration });
      }

      const totalLength = path.getTotalLength();
      return gsap.fromTo(
        proxy,
        { p: 0 },
        {
          p: 1,
          duration,
          ease: 'power1.inOut',
          onStart: () => {
            pulse.setAttribute('opacity', '1');
          },
          onUpdate: () => {
            const pt = path.getPointAtLength(proxy.p * totalLength);
            pulse.setAttribute('cx', String(pt.x));
            pulse.setAttribute('cy', String(pt.y));
          },
          onComplete: () => {
            pulse.setAttribute('opacity', '0');
          },
        },
      );
    };

    ctxRef.current = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setNodeStates({
            webhook: 'done',
            agent: 'done',
            switch: 'done',
            sheets: 'done',
            email: 'done',
          });
          emitStatus('Completed · 5/5 nodes simulated (~1.8s)', false);
        },
      });

      tl.call(() => {
        setNodeStates({
          webhook: 'active',
          agent: 'idle',
          switch: 'idle',
          sheets: 'idle',
          email: 'idle',
        });
        emitStatus('Running · 01/04 Receiving Webhook payload…', true);
      })
        .to({}, { duration: 0.28 })
        .add(animateAlongPath('webhook-agent', 'pulse-1', 0.44))
        .call(() => {
          setNodeStates({
            webhook: 'done',
            agent: 'active',
            switch: 'idle',
            sheets: 'idle',
            email: 'idle',
          });
          emitStatus('Running · 02/04 AI Agent classifying request…', true);
        })
        .to({}, { duration: 0.34 })
        .add(animateAlongPath('agent-switch', 'pulse-2', 0.42))
        .call(() => {
          setNodeStates({
            webhook: 'done',
            agent: 'done',
            switch: 'active',
            sheets: 'idle',
            email: 'idle',
          });
          emitStatus('Running · 03/04 Switch evaluating branch…', true);
        })
        .to({}, { duration: 0.24 })
        .add(
          [
            animateAlongPath('switch-sheets', 'pulse-3', 0.46),
            animateAlongPath('switch-email', 'pulse-4', 0.46),
          ],
          '>',
        )
        .call(() => {
          setNodeStates({
            webhook: 'done',
            agent: 'done',
            switch: 'done',
            sheets: 'active',
            email: 'active',
          });
          emitStatus('Running · 04/04 Syncing Google Sheets & Email…', true);
        })
        .to({}, { duration: 0.34 });
    }, root);
  }, [cleanupAnimation, emitStatus, reducedMotion]);

  const lastSignalRef = useRef<number>(runSignal);
  useEffect(() => {
    if (runSignal !== lastSignalRef.current) {
      lastSignalRef.current = runSignal;
      executeSimulation();
    }
  }, [runSignal, executeSimulation]);

  useEffect(() => {
    if (reducedMotion) {
      cleanupAnimation();
      setIsRunning(false);
    }
    return () => {
      cleanupAnimation();
    };
  }, [reducedMotion, cleanupAnimation]);

  return (
    <div ref={rootRef} className="wf-canvas" data-testid="workflow-canvas">
      <div className="wf-hud">
        <div className="wf-hud-left">
          <span className="mono wf-badge">FRONTEND SIMULATION · N8N CANVAS</span>
          <span className="mono wf-meta-pill">5 NODES · NO LIVE API CALLS</span>
        </div>
        <span className="mono wf-status" role="status" aria-live="polite">
          {statusText}
        </span>
      </div>

      <div className="wf-stage">
        <svg
          className="wf-wires"
          viewBox="0 0 800 230"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={(el) => {
              pathRefs.current['webhook-agent'] = el;
            }}
            d="M 148 115 C 185 115, 192 115, 224 115"
            className={`wf-path ${nodeStates.webhook === 'done' ? 'is-lit' : ''}`}
          />
          <path
            ref={(el) => {
              pathRefs.current['agent-switch'] = el;
            }}
            d="M 366 115 C 402 115, 410 115, 442 115"
            className={`wf-path ${nodeStates.agent === 'done' ? 'is-lit' : ''}`}
          />
          <path
            ref={(el) => {
              pathRefs.current['switch-sheets'] = el;
            }}
            d="M 584 104 C 618 104, 622 56, 654 56"
            className={`wf-path ${nodeStates.switch === 'done' ? 'is-lit' : ''}`}
          />
          <path
            ref={(el) => {
              pathRefs.current['switch-email'] = el;
            }}
            d="M 584 126 C 618 126, 622 174, 654 174"
            className={`wf-path ${nodeStates.switch === 'done' ? 'is-lit' : ''}`}
          />

          <circle
            ref={(el) => {
              pulseRefs.current['pulse-1'] = el;
            }}
            r="5.5"
            cx="148"
            cy="115"
            opacity="0"
            className="wf-pulse"
          />
          <circle
            ref={(el) => {
              pulseRefs.current['pulse-2'] = el;
            }}
            r="5.5"
            cx="366"
            cy="115"
            opacity="0"
            className="wf-pulse"
          />
          <circle
            ref={(el) => {
              pulseRefs.current['pulse-3'] = el;
            }}
            r="5.5"
            cx="584"
            cy="104"
            opacity="0"
            className="wf-pulse"
          />
          <circle
            ref={(el) => {
              pulseRefs.current['pulse-4'] = el;
            }}
            r="5.5"
            cx="584"
            cy="126"
            opacity="0"
            className="wf-pulse"
          />
        </svg>

        <div className="wf-nodes">
          {NODE_DEFINITIONS.map((node) => {
            const state = nodeStates[node.id];
            return (
              <div
                key={node.id}
                className={`wf-node ${node.colClass} ${node.accentClass} is-${state}`}
                data-node-id={node.id}
                data-node-state={state}
              >
                {node.hasInPort ? <span className="wf-port wf-port-in" aria-hidden="true" /> : null}
                {node.hasOutPort ? (
                  <span className="wf-port wf-port-out" aria-hidden="true" />
                ) : null}
                <div className="wf-node-head mono">
                  <span>{node.code}</span>
                  <span className="wf-node-dot" aria-hidden="true">
                    {state === 'done' ? '✓' : state === 'active' ? '●' : '○'}
                  </span>
                </div>
                <strong>{node.title}</strong>
                <small>{node.subtitle}</small>
                <span className="mono wf-node-kind">{node.kindLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {interactiveControls ? (
        <div className="wf-footer">
          <button type="button" className="wf-exec-btn" onClick={executeSimulation}>
            {isRunning ? 'Restart Workflow Demo ↻' : 'Execute Workflow ▸'}
          </button>
          <span className="mono wf-disclaimer">
            Simulated UI demo — no external APIs or n8n credentials executed
          </span>
        </div>
      ) : null}
    </div>
  );
}
