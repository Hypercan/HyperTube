import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicRequest } from "@/lib/access";
import { touchSession } from "@/lib/session-capacity";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function proxy(request: NextRequest) {
  if (isPublicRequest(request.nextUrl.pathname, request.method)) {
    return NextResponse.next();
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Auth yapılandırılmadı" }, { status: 503 });
    }
    return NextResponse.redirect(new URL("/giris", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const bypass = request.nextUrl.pathname === "/bekleme" || request.nextUrl.pathname === "/api/session/status";
    const slot = bypass || (await touchSession(user.id));
    if (!slot) {
      if (request.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Giriş kuyruğu" }, { status: 503 });
      }
      return NextResponse.redirect(new URL("/bekleme", request.url));
    }
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }
  const login = new URL("/giris", request.url);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!giris|auth|api/cron|api/session|_next/static|_next/image|favicon.ico).*)"],
};