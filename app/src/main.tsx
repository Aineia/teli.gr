import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { I18nProvider, initialLang, loadLang } from "./i18n";
import "@fontsource-variable/inter";
import "@fontsource/roboto-condensed/600.css";
import "@fontsource/roboto-condensed/700.css";
import "./index.css";
import { watchErrors } from "./lib/track";
import { initConsent } from "./lib/consent";
import { NewsNavigationProvider } from "./components/NewsLinks";
watchErrors();
initConsent();
function ReadyOnMount() {
  React.useEffect(() => { document.documentElement.classList.add("teli-ready"); }, []);
  return null;
}

// Load this page's language, then replace the compact boot screen with the app.
loadLang(initialLang()).then(() => createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ReadyOnMount />
    <I18nProvider><NewsNavigationProvider><App /></NewsNavigationProvider></I18nProvider>
  </React.StrictMode>,
));
