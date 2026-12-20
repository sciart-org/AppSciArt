import { useEffect, useLayoutEffect, useState } from "react";
import { editionThemeTokens, pickThemeEdition } from "../utils/editionTheme";
import useFetcher from "../utils/useFetcher";

const NO_ERROR = null;
const ignoreError = () => {};
const SAVED_THEME_KEY = "editionTheme";
const MAX_WAIT_FOR_THEME_MS = 1500;

const readSavedThemeEdition = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_THEME_KEY));
  } catch {
    return null;
  }
};

const saveThemeEdition = (edition) => {
  if (!edition) {
    localStorage.removeItem(SAVED_THEME_KEY);
    return;
  }
  const { id, name, year, shortDescription, primaryColor, secondaryColor } =
    edition;
  localStorage.setItem(
    SAVED_THEME_KEY,
    JSON.stringify({
      id,
      name,
      year,
      shortDescription,
      primaryColor,
      secondaryColor,
    }),
  );
};

const isSameThemeEdition = (edition, otherEdition) =>
  JSON.stringify(edition) === JSON.stringify(otherEdition);

const applyTokens = (tokens) => {
  Object.entries(tokens).forEach(([token, value]) =>
    document.documentElement.style.setProperty(token, value),
  );
};

const removeTokens = (tokens) => {
  Object.keys(tokens).forEach((token) =>
    document.documentElement.style.removeProperty(token),
  );
};

export default function useEditionTheme() {
  const [themeEdition, setThemeEdition] = useState(readSavedThemeEdition);
  const [themeReady, setThemeReady] = useState(() => themeEdition !== null);
  const { fetcher } = useFetcher(NO_ERROR, ignoreError);

  useEffect(() => {
    const stopWaiting = setTimeout(
      () => setThemeReady(true),
      MAX_WAIT_FOR_THEME_MS,
    );
    Promise.resolve(
      fetcher({
        url: "editions",
        asGuest: true,
        onSuccess: (editions) => {
          const edition = pickThemeEdition(editions);
          saveThemeEdition(edition);
          const savedEdition = readSavedThemeEdition();
          setThemeEdition((current) =>
            isSameThemeEdition(current, savedEdition) ? current : savedEdition,
          );
        },
      }),
    ).finally(() => {
      clearTimeout(stopWaiting);
      setThemeReady(true);
    });
    return () => clearTimeout(stopWaiting);
  }, []);

  useLayoutEffect(() => {
    if (!themeEdition) return;
    const tokens = editionThemeTokens(themeEdition);
    applyTokens(tokens);
    return () => removeTokens(tokens);
  }, [themeEdition]);

  return { themeEdition, themeReady };
}
