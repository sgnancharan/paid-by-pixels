import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useMemo,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { getRenderQualityProfile } from '../lib/webgl';
import { PixelSculptureFallback } from './PixelSculptureFallback';

const LazySculptureCanvas = lazy(() => import('./PixelSculptureCanvas'));

interface SculptureBoundaryProps {
  readonly fallback: ReactNode;
  readonly children: ReactNode;
}

interface SculptureBoundaryState {
  readonly hasError: boolean;
}

class SculptureErrorBoundary extends Component<SculptureBoundaryProps, SculptureBoundaryState> {
  state: SculptureBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SculptureBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface PixelSculptureProps {
  readonly reducedMotion: boolean;
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly pointerRef: MutableRefObject<{ x: number; y: number }>;
}

export function PixelSculpture({
  reducedMotion,
  scrollProgressRef,
  pointerRef,
}: PixelSculptureProps) {
  const quality = useMemo(() => getRenderQualityProfile(reducedMotion), [reducedMotion]);
  const [contextFailed, setContextFailed] = useState(false);

  const handleContextError = useCallback(() => {
    setContextFailed(true);
  }, []);

  const shouldRender3D = quality.webglSupported && !reducedMotion && !contextFailed;

  if (!shouldRender3D) {
    return (
      <div className="sculpture-stage" data-testid="svg-sculpture-fallback">
        <PixelSculptureFallback />
      </div>
    );
  }

  return (
    <SculptureErrorBoundary
      fallback={
        <div className="sculpture-stage" data-testid="svg-sculpture-fallback">
          <PixelSculptureFallback />
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="sculpture-stage" data-testid="svg-sculpture-loading">
            <PixelSculptureFallback />
          </div>
        }
      >
        <LazySculptureCanvas
          quality={quality}
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          onContextError={handleContextError}
        />
      </Suspense>
    </SculptureErrorBoundary>
  );
}
