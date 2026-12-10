import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import useGeolocation from "./useGeolocation";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useGeolocation", () => {
  it("does not request location automatically", () => {
    const getCurrentPosition = vi.fn();

    vi.stubGlobal("navigator", {
      geolocation: { getCurrentPosition },
    });

    const { result } = renderHook(() => useGeolocation());

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(result.current.coordinates).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("retrieves coordinates successfully", async () => {
    const getCurrentPosition = vi.fn((onSuccess) => {
      onSuccess({
        coords: {
          latitude: 41.7151,
          longitude: 44.8271,
        },
      });
    });

    vi.stubGlobal("navigator", {
      geolocation: { getCurrentPosition },
    });

    const { result } = renderHook(() => useGeolocation());

    let coordinates;

    await act(async () => {
      coordinates = await result.current.getLocation();
    });

    expect(coordinates).toEqual({
      latitude: 41.7151,
      longitude: 44.8271,
    });

    expect(result.current.coordinates).toEqual(coordinates);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it.each([
    [1, "permission denied"],
    [2, "location unavailable"],
    [3, "location timeout"],
  ])("handles %s: %s", async (code, message) => {
    const locationError = {
      code,
      message,
    };

    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: vi.fn((onSuccess, onError) => {
          onError(locationError);
        }),
      },
    });

    const { result } = renderHook(() => useGeolocation());

    await act(async () => {
      await expect(
        result.current.getLocation()
      ).rejects.toEqual(locationError);
    });

    expect(result.current.error).toEqual(locationError);
    expect(result.current.coordinates).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("handles unsupported browsers", async () => {
    vi.stubGlobal("navigator", {});

    const { result } = renderHook(() => useGeolocation());

    await act(async () => {
      await expect(
        result.current.getLocation()
      ).rejects.toThrow(
        "Your browser does not support geolocation."
      );
    });

    expect(result.current.error.code).toBe(0);
    expect(result.current.loading).toBe(false);
  });
});