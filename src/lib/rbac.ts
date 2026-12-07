import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export function hasPermission(user: CurrentUser, permissionCode: string): boolean {
  if (user.roleCode === "super_admin") return true;
  return user.permissions.includes(permissionCode);
}

export async function requireAuth(permissionCode?: string): Promise<
  | { user: CurrentUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      ),
    };
  }

  if (permissionCode && !hasPermission(user, permissionCode)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: `Forbidden. Missing permission: ${permissionCode}` },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}
