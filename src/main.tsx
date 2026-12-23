import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {PlayerScreen} from "./components/Screen";
import {Editor} from "./components/Editor";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {location.hash.startsWith("#players-") ? <PlayerScreen channel={location.hash.slice(1)}/> : <Editor />}
  </StrictMode>,
);
