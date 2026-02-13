export interface Notification {
  id: string;
  title: string;
  message: string;
  sendTime: string;
  status: 'Sent' | 'Failed';
  sender: string;
}
