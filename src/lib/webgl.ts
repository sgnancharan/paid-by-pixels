export interface RenderQualityProfile {
  readonly webglSupported: boolean;
  readonly maxDpr: number;
  readonly antialias: boolean;
  readonly lowPower: boolean;
}

let cachedWebglSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedWebglSupport !== null) {
    return cachedWebglSupport;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    if (!('WebGLRenderingContext' in window)) {
      cachedWebglSupport = false;
      return false;
    }

    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { powerPreference: 'default' }) as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ??
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    cachedWebglSupport = Boolean(gl);

    // Immediately release the lightweight probe context so we do not retain an extra WebGL context
    if (gl && typeof gl.getExtension === 'function') {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }

    return cachedWebglSupport;
  } catch {
    cachedWebglSupport = false;
    return false;
  }
}

export function resetWebGLSupportCacheForTests(): void {
  cachedWebglSupport = null;
}

export function getRenderQualityProfile(reducedMotion = false): RenderQualityProfile {
  if (reducedMotion) {
    return {
      webglSupported: false,
      maxDpr: 1,
      antialias: false,
      lowPower: true,
    };
  }

  const webglSupported = detectWebGLSupport();
  if (!webglSupported || typeof navigator === 'undefined') {
    return {
      webglSupported: false,
      maxDpr: 1,
      antialias: false,
      lowPower: true,
    };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  const hardwareConcurrency = nav.hardwareConcurrency ?? 4;
  const deviceMemory = nav.deviceMemory ?? 4;
  const saveData = Boolean(nav.connection?.saveData);
  const lowPower = hardwareConcurrency <= 4 || deviceMemory <= 4 || saveData;

  const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const maxDpr = Math.min(nativeDpr, lowPower ? 1.5 : 2);

  return {
    webglSupported: true,
    maxDpr,
    antialias: !lowPower,
    lowPower,
  };
}
