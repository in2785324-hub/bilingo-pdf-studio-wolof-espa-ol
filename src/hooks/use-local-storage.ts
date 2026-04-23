import { useEffect, useState } from "react";
import { readLocalStorage, writeLocalStorage } from "@/lib/localStorage";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readLocalStorage<T>(key, initialValue));

  useEffect(() => {
    writeLocalStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
