import { expect, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import * as jestDomMatchers from "@testing-library/jest-dom/matchers";
// @ts-ignore
import * as axeMatchers from "vitest-axe/matchers";

// Extend Vitest matchers
expect.extend(jestDomMatchers);
expect.extend(axeMatchers);

// Automatically clean up the DOM after each test to prevent memory leaks
afterEach(() => {
  cleanup();
});

// If you use window.matchMedia (common in UI libraries), mock it here:
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
