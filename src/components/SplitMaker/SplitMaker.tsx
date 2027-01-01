import type { ReactNode } from "react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentGame } from "../../hooks/index.ts";
import type { ModalAPI } from "../../hooks/useModal.tsx";
import { getCategoryDirectory } from "../../lib/categories.ts";
import Loader from "../Loader.tsx";
import getInitialConfigJSON from "./utils/getInitialConfigJSON.ts";
import loadBuiltin from "./utils/loadBuiltin.ts";
import onUserEditGenerator from "./utils/onUserEditGenerator.ts";

const Configuration = lazy(() => import("./Configuration.tsx"));
const InputPanel = lazy(() => import("./InputPanel.tsx"));

interface Props {
  modalAPI: ModalAPI;
}

export default function SplitMaker({ modalAPI }: Props): ReactNode {
  const game = useCurrentGame();
  const [searchParams, setSearchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState("{}");
  const [includeIcons, setIncludeIcons] = useState(true);
  const [configInputIsLoading, setConfigInputIsLoading] = useState(false);
  const [isDownloadLoading, setIsDownloadLoading] = useState(false);
  const [shareButtonDisabled, setShareButtonDisabled] = useState(true);
  const builtin = searchParams.get("builtin") ?? undefined;
  const categories = getCategoryDirectory(game);
  // Stable identity (useCallback in useModal). Do NOT put the whole modalAPI in
  // an effect dependency array: it changes whenever the modal state changes.
  const { showError } = modalAPI;

  // Load the initial config once on mount. The functional update keeps this from
  // clobbering a builtin or user edit that lands before the initial load resolves.
  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-only
  useEffect(() => {
    let cancelled = false;
    // biome-ignore lint/nursery/useReactCompiler: this makes sense
    setConfigInputIsLoading(true);
    const cleanup = (): void => {
      setConfigInputIsLoading(false);
      cancelled = true;
    };
    // biome-ignore lint/nursery/noFloatingPromises: valid inside useEffect
    getInitialConfigJSON(game, searchParams)
      .then((json) => {
        if (!cancelled) {
          setConfigInput((prev) => (prev === "{}" ? json : prev));
        }
      })
      .finally(cleanup);
    return cleanup;
  }, []);

  useEffect(
    () =>
      loadBuiltin({
        builtin,
        categories,
        game,
        setConfigInput,
        setConfigInputIsLoading,
        setShareButtonDisabled,
        showError,
      }),
    [builtin, categories, game, showError],
  );

  // Called only by the editor
  const onUserEdit = onUserEditGenerator({
    game,
    setConfigInput,
    setSearchParams,
    setShareButtonDisabled,
  });

  return (
    <div className="desktop:flex-row flex min-h-0 flex-1 flex-col gap-8">
      <Suspense fallback={<Loader />}>
        <Configuration
          configInput={configInput}
          game={game}
          includeIcons={includeIcons}
          isDownloadLoading={isDownloadLoading}
          modalAPI={modalAPI}
          setConfigInput={setConfigInput}
          setConfigInputIsLoading={setConfigInputIsLoading}
          setIncludeIcons={setIncludeIcons}
          setIsDownloadLoading={setIsDownloadLoading}
          shareButtonDisabled={shareButtonDisabled}
        />
      </Suspense>
      <div className="flex w-full min-w-0 flex-col">
        <Suspense fallback={<Loader />}>
          <InputPanel
            configInput={configInput}
            configInputIsLoading={configInputIsLoading}
            game={game}
            isDownloadLoading={isDownloadLoading}
            modalAPI={modalAPI}
            onUserEdit={onUserEdit}
          />
        </Suspense>
      </div>
    </div>
  );
}
