// Turns a display name into a safe path segment we can prefix
// blob uploads with, e.g. "Ama Owusu" -> "ama-owusu".
export function slugifyName(name: string) {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "classmate"
  );
}
