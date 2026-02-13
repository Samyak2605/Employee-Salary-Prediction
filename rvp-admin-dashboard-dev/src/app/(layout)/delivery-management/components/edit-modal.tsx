"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface EditModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (newQuantity: number | null, comment: string) => void;
  currentQuantity: number | null;
  customerName: string;
  date: string;
}

export function EditModal({
  open,
  onClose,
  onSave,
  currentQuantity,
  customerName,
  date,
}: EditModalProps) {
  const [newQuantity, setNewQuantity] = useState<string>(
    currentQuantity?.toString() || ""
  );
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const handleSave = () => {
    // Validate comment
    if (!comment.trim()) {
      setError("Comment is mandatory");
      return;
    }

    // Validate quantity
    const quantityValue =
      newQuantity.trim() === "" ? null : parseFloat(newQuantity);
    if (quantityValue !== null && (isNaN(quantityValue) || quantityValue < 0)) {
      setError("Please enter a valid quantity (0 or greater)");
      return;
    }

    setError("");
    onSave(quantityValue, comment.trim());
    setComment("");
    setNewQuantity(quantityValue?.toString() || "");
  };

  const handleClose = () => {
    setError("");
    setComment("");
    setNewQuantity(currentQuantity?.toString() || "");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Delivery Quantity</DialogTitle>
          <DialogDescription>
            Update delivery quantity for {customerName} on {date}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="old-quantity">Current Quantity</Label>
            <Input
              id="old-quantity"
              value={currentQuantity ?? "—"}
              disabled
              className="bg-muted"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-quantity">
              New Quantity <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-quantity"
              type="number"
              step="0.5"
              min="0"
              value={newQuantity}
              onChange={(e) => {
                setNewQuantity(e.target.value);
                setError("");
              }}
              placeholder="Enter quantity (e.g., 1.5)"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to remove delivery. Supports decimal values (e.g., 0.5,
              1.25, 2)
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment">
              Comment <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setError("");
              }}
              placeholder="Enter reason for change..."
              rows={3}
              className="resize-none"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


