import { notFound } from "next/navigation";

/** Sends unknown addresses to the branded, translated not-found page. */
export default function CatchAll() {
  notFound();
}
