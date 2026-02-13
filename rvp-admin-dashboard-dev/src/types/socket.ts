export interface SocketUser {
  userId: number;
  username: string;
  email: string;
  role: string;
  permissions: string[];
}

declare module "socket.io" {
  interface SocketData {
    user: SocketUser;
  }
}
