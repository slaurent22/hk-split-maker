import saveAs from "file-saver";

interface DownloadSplitsArgs {
  fileName: string;
  splits: string;
}

export default function downloadSplits({
  splits,
  fileName,
}: DownloadSplitsArgs): void {
  const outBlob = new Blob([splits]);
  saveAs(outBlob, `${fileName}.lss`);
}
