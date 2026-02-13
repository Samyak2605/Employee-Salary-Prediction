import jwt from "jsonwebtoken";
import { NEXTAUTH_SECRET } from "../config/config";

const SOCKET_TOKEN_SECRET = NEXTAUTH_SECRET || "socket-secret-key";

export interface SocketTokenPayload {
  userId: number;
  username: string;
  email: string;
  role: string;
  permissions: string[];
}

/**
 * Generate a JWT token for WebSocket authentication
 * @param user - User data to encode in the token
 * @returns JWT token string
 */
export function generateSocketToken(user: SocketTokenPayload): string {
  return jwt.sign(
    {
      userId: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
    },
    SOCKET_TOKEN_SECRET,
    {
      expiresIn: "7d", // Token expires in 7 days
    },
  );
}

/**
 * Verify and decode a JWT token for WebSocket authentication
 * @param token - JWT token string
 * @returns Decoded token payload or null if invalid
 */
export function verifySocketToken(
  token: string,
): SocketTokenPayload | null {
  try {
    const decoded = jwt.verify(token, SOCKET_TOKEN_SECRET) as SocketTokenPayload;
    return decoded;
  } catch (error) {
    console.error("Socket token verification error:", error);
    return null;
  }
}

