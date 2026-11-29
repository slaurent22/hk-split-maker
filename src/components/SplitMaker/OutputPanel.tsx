import type { ReactNode } from "react";
import { lazy, Suspense } from "react";
import ArrowButton from "../ArrowButton";
import EditorLoading from "../EditorLoading";
import { CSS_CLASS as HKSM_BUTTON_CSS_CLASS } from "../HKSMButton";
import { LABELS } from "../labels";

const SplitOutputEditor = lazy(() => import("../SplitOutputEditor"));

interface Props {
  downloadButtonsDisabled: boolean;
  onDownload: () => void;
  onDownloadILs: () => Promise<void>;
  onSplitOutputChange: (value: string | undefined) => void;
  splitOutput: string;
  splitOutputIsLoading: boolean;
}

export default function OutputPanel({
  downloadButtonsDisabled,
  onDownload,
  onDownloadILs,
  onSplitOutputChange,
  splitOutput,
  splitOutputIsLoading,
}: Props): ReactNode {
  const downloadDisabled =
    splitOutput.length === 0 || splitOutputIsLoading || downloadButtonsDisabled;

  return (
    <div className="side" id="output-section">
      <h2>Output Splits File</h2>
      <div className="output-container">
        <div className="row">
          <ArrowButton
            className={HKSM_BUTTON_CSS_CLASS.DOWNLOAD_BUTTON}
            disabled={downloadDisabled}
            id="download-splits-button"
            onClick={onDownload}
            text="Download"
          />
          <ArrowButton
            className={HKSM_BUTTON_CSS_CLASS.DOWNLOAD_BUTTON}
            disabled={downloadDisabled}
            id="download-ils-button"
            onClick={onDownloadILs}
            text="Download ILs"
          />
        </div>
        <Suspense
          fallback={
            <div className="hk-split-maker-monaco-editor">
              <EditorLoading label={LABELS.LOADING_SPLIT_OUTPUT_EDITOR} />
            </div>
          }
        >
          <SplitOutputEditor
            defaultValue={splitOutput}
            isLoading={splitOutputIsLoading}
            onChange={onSplitOutputChange}
          />
        </Suspense>
      </div>
    </div>
  );
}
