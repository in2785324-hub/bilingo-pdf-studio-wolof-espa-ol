import { useEffect } from "react";
import { useConvexAuth, useQuery } from "convex/react";
import { v4 as uuidv4 } from "uuid";
import { api } from "@convex/_generated/api";
import { useLocalStorage } from "@/hooks/use-local-storage";

export function useAiUsage(featureType: string) {
  const { isAuthenticated } = useConvexAuth();
  const [anonymousId, setAnonymousId] = useLocalStorage<string>("religious-anonymous-id", "");

  useEffect(() => {
    if (!anonymousId) {
      setAnonymousId(uuidv4());
    }
  }, [anonymousId, setAnonymousId]);

  const usage = useQuery(api.aiUsage.getAiUsageStatus, {
    featureType,
    anonymousId: isAuthenticated ? undefined : anonymousId,
  });

  const limit = usage?.limit ?? null;
  const count = usage?.count ?? 0;
  const remaining = limit !== null ? Math.max(0, limit - count) : null;

  return {
    count,
    limit,
    remaining,
    anonymousId: isAuthenticated ? undefined : anonymousId,
  };
}
