import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || process.env.MOBILE_JWT_SECRET || "sabarinepal-mobile-secret-key"
);

const EXPIRY = "7d"; // 7 days

export interface MobileTokenPayload {
  id: string;
  email: string;
  role: string;
  name: string;
}

/**
 * Sign a JWT token for mobile auth.
 */
export async function signMobileToken(payload: MobileTokenPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(EXPIRY)
    .sign(SECRET);
}

/**
 * Verify a JWT token and return the payload.
 */
export async function verifyMobileToken(token: string): Promise<MobileTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      id: payload.id as string,
      email: payload.email as string,
      role: payload.role as string,
      name: payload.name as string,
    };
  } catch {
    return null;
  }
}
