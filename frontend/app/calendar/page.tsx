import { Home } from "../../components/home";
import { requireUser } from "../../lib/auth";

export const instant = false;

export default async function Calendar() {
  await requireUser();
  return <Home initialActive="Calendar" />;
}
