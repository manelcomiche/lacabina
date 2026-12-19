import type { Action } from "./types";

// Munito models tried per action, in order (one per attempt, three at most).
// All run in the EU region with zero data retention and no training. Picked after
// benchmarking Catalan quality, JSON validity and latency (November 2026):
// DeepSeek-V4.1-Flash first for its free-tier headroom (200 req/min, 0.4–0.8 s),
// then GLM-5.3-Flash and Qwen3.8-27B (10/10 valid, the most natural Catalan).
// Left out: Kolibri 1 (let Spanish through), DeepSeek-V4-Flash (dropped words in
// dates) and Gemma 4 12B (slower, more grammar slips).
const V41 = "deepseek-ai/deepseek-v4.1-flash-1017";
const GLM = "zai-org/glm-5.3-flash";
const QWEN = "qwen/qwen3.8-27b";
export const MODEL_CHAINS: Record<Action, string[]> = {
  tasks: [V41, GLM, QWEN],
  explain: [V41, GLM, QWEN],
  profile: [V41, GLM, QWEN],
  flight: [V41, GLM, QWEN],
  workshop: [V41, GLM, QWEN],
};
