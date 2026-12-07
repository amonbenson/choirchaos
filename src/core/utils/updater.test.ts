import { describe, expect, it, vi } from "vitest";

import { WorkerUpdater } from "./updater";

function makeFakeWorker(): { worker: Worker; tick: () => void; postMessage: ReturnType<typeof vi.fn> } {
  const postMessage = vi.fn();
  const fake = { postMessage, onmessage: null as null | (() => void) };
  return { worker: fake as unknown as Worker, tick: () => fake.onmessage?.(), postMessage };
}

describe("WorkerUpdater", () => {
  it("runs the callback with the time provider delta on every worker tick", () => {
    const { worker, tick, postMessage } = makeFakeWorker();
    let time = 0;
    const callback = vi.fn();
    const updater = new WorkerUpdater(callback, () => worker, { interval: 0.02, timeProvider: () => time });

    updater.start();
    expect(postMessage).toHaveBeenCalledWith({ type: "start", intervalMs: 20 });

    time = 5;
    tick();
    expect(callback).toHaveBeenCalledWith(5);
  });

  it("ignores ticks after stop", () => {
    const { worker, tick, postMessage } = makeFakeWorker();
    const callback = vi.fn();
    const updater = new WorkerUpdater(callback, () => worker);

    updater.start();
    updater.stop();
    tick();

    expect(postMessage).toHaveBeenLastCalledWith({ type: "stop" });
    expect(callback).not.toHaveBeenCalled();
  });
});
