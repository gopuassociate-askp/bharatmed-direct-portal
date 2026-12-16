export const STATIC = import.meta.env.MODE === "pages";

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown) {
    super(`API ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, init);
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export const apiGet = <T>(path: string): Promise<T> =>
  STATIC ? import("./staticApi").then((m) => m.staticGet(path) as Promise<T>) : request<T>(path);
export const apiPost = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
export const apiPatch = <T>(path: string, body: unknown) =>
  request<T>(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
export const apiDelete = <T>(path: string) => request<T>(path, { method: "DELETE" });

export async function streamChat(message: string, onStatus: (s: string) => void, onDelta: (s: string) => void) {
  if (STATIC) {
    const { realChat } = await import("./realData");
    onDelta(await realChat(message));
    return;
  }
  const res = await fetch("/api/assistant/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok || !res.body) throw new ApiError(res.status, null);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const events = buf.split("\n\n");
    buf = events.pop() ?? ""; // keep an incomplete event for the next chunk
    for (const line of events) {
      if (!line.startsWith("data: ")) continue;
      const ev = JSON.parse(line.slice(6));
      if (ev.tool) onStatus(ev.tool);
      if (ev.delta) onDelta(ev.delta);
    }
  }
}

export const formatINR = (n?: number | null) =>
  n == null ? "—" : `₹${n.toLocaleString("en-IN")}`;
