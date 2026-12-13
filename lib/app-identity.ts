import { isFullAppEnabled } from "@/lib/feature-flags";

export const themeColor = "#006b58";

export function getAppIdentity() {
  return isFullAppEnabled()
    ? {
        name: "Family Chore Hub",
        shortName: "Chore Hub",
        description:
          "Plan your family schedule, share groceries, and manage chores and rewards.",
      }
    : {
        name: "Family Planner",
        shortName: "Planner",
        description: "Keep your family calendar and grocery lists together.",
      };
}
