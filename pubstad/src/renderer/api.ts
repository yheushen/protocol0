// The window's side of the typed bridge.
import type { Bridge } from '../shared/api';

declare global {
  interface Window {
    pubstad: Bridge;
  }
}

export const api: Bridge = window.pubstad;
