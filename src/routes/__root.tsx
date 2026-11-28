import NavBar from "@/layouts/-Navbar";
import NavigationProgress from "@/layouts/-NavigationProgress";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

function RootComponent() {
  return (
    <div className="min-h-dvh bg-[#020713]">
      <NavigationProgress />
      <NavBar />
      <Outlet />
      <TanStackRouterDevtools />
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
