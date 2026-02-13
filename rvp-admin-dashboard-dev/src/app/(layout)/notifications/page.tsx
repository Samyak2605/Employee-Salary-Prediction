"use client";
import React, { useState } from "react";
import { NotificationForm } from "./components/NotificationForm";
import { NotificationHistory } from "./components/NotificationHistory";
import { Pagination } from "./components/Pagination";
import { Notification } from "./components/types";
export default function PushNotificationDashboard() {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    sendTime: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showPreview, setShowPreview] = useState(false);
  // const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "Welcome",
      message: "Thank you for joining!",
      sendTime: "2025-10-01 10:30 AM",
      status: "Sent",
      sender: "Admin",
    },
  ]);

  const itemsPerPage = 3;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSendNotification = () => {
    const newNotification: Notification = {
      id: (notifications.length + 1).toString(),
      title: formData.title,
      message: formData.message,
      sendTime: new Date().toLocaleString(),
      status: "Sent",
      sender: "Admin",
    };

    setNotifications([newNotification, ...notifications]);
    setFormData({ title: "", message: "", sendTime: "" });
    // setTimeout(() => setShowSuccess(false), 3000);
  };

  const filteredNotifications = notifications.filter(
    (notif) =>
      (notif.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notif.message.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterStatus === "all" || notif.status === filterStatus),
  );

  const fetchPage = (page: number) => {
    setIsLoading(true);
    setCurrentPage(page);
    setTimeout(() => setIsLoading(false), 500);
  };

  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="mx-auto w-full space-y-5">
      <NotificationForm
        formData={formData}
        handleInputChange={handleInputChange}
        handleSendNotification={handleSendNotification}
        showPreview={showPreview}
        setShowPreview={setShowPreview}
      />

      <NotificationHistory
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        paginatedNotifications={paginatedNotifications}
        isLoading={isLoading}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        fetchPage={fetchPage}
        isLoading={isLoading}
        filteredNotifications={filteredNotifications}
        itemsPerPage={itemsPerPage}
      />
    </div>
  );
}
