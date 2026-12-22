export function isSafeInternalPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return false;
  try {
    return new URL(value, "https://campusmart.invalid").origin === "https://campusmart.invalid";
  } catch {
    return false;
  }
}
