import type { ReactNode } from "react";
import { lazy, Suspense } from "react";
import DownloadButton from "../Buttons/DownloadButton";
import EditorLoading from "../EditorLoading";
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
          <DownloadButton
            disabled={downloadDisabled}
            id="download-splits-button"
            onClick={onDownload}
            text="Download"
          />
          <DownloadButton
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
