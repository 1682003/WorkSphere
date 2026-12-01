import { requireUser } from "../lib/auth";
import { Home } from "../components/home";

export const instant = false;

export default async function Page() {
  await requireUser();
  return <Home initialActive="Overview" />;
}
