import { Dashboard } from "@/component/dashboard";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/movies/")({
  component: RouteComponent,
});

function RouteComponent() {
  useEffect(() => { document.title = "NEFELIX | Movies"; }, []);
  return <Dashboard />;
}
