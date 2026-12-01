import { Home } from "../../components/home";
import { requireUser } from "../../lib/auth";

export const instant = false;

export default async function Dashboard() {
  await requireUser();
  return <Home initialActive="Overview" />;
}
