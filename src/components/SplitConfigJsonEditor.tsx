// Don't add a runtime import from "monaco-editor" (e.g. for Uri). It loads a
// second copy of Monaco that overwrites the global one used by this editor.
// Type-only imports are fine.
import type { Monaco, OnChange, OnMount } from "@monaco-editor/react";
import Editor, { useMonaco } from "@monaco-editor/react";
import type { ReactNode } from "react";
import { useCallback, useEffect } from "react";
import { useCurrentGame } from "../hooks/index.ts";
import HKSplitConfigSchema from "../schema/hollowknight/splits.schema.ts";
import SSSplitConfigSchema from "../schema/silksong/splits.schema.ts";
import EditorLoading from "./EditorLoading.tsx";
import { LABELS } from "./labels.ts";

type SplitConfigSchema =
  typeof HKSplitConfigSchema | typeof SSSplitConfigSchema;

function configureSchema(monaco: Monaco, schema: SplitConfigSchema): void {
  monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
    schemas: [{ fileMatch: [schema.$id], schema, uri: schema.$id }],
    validate: true,
  });
}

interface Props {
  onChange: OnChange;
  onMount: OnMount;
  value: string;
}

export default function SplitConfigJsonEditor(props: Props): ReactNode {
  const game = useCurrentGame();
  const schema =
    game === "hollowknight" ? HKSplitConfigSchema : SSSplitConfigSchema;
  const monaco = useMonaco();
  // Keep this callback stable. The effect below calls setDiagnosticsOptions,
  // which restarts the JSON worker. If this function is recreated on every render,
  // that happens on every keystroke and suggestions stop appearing as you type
  // (Ctrl+Space still works, so the breakage is easy to miss).
  const handleEditorWillMount = useCallback(
    (instance: Monaco): void => configureSchema(instance, schema),
    [schema],
  );
  useEffect(() => {
    if (monaco) {
      handleEditorWillMount(monaco);
    }
  }, [monaco, handleEditorWillMount]);

  return (
    <Editor
      beforeMount={handleEditorWillMount}
      defaultLanguage="json"
      // Re-render on game switch to avoid stale content
      key={schema.$id}
      loading={<EditorLoading label={LABELS.LOADING_EDITOR} />}
      onChange={props.onChange}
      onMount={props.onMount}
      options={{
        minimap: {
          enabled: false,
        },
      }}
      path={schema.$id}
      theme="vs-dark"
      value={props.value}
    />
  );
}
