import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered(): void {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

export const MOTION_EASE = 'expo.out';
export const MOTION_DURATION = {
  fast: 0.25,
  medium: 0.55,
  reveal: 0.9,
} as const;

export { gsap, ScrollTrigger };
