import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { isSyntheticClerkKey } from "@/lib/runtime-config";
import { getSecurityHeaders } from "@/lib/security-headers";

const isInfraRoute = createRouteMatcher(["/healthz", "/readyz", "/api/config"]);

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/healthz",
  "/readyz",
  "/api/config",
]);

function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    const firstHopProto = forwardedProto.split(",")[0]?.trim().toLowerCase();
    return firstHopProto === "https";
  }
  return request.nextUrl.protocol === "https:";
}

function applySecurityHeaders(response: Response, request: NextRequest): Response {
  const securityHeaders = getSecurityHeaders({
    isHttpsRequest: isHttpsRequest(request),
  });
  for (const [headerName, headerValue] of Object.entries(securityHeaders)) {
    response.headers.set(headerName, headerValue);
  }
  return response;
}

const clerkProxyHandler = clerkMiddleware(
  async (auth, request) => {
    const isRootPath = request.nextUrl.pathname === "/";
    const isProtected = !isPublicRoute(request);

    // Skip auth() on public auth pages (/sign-in, /sign-up) where session lookup is unused
    if (!isRootPath && !isProtected) {
      return NextResponse.next();
    }

    const { userId } = await auth();

    // Signed-in Users visiting `/` redirect straight to All Tools (`/listings`)
    if (isRootPath && userId) {
      return NextResponse.redirect(new URL("/listings", request.url));
    }

    if (isProtected && !userId) {
      if (request.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
      }
      const signInUrl = new URL("/sign-in", request.url);
      const returnPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
      signInUrl.searchParams.set("redirect_url", returnPath);
      return NextResponse.redirect(signInUrl);
    }

    return NextResponse.next();
  },
  () => ({
    publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
    signInUrl: "/sign-in",
    signUpUrl: "/sign-up",
  }),
);

export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<Response> {
  // Short-circuit liveness/readiness probes and public config without invoking Clerk middleware
  if (isInfraRoute(request)) {
    return applySecurityHeaders(NextResponse.next(), request);
  }

  if (isPublicRoute(request) && isSyntheticClerkKey(process.env.CLERK_PUBLISHABLE_KEY)) {
    return applySecurityHeaders(NextResponse.next(), request);
  }

  const result = await clerkProxyHandler(request, event);
  if (result) {
    return applySecurityHeaders(result, request);
  }
  return applySecurityHeaders(NextResponse.next(), request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static Next.js assets and common static file extensions.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
