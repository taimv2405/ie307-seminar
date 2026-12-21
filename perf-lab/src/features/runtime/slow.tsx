import { StatsDemo } from "./stats-demo";
import { runOnJsThread } from "./stats-legacy";

export function RuntimeSlow() {
  return <StatsDemo compute={runOnJsThread} />;
}
