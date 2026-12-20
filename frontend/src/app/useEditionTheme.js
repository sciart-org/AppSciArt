import { useLayoutEffect, useState } from "react";
import { useLocation } from "react-router";
import { editionThemeTokens, pickThemeEdition } from "../utils/editionTheme";
import { MOCK_EDITIONS_BY_THEME } from "../features/editions/mockEditionThemes";

const THEME_PARAM = "theme";
const THEME_STORAGE_KEY = "mockEditionTheme";
const NO_THEME = "none";
const readMockThemeKey = (search) => {
  const themeKeyFromUrl = new URLSearchParams(search).get(THEME_PARAM);
  if (themeKeyFromUrl) {
    sessionStorage.setItem(THEME_STORAGE_KEY, themeKeyFromUrl);
    return themeKeyFromUrl;
  }
  return sessionStorage.getItem(THEME_STORAGE_KEY) ?? NO_THEME;
};

const mockActiveEditions = (themeKey) => {
  const mockEdition = MOCK_EDITIONS_BY_THEME[themeKey];
  if (!mockEdition) return [];
  return [mockEdition];
};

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
  const location = useLocation();
  const [themeEdition, setThemeEdition] = useState(null);

  useLayoutEffect(() => {
    const themeKey = readMockThemeKey(location.search);
    const edition = pickThemeEdition(mockActiveEditions(themeKey));
    setThemeEdition(edition);
    if (!edition) return;

    const tokens = editionThemeTokens(edition);
    applyTokens(tokens);
    return () => removeTokens(tokens);
  }, [location.search]);

  return themeEdition;
}
