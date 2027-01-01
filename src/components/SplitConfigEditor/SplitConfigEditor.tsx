import JSON5 from "json5";
import type { editor } from "monaco-editor";
import type { ReactNode } from "react";
import { lazy, Suspense, useRef } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { useCurrentGame } from "../../hooks/index.ts";
import { cn } from "../../lib/cn.ts";
import type { Config } from "../../lib/lss.ts";
import EditorLoading from "../EditorLoading.tsx";
import { LABELS } from "../labels.ts";
import { stringifyConfig } from "../SplitMaker/utils/stringifyConfig.ts";
import tryParseConfig from "../SplitMaker/utils/tryParseConfig.ts";
import CategoryHeader from "./CategoryHeader.tsx";
import OffsetPill from "./OffsetPill.tsx";
import SplitConfigUIEditor from "./SplitConfigUIEditor.tsx";
import SplitSelect from "./SplitSelect.tsx";
import type { SplitOption } from "./SplitSelectOption.tsx";

const SplitConfigJsonEditor = lazy(
  () => import("../SplitConfigJsonEditor.tsx"),
);

interface Props {
  isGeneratingSplits: boolean;
  isLoading: boolean;
  onChange: (value: string | undefined) => void;
  toolbar?: ReactNode;
  value: string;
}

type GetParsedConfigResult =
  { success: true; parsedConfig: Partial<Config> } | { success: false };

function getParsedConfig(configInput: string): GetParsedConfigResult {
  const parsed = tryParseConfig(configInput);
  if (parsed) {
    return {
      parsedConfig: parsed,
      success: true,
    };
  }
  return { success: false };
}

export default function SplitConfigEditor(props: Props): ReactNode {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const handleEditorDidMount = (
    editorInstance: editor.IStandaloneCodeEditor,
  ): void => {
    editorRef.current = editorInstance;
  };

  const onChange = (value: string | undefined): void => {
    props.onChange(value ?? "");
  };

  const onChangeParsedConfig = (value: Partial<Config>): void => {
    onChange(stringifyConfig(value));
  };

  const onChangeSplitSelect = (split: SplitOption | null): void => {
    if (!(split && editorRef?.current)) {
      return;
    }
    const currentValue = editorRef.current.getValue();
    if (!currentValue) {
      console.error("Could not get value from editorRef");
      return;
    }
    try {
      const currentConfig = JSON5.parse<Config>(currentValue);
      currentConfig.splits.push({ id: split.value });
      editorRef.current.setValue(`${stringifyConfig(currentConfig)}\n`);
    } catch (e) {
      console.error("Failed to parse config from editor:", e);
    }
  };

  const parsedConfigResult: GetParsedConfigResult = getParsedConfig(
    props.value,
  );

  const game = useCurrentGame();

  const disabled = props.isLoading || props.isGeneratingSplits;

  return (
    <Tabs focusTabOnClick={false}>
      <TabList className="flex gap-2">
        {["UI", "JSON"].map((label) => (
          <Tab
            className="bg-primary-light/10 hover:bg-primary-dark/70 aria-selected:bg-frosted w-36 cursor-pointer rounded-t-sm py-2 text-center text-lg"
            key={label}
          >
            {label}
          </Tab>
        ))}
      </TabList>
      <div className="bg-frosted desktop:p-8 flex flex-1 flex-col gap-4 rounded-sm rounded-tl-none px-2 py-6">
        <TabPanel selectedClassName="flex flex-1 flex-col gap-4">
          {parsedConfigResult.success === true && (
            <div className={cn("mb-3 flex flex-col gap-4", "desktop:mb-12")}>
              <CategoryHeader
                disabled={disabled}
                onChange={onChangeParsedConfig}
                parsedConfig={parsedConfigResult.parsedConfig}
              />
              <div
                className={cn(
                  "flex flex-col items-baseline gap-3",
                  "desktop:flex-row",
                )}
              >
                <span className="text-primary-light text-base font-bold">
                  total of {parsedConfigResult.parsedConfig.splits?.length ?? 0}{" "}
                  splits
                </span>
                <OffsetPill
                  disabled={disabled}
                  onChange={onChangeParsedConfig}
                  parsedConfig={parsedConfigResult.parsedConfig}
                />
              </div>
            </div>
          )}
          {props.toolbar}
          {parsedConfigResult.success ? (
            <SplitConfigUIEditor
              config={parsedConfigResult.parsedConfig}
              disabled={disabled}
              game={game}
              isLoading={props.isLoading}
              onChange={onChangeParsedConfig}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-md border p-4">
              <p className="text-lg font-semibold">JSON Parse Error</p>
              <p>
                There was an issue while parsing the JSON Config, please switch
                to the JSON tab and fix the issues warned by the editor.
              </p>
            </div>
          )}
        </TabPanel>
        <TabPanel selectedClassName="flex flex-1 flex-col gap-4">
          {props.toolbar}
          <div className="flex flex-1 flex-col">
            <SplitSelect
              disabled={disabled}
              id={`split-select-${game}`}
              onChange={onChangeSplitSelect}
            />
            <div
              className={cn(
                "relative h-100 min-w-full grow border border-white",
                "[&_.monaco-editor]:bg-frosted!",
                "[&_.monaco-editor_.margin]:bg-frosted!",
                "[&_.monaco-editor-background]:bg-frosted!",
              )}
            >
              {props.isLoading ? (
                <EditorLoading label={LABELS.LOADING_CONFIGURATION} />
              ) : null}
              {props.isGeneratingSplits ? (
                <EditorLoading label={LABELS.GENERATING_SPLITS} />
              ) : null}
              <Suspense
                fallback={<EditorLoading label={LABELS.LOADING_EDITOR} />}
              >
                <SplitConfigJsonEditor
                  onChange={onChange}
                  onMount={handleEditorDidMount}
                  value={props.value}
                />
              </Suspense>
            </div>
          </div>
        </TabPanel>
      </div>
    </Tabs>
  );
}
