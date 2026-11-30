// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { CONNECT_MODEL_ANSWERS, friendlyModelError, inferenceProblem, isNoUsableModelError, NO_MODEL_SETUP, NO_MODELS_ONBOARDING, openConnectModel } from "./connect-model";

describe("no usable model copy", () => {
  it("maps the engine's unconfigured-agent-model error to the connect-model recovery", () => {
    const error = "No agent model is configured. Run `branch onboard` first.";
    expect(friendlyModelError(error)).toBe("Connect a model to get answers");
  });

  it("maps engine failures to the same words, never the raw error", () => {
    expect(isNoUsableModelError('No API key found for provider "openai".')).toBe(true);
    expect(isNoUsableModelError("401 Missing bearer or basic authentication in header")).toBe(true);
    expect(isNoUsableModelError("Install and sign in to Codex on this computer, then check again.")).toBe(true);
    expect(isNoUsableModelError("Branch Agent could not verify a usable inference route. Check model setup and try again.")).toBe(true);
    expect(isNoUsableModelError("Branch Agent requires working inference: no route")).toBe(true);
    expect(isNoUsableModelError("socket hang up")).toBe(false);
    expect(isNoUsableModelError(CONNECT_MODEL_ANSWERS)).toBe(true);
    expect(isNoUsableModelError(`${CONNECT_MODEL_ANSWERS} (2 files weren't sent)`)).toBe(true);
    expect(friendlyModelError(CONNECT_MODEL_ANSWERS)).toBe(CONNECT_MODEL_ANSWERS);
    expect(friendlyModelError("CodexNotInstalledError: Install and sign in to Codex on this computer, then check again.")).toBe(CONNECT_MODEL_ANSWERS);
    expect(inferenceProblem(new Error("could not verify a usable inference route"))).toBe(CONNECT_MODEL_ANSWERS);
    expect(inferenceProblem(new Error("timed out"))).toBeNull();
    expect(NO_MODEL_SETUP).toBe("No model is set up");
    expect(isNoUsableModelError("A free local model isn’t ready on this computer yet. Connecting an account makes answers smarter and faster.")).toBe(true);
    expect(friendlyModelError("A free local model isn’t ready on this computer yet. Connecting an account makes answers smarter and faster.")).toBe(CONNECT_MODEL_ANSWERS);
    expect(NO_MODELS_ONBOARDING).toBe("No models on this computer yet. Connect a model to get answers.");
    expect(NO_MODELS_ONBOARDING).not.toMatch(/will be set up/i);
  });
});

describe("openConnectModel", () => {
  it("sets the Add-account flag and fires navigate + open-add-account", () => {
    sessionStorage.clear();
    const nav = vi.fn();
    const add = vi.fn();
    window.addEventListener("branch:navigate-settings", nav as EventListener);
    window.addEventListener("branch:open-add-account", add as EventListener);
    openConnectModel();
    expect(sessionStorage.getItem("branch.openAddAccount")).toBe("1");
    expect(nav).toHaveBeenCalled();
    expect((nav.mock.calls[0]![0] as CustomEvent).detail).toMatchObject({ page: "accounts" });
    expect(add).toHaveBeenCalled();
    window.removeEventListener("branch:navigate-settings", nav as EventListener);
    window.removeEventListener("branch:open-add-account", add as EventListener);
  });
});
