"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Blog } from "@/types/blog";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Trash2 } from "lucide-react";
import { deleteBlog } from "@/actions/blog";

interface DeleteBlogModalProps {
  blog: Blog;
  open: boolean;
  onClose: () => void;
  onDeleted: () => void;
}

export default function DeleteBlogModal({
  blog,
  open,
  onClose,
  onDeleted,
}: DeleteBlogModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const result = await deleteBlog(blog.id);

      if (result.success) {
        toast.success("Blog deleted successfully");
        onDeleted();
        onClose();
      } else {
        toast.error(result.message || "Failed to delete blog");
      }
    } catch (error: any) {
      console.error("Delete blog error:", error);
      toast.error("Failed to delete blog");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Delete Blog</DialogTitle>
              <DialogDescription className="mt-1">
                This action cannot be undone
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-lg border border-red-200  p-4">
            <p className="text-sm ">
              Are you sure you want to delete this blog post?
            </p>
            <div className="mt-3 space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium ">ID:</span>
                <span className="text-sm  flex-1">
                  {blog.id || "Untitled"}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium ">Title:</span>
                <span className="text-sm font-mono ">
                  {blog.titleTag || "Untitled"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-yellow-200 p-4">
            <p className="text-sm text-yellow-800">
              <strong>Warning:</strong> This will permanently delete the blog post,
              including all its content, metadata, and SEO information.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="border border-black"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2"
          >
            {isDeleting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete Blog
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}