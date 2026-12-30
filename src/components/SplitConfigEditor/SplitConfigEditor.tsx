import JSON5 from "json5";
import type { editor } from "monaco-editor";
import type { ReactNode } from "react";
import { lazy, Suspense, useRef } from "react";
import type { ItemInterface } from "react-sortablejs";
import { ReactSortable } from "react-sortablejs";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { useCurrentGame } from "../../hooks";
import type { Config, Split } from "../../lib/lss";
import SplitSelect from "./SplitSelect";
import type { SplitOption } from "./SplitSelectOption";
import "react-tabs/style/react-tabs.css";
import EditorLoading from "../EditorLoading";
import { LABELS } from "../labels";
import { stringifyConfig } from "../SplitMaker/utils/stringifyConfig";
import AddFirstAutosplit from "./AddFirstAutosplit";
import EndTriggeringAutosplit from "./EndTriggeringAutosplit";
import SingleAutosplitSelect from "./SingleAutosplitSelect";

const SplitConfigJsonEditor = lazy(() => import("../SplitConfigJsonEditor"));

interface Props {
  isGeneratingSplits: boolean;
  isLoading: boolean;
  onChange: (value: string | undefined) => void;
  value: string;
}

type SplitIdItemInterface = ItemInterface & Split;

function getItemInterfaceArr(
  splits: Array<Split>,
): Array<SplitIdItemInterface> {
  return splits.map((split, index) => ({
    id: index,
    ...split,
  }));
}

function hasSplits(parsedConfig: Partial<Config>): parsedConfig is Config {
  return parsedConfig.splits ? parsedConfig.splits.length > 0 : false;
}

function splitsAreTheSame(a: Split, b: Split | undefined): boolean {
  if (!b) {
    return false;
  }
  return a.splitId === b.splitId && a.name === b.name && a.icon === b.icon;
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
      currentConfig.splits.push({ splitId: split.value });
      editorRef.current.setValue(`${stringifyConfig(currentConfig)}\n`);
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
    const splits = items.map(({ splitId, icon, name }) => ({
      icon,
      name,
      splitId,
    }));
    // ReactSortable also calls setList on mount, which is not a user edit
    const unchanged =
      splits.length === parsedConfig.splits?.length &&
      splits.every((split, i) =>
        splitsAreTheSame(split, parsedConfig?.splits?.[i]),
      );
    if (unchanged) {
      return;
    }
    // only invoke onChange if the order changed. Otherwise, merely opening the UI tab enables the Share button.
    onChangeParsedConfig({ ...parsedConfig, splits });
  };

  const disabled = props.isLoading || props.isGeneratingSplits;

  return (
    <Tabs focusTabOnClick={false}>
      <TabList>
        <Tab>JSON</Tab>
        <Tab>UI (Beta)</Tab>
      </TabList>

      <TabPanel>
        <SplitSelect
          disabled={disabled}
          id={`split-select-${game}`}
          onChange={onChangeSplitSelect}
        />
        <div className="hk-split-maker-monaco-editor">
          {props.isLoading ? (
            <EditorLoading label={LABELS.LOADING_CONFIGURATION} />
          ) : null}
          {props.isGeneratingSplits ? (
            <EditorLoading label={LABELS.GENERATING_SPLITS} />
          ) : null}
          <Suspense fallback={<EditorLoading label={LABELS.LOADING_EDITOR} />}>
            <SplitConfigJsonEditor
              onChange={onChange}
              onMount={handleEditorDidMount}
              value={props.value}
            />
          </Suspense>
        </div>
      </TabPanel>
      <TabPanel>
        {game === "hollowknight" && (
          <EndTriggeringAutosplit
            disabled={disabled}
            onChange={onChangeParsedConfig}
            parsedConfig={parsedConfig}
          />
        )}
        {hasSplits(parsedConfig) ? (
          <ReactSortable
            dragClass="autosplits-sortable-drag-class"
            ghostClass="autosplits-sortable-ghost-class"
            list={getItemInterfaceArr(parsedConfig.splits)}
            setList={sortableSetList}
          >
            {parsedConfig.splits.map((split, index) => (
              <SingleAutosplitSelect
                disabled={disabled}
                id={`single-autosplit-select-${index}`}
                index={index}
                // biome-ignore lint/suspicious/noArrayIndexKey: designing a robust unique-key system for this list is too complicated for now
                key={index}
                onChange={onChangeParsedConfig}
                parsedConfig={parsedConfig}
                splitId={split.splitId}
              />
            ))}
          </ReactSortable>
        ) : (
          <AddFirstAutosplit
            onChange={onChangeParsedConfig}
            parsedConfig={parsedConfig}
          />
        )}
      </TabPanel>
    </Tabs>
  );
}
