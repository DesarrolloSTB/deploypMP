import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Remove rendered components and restore mocks (fetch) after each test.
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
