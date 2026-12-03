import { vi } from "vitest";

// jsdom n'implémente pas les API d'affichage que cherry-markdown et CodeMirror
// (utilisé pour l'édition) interrogent.
if (typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

if (typeof window.ResizeObserver !== "function") {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    value: ResizeObserverStub,
  });
}

// CodeMirror mesure les plages de texte ; sans ces méthodes, il logue une
// erreur à chaque cycle de mesure.
if (typeof Range.prototype.getClientRects !== "function") {
  Object.defineProperty(Range.prototype, "getClientRects", {
    writable: true,
    value: () => Object.assign([], { item: () => null }) as unknown as DOMRectList,
  });
}

if (typeof Range.prototype.getBoundingClientRect !== "function") {
  Object.defineProperty(Range.prototype, "getBoundingClientRect", {
    writable: true,
    value: () => new DOMRect(),
  });
}
