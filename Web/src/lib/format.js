// Pure formatting helpers. No state, no side effects, fully testable.

export function formatBytes(bytes) {
  if (bytes == null || Number.isNaN(bytes)) return "0 B";
  if (bytes < 1) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  const digits = i === 0 ? 0 : value < 10 ? 1 : 0;
  return `${value.toFixed(digits)} ${units[i]}`;
}

export function formatSpeed(mbps) {
  if (mbps == null || mbps <= 0) return "0 MB/s";
  if (mbps < 1) return `${(mbps * 1024).toFixed(0)} KB/s`;
  return `${mbps.toFixed(1)} MB/s`;
}

// Maps a mime type to a coarse kind for icon selection. Pure function.
export function fileKind(mime = "", name = "") {
  const m = mime.toLowerCase();
  const n = name.toLowerCase();
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  if (m === "application/pdf" || n.endsWith(".pdf")) return "pdf";
  if (
    m.startsWith("text/") ||
    n.endsWith(".zip") ||
    n.endsWith(".rar") ||
    n.endsWith(".7z") ||
    n.endsWith(".tar") ||
    n.endsWith(".gz")
  ) {
    if (n.match(/\.(zip|rar|7z|tar|gz)$/)) return "archive";
    return "code";
  }
  if (n.match(/\.(js|jsx|ts|tsx|py|java|go|rs|c|cpp|rb|json|md)$/)) return "code";
  return "file";
}
