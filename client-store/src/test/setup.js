import '@testing-library/jest-dom';

// Clean localStorage before each test
beforeEach(() => {
  localStorage.clear();
});

// Polyfill window.matchMedia if not implemented in JSDOM
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
