import { getServerSession } from "next-auth"
import { authOptions } from "./config"

/**
 * Get the current server-side session.
 * Use in Server Components and Route Handlers.
 */
export async function getServerAuthSession() {
  return getServerSession(authOptions)
}
