import { redirect } from "next/navigation";

export default function Root() {
  // Fallback only: the middleware already sends "/" to /nl or /en by country. Dutch is the default.
  redirect("/nl");
}
