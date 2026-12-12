import { useEffect, useState } from "react";
import { TaskStore } from "./TaskStore";

export function useTaskStore(store: TaskStore): number {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    return store.subscribe(() => {
      setTick((prev) => prev + 1);
    });
  }, [store]);

  return tick;
}
