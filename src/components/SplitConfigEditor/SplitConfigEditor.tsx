import JSON5 from "json5";
import type { editor } from "monaco-editor";
import type { PropsWithChildren, ReactNode } from "react";
import { lazy, Suspense, useRef } from "react";
import type { ItemInterface } from "react-sortablejs";
import { ReactSortable } from "react-sortablejs";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { useCurrentGame } from "../../hooks";
import type { Config } from "../../lib/lss";
import EditorLoading from "../EditorLoading";
import { LABELS } from "../labels";
import AddAutosplit from "./AddAutosplit";
import AddFirstAutosplit from "./AddFirstAutosplit";
import EndTriggeringAutosplit from "./EndTriggeringAutosplit";
import SingleAutosplitSelect from "./SingleAutosplitSelect";
import SplitSelect from "./SplitSelect";
import type { SplitOption } from "./SplitSelectOption";

const SplitConfigJsonEditor = lazy(() => import("../SplitConfigJsonEditor"));

interface Props extends PropsWithChildren {
  isGeneratingSplits: boolean;
  isLoading: boolean;
  onChange: (value: string | undefined) => void;
  value: string;
}

type SplitIdItemInterface = ItemInterface & { splitId: string };

function getItemInterfaceArr(
  splitIds: Array<string>,
): Array<SplitIdItemInterface> {
  return splitIds.map((splitId, index) => ({
    id: index,
    splitId,
  }));
}

function hasSplits(parsedConfig: Partial<Config>): parsedConfig is Config {
  return parsedConfig.splitIds ? parsedConfig.splitIds.length > 0 : false;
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
    onChange(JSON.stringify(value, null, 4));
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
      currentConfig.splitIds.push(split.value);
      editorRef.current.setValue(`${JSON.stringify(currentConfig, null, 4)}\n`);
    } catch (e) {
      console.error("Failed to parse config from editor:", e);
    }
  };

  let parsedConfig: Partial<Config> = {};
  try {
    parsedConfig = JSON5.parse(props.value);
  } catch (e) {
    console.error(e);
  }

  const game = useCurrentGame();

  const sortableSetList = (items: Array<SplitIdItemInterface>): void => {
    const splitIds = items.map(({ splitId }) => splitId);
    // ReactSortable also calls setList on mount, which is not a user edit
    const unchanged =
      splitIds.length === parsedConfig.splitIds?.length &&
      splitIds.every((id, i) => id === parsedConfig.splitIds?.[i]);
    if (unchanged) {
      return;
    }
    // only invoke onChange if the order changed. Otherwise, merely opening the UI tab enables the Share button.
    onChangeParsedConfig({ ...parsedConfig, splitIds });
  };

  const disabled = props.isLoading || props.isGeneratingSplits;

  return (
    <Tabs className="flex flex-1 flex-col" focusTabOnClick={false}>
      <TabList className="flex gap-1">
        {["UI", "JSON"].map((label) => (
          <Tab
            className="bg-primary-dark hover:bg-primary-dark/70 w-36 cursor-pointer rounded-t-sm py-2 text-center text-lg aria-selected:bg-black/30"
            key={label}
          >
            {label}
          </Tab>
        ))}
      </TabList>
      <div className="flex flex-1 flex-col rounded-sm rounded-tl-none bg-black/30 p-8">
        <div className="mb-12 flex items-baseline gap-3">
          <h2>
            <span className="text-2xl font-normal">List of splits</span>
          </h2>
          <span className="text-primary-light text-base font-bold">
            total of {parsedConfig.splitIds?.length ?? 0} splits
          </span>
        </div>
        {props.children}
        <TabPanel selectedClassName="flex flex-1 flex-col">
          {hasSplits(parsedConfig) ? (
            <>
              <AddAutosplit
                index={-1}
                label="Add split at the start"
                onChange={onChangeParsedConfig}
                parsedConfig={parsedConfig}
              />
              <ReactSortable
                dragClass="bg-black/50"
                ghostClass="bg-black/50"
                list={getItemInterfaceArr(parsedConfig.splitIds)}
                setList={sortableSetList}
              >
                {parsedConfig.splitIds.map((splitId, index) => (
                  <SingleAutosplitSelect
                    disabled={disabled}
                    id={`single-autosplit-select-${index}`}
                    index={index}
                    // biome-ignore lint/suspicious/noArrayIndexKey: designing a robust unique-key system for this list is too complicated for now
                    key={index}
                    onChange={onChangeParsedConfig}
                    parsedConfig={parsedConfig}
                    splitId={splitId}
                  />
                ))}
              </ReactSortable>
            </>
          ) : (
            <AddFirstAutosplit
              onChange={onChangeParsedConfig}
              parsedConfig={parsedConfig}
            />
          )}
          {game === "hollowknight" && (
            <EndTriggeringAutosplit
              disabled={disabled}
              onChange={onChangeParsedConfig}
              parsedConfig={parsedConfig}
            />
          )}
        </TabPanel>
        <TabPanel selectedClassName="flex flex-1 flex-col">
          <SplitSelect
            disabled={disabled}
            id={`split-select-${game}`}
            onChange={onChangeSplitSelect}
          />
          <div className="hk-split-maker-monaco-editor grow">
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
        </TabPanel>
      </div>
    </Tabs>
  );
}
