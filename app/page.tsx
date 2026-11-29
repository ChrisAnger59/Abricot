import { redirect } from "next/navigation";

/**
 * The home address has no page of its own: it redirects (the proxy then sends a signed-in user
 * to the dashboard).
 */
function Home() {
  redirect("/login");
}

export default Home;