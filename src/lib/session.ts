import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { notFound, redirect } from "next/navigation";

export type Session = {
  userId: string;
  role: "BUYER" | "VENDOR" | "ADMIN";
};

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return new TextEncoder().encode(value);
}

function isRole(value: unknown): value is Session["role"] {
  return value === "BUYER" || value === "VENDOR" || value === "ADMIN";
}

export async function setSession(session: Session) {
  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  (await cookies()).delete("session");
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.userId !== "string" || !isRole(payload.role)) return null;
    return { userId: payload.userId, role: payload.role };
  } catch {
    return null;
  }
}

export async function requireSession(loginRedirect = "/login"): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(loginRedirect);

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  if (!user || user.role !== session.role) redirect(loginRedirect);

  return session;
}

export async function requireRole(role: Session["role"], loginRedirect = "/login"): Promise<Session> {
  const session = await requireSession(loginRedirect);
  if (session.role !== role) notFound();
  return session;
}