import { ast, defineRule, registerDiagnostic } from "@biomejs/runtime/plugin";

const BARE_DEFAULT_EXPORT =
  /^export\s+default\s+[\p{L}_$][\p{L}\p{N}_$]*\s*;?$/u;

export const inlineDefaultExport = defineRule({
  query: ast("JS_EXPORT"),
  // biome-ignore lint/nursery/useExplicitType: I can't be bothered
  run(node, ctx): void {
    if (ctx.filePath.endsWith(".d.ts")) {
      return;
    }
    if (!BARE_DEFAULT_EXPORT.test(node.text.trim())) {
      return;
    }
    registerDiagnostic(
      node,
      "error",
      "Declare the component inline with `export default function Name() {}` instead of a separate default export.",
    );
  },
});
