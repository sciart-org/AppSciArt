import { Route, Routes, useLocation } from "react-router";
import styles from "./App.module.css";

import AppFooter from "../components/layout/AppFooter";
import AppNavbar from "../components/layout/AppNavbar";
import NotFound from "../features/errors/NotFound";
import Editions from "../features/editions/Editions";
import Login from "../features/auth/Login";
import tokenService from "../utils/token.service.js";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import Profile from "../features/auth/Profile";
import AuthCallback from "../features/auth/AuthCallback";
import Hackathons from "../features/hackathons/Hackathons";
import Format from "../features/hackathons/Format";
import RegistrationEntry from "../features/auth/RegistrationEntry";
import JoinHackathon from "../features/hackathons/JoinHackathon";
import { Message } from "../components/ui/Message";
import Collection from "../features/products/collections/Collection";
import FruitDetails from "../features/products/details/FruitDetails";
import FlowerDetails from "../features/products/details/FlowerDetails";
import Unauthorized from "../features/errors/Unauthorized";
import HomeRouter from "../features/home/HomeRouter";
import Forbidden from "../features/errors/Forbidden";
import SeedRouter from "../features/products/details/SeedRouter";
import EditionRouter from "../features/editions/EditionRouter";
import Scientists from "../features/users/scientists/Scientists";
import EditionCreate from "../features/editions/EditionCreate";
import HackathonCreate from "../features/hackathons/HackathonCreate";
import HackathonRouter from "../features/hackathons/HackathonRouter";
import { scrollToTop } from "../utils/commonUtils";
import CreateSeed from "../features/products/creators/CreateSeed";
import useEditionTheme from "./useEditionTheme";
import { EditionThemeContext } from "./EditionThemeContext";
import Loading from "../components/ui/Loading";

const LegalDocument = lazy(() => import("../features/legal/LegalDocument"));

function ScrollToTopWrapper({ children }) {
  const location = useLocation();

  useLayoutEffect(() => {
    scrollToTop(0);
  }, [location.pathname]);

  return children;
}

function App() {
  const [user, setUser] = useState(tokenService.getUser());
  const [justRegistered, setJustRegistered] = useState(false);
  const location = useLocation();
  const { themeEdition, themeReady } = useEditionTheme();

  useEffect(() => {
    if (!tokenService.checkToken()) {
      setUser(undefined);
    }
  }, [location]);

  const refreshSession = () => {
    const foundUser = tokenService.getUser();
    setUser(foundUser);
    setJustRegistered(true);
  };

  const publicRoutes = (
    <>
      <Route path="*" element={<NotFound />} />
      <Route path="/" element={<HomeRouter />} />
      <Route path="/not-found" element={<NotFound resource={true} />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/forbidden" element={<Forbidden />} />
      <Route path="/editions" element={<Editions />} />
      <Route path="/editions/:editionId" element={<EditionRouter />} />
      <Route path="/hackathons" element={<Hackathons />} />
      <Route path="/about-the-hackathon" element={<Format />} />
      <Route path="/hackathons/:hackathonId/join" element={<JoinHackathon />} />
      <Route
        path="/signup/complete/:earlySignupId"
        element={
          <RegistrationEntry
            isCompleting={true}
            refreshSession={refreshSession}
            justRegistered={justRegistered}
            setJustRegistered={setJustRegistered}
          />
        }
      />
      <Route path="/seeds" element={<Collection itemName="seed" />} />
      <Route path="/flowers" element={<Collection itemName="flower" />} />
      <Route path="/fruits" element={<Collection itemName="fruit" />} />
      <Route path="/seeds/:seedId" element={<SeedRouter />} />
      <Route path="/flowers/:flowerId" element={<FlowerDetails />} />
      <Route path="/fruits/:fruitId" element={<FruitDetails />} />
      <Route path="/legal/:documentName" element={<LegalDocument />} />
    </>
  );

  const unauthenticatedRoutes = (
    <>
      {!user && (
        <>
          <Route path="/signin" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
        </>
      )}
      {(!user || justRegistered) && (
        <Route
          path="/signup"
          element={
            <RegistrationEntry
              isCompleting={false}
              refreshSession={refreshSession}
              justRegistered={justRegistered}
              setJustRegistered={setJustRegistered}
            />
          }
        />
      )}
    </>
  );

  const authenticatedRoutes = (
    <>
      {user && (
        <>
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/hackathons/:hackathonId"
            element={<HackathonRouter />}
          />
        </>
      )}
    </>
  );

  const staffRoutes = (
    <>
      {user && user.roles.includes("staff") && (
        <>
          <Route path="/users/scientists" element={<Scientists />} />
          <Route path="/editions/create" element={<EditionCreate />} />
          <Route path="/hackathons/create" element={<HackathonCreate />} />
        </>
      )}
    </>
  );

  const scientistRoutes = (
    <>
      {user && user.roles.includes("inspiring_scientist") && (
        <Route path="/seeds/create" element={<CreateSeed />} />
      )}
    </>
  );

  if (!themeReady) return null;

  return (
    <EditionThemeContext.Provider value={themeEdition}>
      <ScrollToTopWrapper>
        <Message />
        <AppNavbar />
        <main className={styles.main}>
          <Suspense fallback={<Loading />}>
            <Routes>
              {publicRoutes}
              {unauthenticatedRoutes}
              {authenticatedRoutes}
              {scientistRoutes}
              {staffRoutes}
            </Routes>
          </Suspense>
        </main>
        <AppFooter />
      </ScrollToTopWrapper>
    </EditionThemeContext.Provider>
  );
}

export default App;
