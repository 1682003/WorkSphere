import { Home } from "../page";
import { requireUser } from "../../lib/auth";

export const instant = false;

export default async function Tasks() {
  await requireUser();
  return <Home initialActive="My Tasks" />;
}