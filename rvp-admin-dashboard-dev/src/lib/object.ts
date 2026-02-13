export function changeNullToUndefined<T>(obj: T): T {
  if (obj === null) {
    return undefined as T;
  }

  if (typeof obj !== "object") {
    return obj;
  }

  if (obj instanceof Array) {
    return obj.map(changeNullToUndefined) as T;
  }

  for (const key in obj) {
    if (obj[key] === null) {
      obj[key] = undefined as (T & object)[Extract<keyof T, string>];
    }
  }

  return obj;
}
