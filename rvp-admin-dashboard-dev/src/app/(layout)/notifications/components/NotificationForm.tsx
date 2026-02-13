import React from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NotificationPreview } from "./NotificationPreview";

interface NotificationFormProps {
  formData: {
    title: string;
    message: string;
    sendTime: string;
    scheduledDate?: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  handleSendNotification: () => void;
  showPreview: boolean;
  setShowPreview: (show: boolean) => void;
}

export const NotificationForm = ({
  formData,
  handleInputChange,
  handleSendNotification,
  showPreview,
  setShowPreview,
}: NotificationFormProps) => (
  <Card className="shadow-lg rounded-xl border">
     <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg font-semibold">
       <Send className="w-5 h-5" />
        Create New Notification
      </CardTitle>
    </CardHeader>

    <CardContent className="px-6 py-6 space-y-6">
      {/* GRID FORM */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Title */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="title">Notification Title *</Label>
          <Input
            id="title"
            name="title"
            placeholder="Enter notification title"
            value={formData.title}
            onChange={handleInputChange}
            className="focus:border-blue-500"
          />
        </div>

        {/* Message */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="message">Notification Message *</Label>
          <Textarea
            id="message"
            name="message"
            placeholder="Enter your notification message here..."
            value={formData.message}
            onChange={handleInputChange}
            rows={4}
            className="focus:border-blue-500 resize-none"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
        <NotificationPreview
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          title={formData.title}
          message={formData.message}
        />

        <Button
          onClick={handleSendNotification}
          disabled={!formData.title || !formData.message}
          className="flex items-center justify-center gap-2 bg-[#45D4B0] hover:bg-[#45D4D0] 
          flex-1 sm:flex-none py-3 text-sm sm:text-base rounded-md"
        >
          <Send className="w-4 h-4" />
          Send Notification
        </Button>
      </div>
    </CardContent>
  </Card>
);
