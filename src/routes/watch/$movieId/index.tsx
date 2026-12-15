import { createFileRoute } from "@tanstack/react-router";
import WatchDashboard from "../../../component/watch/-WatchDashboard";
import { z } from "zod";

const watchSearchSchema = z.object({
  server: z.string().optional(),
});

export const Route = createFileRoute("/watch/$movieId/")({
  validateSearch: watchSearchSchema,
  component: () => <WatchIndex />,
});

function WatchIndex() {
  const { movieId } = Route.useParams();
  const { server } = Route.useSearch();
  return <WatchDashboard movieId={movieId} server={server} />;
}
