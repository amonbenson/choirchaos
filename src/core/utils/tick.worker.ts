export type TickWorkerMessage = { type: "start"; intervalMs: number } | { type: "stop" };

let handle: ReturnType<typeof setInterval> | undefined;

self.onmessage = (e: MessageEvent<TickWorkerMessage>) => {
  clearInterval(handle);
  handle = undefined;
  if (e.data.type === "start") {
    handle = setInterval(() => self.postMessage(undefined), e.data.intervalMs);
  }
};
