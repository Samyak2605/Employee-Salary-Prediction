import { verifySocketToken } from "../lib/socket-token";

/**
 * Verify socket token from Socket.IO handshake
 * @param token - JWT token string from socket.handshake.auth.token
 * @returns User object if authenticated, null otherwise
 */
export function verifySocketAuth(
  token: string | undefined,
): { userId: number; username: string; email: string; role: string; permissions: string[] } | null {
  if (!token) {
    return null;
  }

  try {
    const decoded = verifySocketToken(token);
    
    if (!decoded) {
      return null;
    }

    return {
      userId: decoded.userId,
      username: decoded.username,
      email: decoded.email,
      role: decoded.role,
      permissions: decoded.permissions,
    };
  } catch (error) {
    console.error("Error verifying socket token:", error);
    return null;
  }
}

