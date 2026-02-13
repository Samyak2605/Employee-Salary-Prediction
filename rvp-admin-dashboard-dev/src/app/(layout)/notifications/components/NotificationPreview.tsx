import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Bell, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NotificationPreviewProps {
  showPreview: boolean;
  setShowPreview: (open: boolean) => void;
  title?: string;
  message?: string;
}

export const NotificationPreview = ({ showPreview, setShowPreview, title, message }: NotificationPreviewProps) => (
  <Dialog open={showPreview} onOpenChange={setShowPreview}>
    <DialogTrigger asChild>
      <Button variant="outline" className="flex items-center gap-2 border-slate-300">
        <Eye className="w-4 h-4" />
        Preview
      </Button>
    </DialogTrigger>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>Notification Preview</DialogTitle>
        <DialogDescription>How your notification will appear to users</DialogDescription>
      </DialogHeader>
      <div className="p-4 rounded-lg border border-slate-200">
        <div className="flex items-start gap-3">
          <div className="bg-[#45D4B0] p-2 rounded-full">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-[#45D4B0]">{title || 'Notification Title'}</h4>
            <p className="text-sm text-slate-600 mt-1">{message || 'Notification message will appear here...'}</p>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);
