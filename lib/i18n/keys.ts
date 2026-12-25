import kk from "../../messages/kk.json";
import en from "../../messages/en.json";
import ru from "../../messages/ru.json";

export const messages = { kk, en, ru };

/** Flattens a nested message object into dot-separated keys. */
export function flatten(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return flatten(value as Record<string, unknown>, path);
    }
    return [path];
  });
}
