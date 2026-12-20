import { createContext, useContext } from "react";

export const EditionThemeContext = createContext(null);

export const useThemeEdition = () => useContext(EditionThemeContext);
