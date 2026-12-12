import { useEffect, useState } from "react";
import { Goal } from "../types";
import { RoadmapStore } from "./RoadmapStore";

export function useRoadmapStore(store: RoadmapStore): Goal[] {
  const [goals, setGoals] = useState<Goal[]>(() => store.getGoals());

  useEffect(() => {
    setGoals(store.getGoals());
    return store.subscribe(() => {
      setGoals(store.getGoals());
    });
  }, [store]);

  return goals;
}
