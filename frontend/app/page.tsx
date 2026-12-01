import { requireUser } from "../lib/auth";
import { Home } from "../components/home";

export default async function Page() {
  await requireUser();
  return <Home initialActive="Overview" />;
}
