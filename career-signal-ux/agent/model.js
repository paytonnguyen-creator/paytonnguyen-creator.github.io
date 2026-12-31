import { Wllama } from "./index.min.js";
const url =
  "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf";
let model;
export async function start(progress, abortSignal) {
  if (model) return;
  const engine = new Wllama({
    "single-thread/wllama.wasm": new URL("./wllama.wasm", import.meta.url).href,
  });
  try {
    await engine.loadModelFromUrl(url, {
      n_ctx: 2048,
      n_threads: 1,
      n_batch: 256,
      abortSignal,
      progressCallback: ({ loaded, total }) =>
        progress(Math.round((100 * loaded) / (total || 491400032))),
    });
    model = engine;
  } catch (e) {
    try {
      await engine.exit();
    } catch {}
    throw e;
  }
}
export async function generate(context, question, emit, abortSignal) {
  const clean = (s) => s.replaceAll("<|", "").slice(0, 3200);
  const example =
    /\b(example|sample|project|portfolio|projects|examples)\b/i.test(question);
  const school = context.split("\n")[0];
  const facts = example
    ? context
        .split("\n")
        .slice(1)
        .filter((line) => !line.includes(school))
        .join("\n")
    : context;
  const instruction = example
    ? 'Give a hypothetical practice exercise in the second person. Start with "You could". Do not name any institution or describe past events.'
    : "";
  const prompt =
    "<|im_start|>system\nYou are Signal AI, a precise college career coach. Answer the last question in under 95 words. Use the supplied notes for facts. Give one specific actionable example. Never invent outcomes, salaries, classes, or student achievements. If the notes lack a fact say so. " +
    instruction +
    "<|im_end|>\n<|im_start|>user\nNotes:\n" +
    clean(facts) +
    "\nQuestion: " +
    clean(question).slice(0, 500) +
    "<|im_end|>\n<|im_start|>assistant\n";
  const answer = await model.createCompletion(prompt, {
    nPredict: 165,
    sampling: { temp: 0.25, top_k: 20 },
    stopTokens: [151645, 151643],
    abortSignal,
    onNewToken: (_, __, text) => {
      if (!example) emit(text);
    },
  });

  if (!example) return answer;
  const unsupported =
    [school, school.split(" ").at(-1)].some(
      (name) => name && answer.toLowerCase().includes(name.toLowerCase()),
    ) ||
    /\b(university|college|students at|my team|we worked|i worked|involved|conducted)\b/i.test(
      answer,
    );
  const project = facts.match(/Project idea · ([^\n]+)/)?.[1];
  if (unsupported || !answer.trim())
    return project
      ? "Hypothetical practice project from the career library · " + project
      : "I couldn’t verify the example. Check the linked research notes or ask for a project plan.";
  return "Hypothetical practice idea · " + answer;
}
