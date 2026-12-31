import { beforeEach, describe, expect, it, vi } from "vitest";

const { createRootMock, renderRoot } = vi.hoisted(() => {
  const renderRoot = vi.fn();
  return {
    createRootMock: vi.fn(() => ({ render: renderRoot })),
    renderRoot,
  };
});

vi.mock("react-dom/client", () => ({
  createRoot: createRootMock,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
});

describe("main entry point", () => {
  it("mounts the application into the root element", async () => {
    await import("../main.jsx");

    expect(createRootMock).toHaveBeenCalledWith(
      document.getElementById("root"),
    );
    expect(renderRoot).toHaveBeenCalledOnce();
    expect(renderRoot.mock.calls[0][0]).toBeTruthy();
  });
});
