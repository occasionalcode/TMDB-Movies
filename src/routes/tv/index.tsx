import { TVDashboard } from "@/component/tv";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/tv/")({
  component: RouteComponent,
});

function RouteComponent() {
  useEffect(() => { document.title = "NEFELIX | TV Shows"; }, []);
  return <TVDashboard />;
}
