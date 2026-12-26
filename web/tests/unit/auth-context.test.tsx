// @vitest-environment jsdom

import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

const state = vi.hoisted(() => ({
  auth: { currentUser: { uid: "u1" } },
  emit: null as null | ((snapshot: unknown) => Promise<void>),
  options: null as unknown,
  signOut: vi.fn(),
  getWorkshopSettings: vi.fn(),
}));

vi.mock("@/lib/firebase", () => ({ auth: state.auth, db: {} }));
vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => {
    callback(state.auth.currentUser);
    return vi.fn();
  },
  signOut: state.signOut,
}));
vi.mock("firebase/firestore", () => ({
  doc: vi.fn(),
  onSnapshot: (_ref: unknown, options: unknown, next: (snapshot: unknown) => Promise<void>) => {
    state.options = options;
    state.emit = next;
    return vi.fn();
  },
}));
vi.mock("@/lib/db", () => ({ getUserProfile: vi.fn(), getWorkshopSettings: state.getWorkshopSettings }));
vi.mock("sonner", () => ({ toast: { warning: vi.fn() } }));

function Probe() {
  const { loading, workshopSettings } = useAuth();
  return <p>{loading ? "loading" : workshopSettings?.workshopName ?? "none"}</p>;
}
const snapshot = (exists: boolean, fromCache: boolean) => ({
  exists: () => exists,
  metadata: { fromCache },
  data: () => ({ roles: ["ADMIN"], workshopId: "ws" }),
});

beforeEach(() => {
  vi.useFakeTimers();
  state.signOut.mockReset();
  state.getWorkshopSettings.mockReset();
  render(<AuthProvider><Probe /></AuthProvider>);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("AuthProvider on a poor connection", () => {
  it("does not treat an unanswered profile read as a deleted user", async () => {
    await act(async () => { await state.emit!(snapshot(false, true)); });
    expect(state.signOut).not.toHaveBeenCalled();
    expect(screen.getByText("loading")).toBeTruthy();
  });

  it("still evicts a profile the server confirms as deleted", async () => {
    // Without metadata events the SDK never reports the cache-to-server confirmation.
    expect(state.options).toEqual({ includeMetadataChanges: true });
    await act(async () => { await state.emit!(snapshot(false, true)); });
    await act(async () => { await state.emit!(snapshot(false, false)); });
    expect(state.signOut).toHaveBeenCalledTimes(1);
  });

  it("retries the workshop settings instead of signing out", async () => {
    state.getWorkshopSettings.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ workshopName: "Taller QA" });
    await act(async () => {
      const pending = state.emit!(snapshot(true, false));
      await vi.advanceTimersByTimeAsync(3000);
      await pending;
    });
    expect(state.signOut).not.toHaveBeenCalled();
    expect(screen.getByText("Taller QA")).toBeTruthy();
  });

  it("ignores connection-only events for a loaded profile", async () => {
    state.getWorkshopSettings.mockResolvedValue({ workshopName: "Taller QA" });
    await act(async () => { await state.emit!(snapshot(true, false)); });
    await act(async () => { await state.emit!(snapshot(true, true)); });
    expect(state.getWorkshopSettings).toHaveBeenCalledTimes(1);
  });

  it("still evicts when the workshop no longer exists", async () => {
    state.getWorkshopSettings.mockResolvedValue(null);
    await act(async () => { await state.emit!(snapshot(true, false)); });
    expect(state.signOut).toHaveBeenCalledTimes(1);
  });
});
