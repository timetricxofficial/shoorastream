import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "shoorastream-dev-secret-change-me";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Extracts userId from request cookies.
 * Returns null if not authenticated.
 */
export function getUserFromRequest(request) {
  const token =
    request.cookies?.get("token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;

  return verifyToken(token);
}
