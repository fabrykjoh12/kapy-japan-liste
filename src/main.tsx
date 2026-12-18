import { createRoot } from "react-dom/client";
import { BucketApp } from "./bucket-app";

const root = document.getElementById("root");
if (root) createRoot(root).render(<BucketApp />);
