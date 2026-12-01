import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useMentorLinks(userId?: string) {
  return useQuery({
    queryKey: ["links", userId],
    enabled: Boolean(userId),
    refetchInterval: 5000,
    queryFn: async () => {
      if (!userId) throw new Error("Sign in required");
      const { data, error } = await supabase.from("mentor_links")
        .select("id, mentor_id, seeker_id, created_at")
        .or(`mentor_id.eq.${userId},seeker_id.eq.${userId}`);
      if (error) throw error;
      return data ?? [];
    },
  });
}