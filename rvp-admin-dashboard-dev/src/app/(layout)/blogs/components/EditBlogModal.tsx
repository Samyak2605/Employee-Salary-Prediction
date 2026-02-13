"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { editBlogSchema, type EditBlogForm } from "@/form-schemas/blog";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { HookFormAutoFill } from "@/components/hook-form/auto-fill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { updateBlog } from "@/actions/blog";
import { createSlug } from "@/lib/utils";
import { toast } from "sonner";
import Loading from "@/components/loading";
import { HookFormImage } from "@/components/hook-form/hook-form-image";

export default function EditBlogModal({
  open,
  onOpenChange,
  onBlogUpdated,
  blogId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBlogUpdated: () => void;
  blogId: number;
}) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EditBlogForm>({
    resolver: zodResolver(editBlogSchema),
    mode: "onChange",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [linkUrlSlug, setLinkUrlSlug] = useState(false);
  const [linkOgUrl, setLinkOgUrl] = useState(false);
  const [linkXTitle, setLinkXTitle] = useState(false);
  const [linkOgTitle, setLinkOgTitle] = useState(false);
  const [linkMetaDescription, setLinkMetaDescription] = useState(false);
  const [linkXDescription, setLinkXDescription] = useState(false);
  const [linkOgDescription, setLinkOgDescription] = useState(false);
  const [linkOgImage, setLinkOgImage] = useState(false);

  // Helper function to create OG URL from title
  const createOgUrl = (title: string) => {
    if (!title) return "";
    const slug = createSlug(title);
    return `https://farmlokal.com/blog/${slug}`;
  };

  // Fetch blog data when modal opens
  useEffect(() => {
    if (open && blogId) {
      fetchBlogData();
    }
  }, [open, blogId]);

  const fetchBlogData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/blogs/${blogId}`);
      if (!res.ok) throw new Error("Failed to fetch blog");

      const result = await res.json();
      const blog = result.data;

      console.log("Fetched blog data:", blog);

      // Stringify structured data if it's an object
      const structuredDataStr = blog.structuredDataMarkup
        ? typeof blog.structuredDataMarkup === "string"
          ? blog.structuredDataMarkup
          : JSON.stringify(blog.structuredDataMarkup, null, 2)
        : "";

      reset({
        focusKeywords: blog.focusKeywords || "",
        metaDescription: blog.metaDescription || "",
        titleTag: blog.titleTag || "",
        urlSlug: blog.urlSlug || "",
        structuredDataMarkup: structuredDataStr,
        ogTitle: blog.ogTitle || "",
        ogDescription: blog.ogDescription || "",
        ogType: blog.ogType || "article",
        ogSiteName: blog.ogSiteName || "",
        primaryImage: blog.primaryImage || undefined,
        ogImage: blog.ogImage || undefined,
        ogUrl: blog.ogUrl || undefined,
        canonicalUrl: blog.canonicalUrl || undefined,
        xTitle: blog.xTitle || "",
        xDescription: blog.xDescription || "",
        shortDescription: blog.shortDescription || "",
        markdownContent: blog.markdownContent || "",
      });
    } catch (err) {
      console.error("Error fetching blog:", err);
      toast.error("Failed to load blog data");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: EditBlogForm) => {
    try {
      setIsSubmitting(true);
      console.log("Updating blog with data:", data);

      // Clean up optional fields
      const cleanedData = {
        ...data,
        canonicalUrl: data.canonicalUrl || undefined,
      };

      const result = await updateBlog(blogId, cleanedData);

      console.log("Update result:", result);

      if (result.success) {
        toast.success("Blog updated successfully");
        onBlogUpdated();
        onOpenChange(false);
      } else {
        toast.error(result.message || "Failed to update blog");
      }
    } catch (err) {
      console.error("Error updating blog:", err);
      toast.error(
        "Failed to update blog: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Debug: Log form errors
  if (Object.keys(errors).length > 0) {
    console.log("Edit form validation errors:", errors);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Edit Blog</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loading />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
            {/* Main Meta */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                required
                name="titleTag"
                control={control}
                label="Title Tag"
              />
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="urlSlug"
                  control={control}
                  label="URL Slug"
                  disabled={linkUrlSlug}
                  placeholder="example-blog-slug"
                />
                <HookFormAutoFill
                  label="Auto-generate from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="titleTag"
                  targetName="urlSlug"
                  link={linkUrlSlug}
                  onToggle={setLinkUrlSlug}
                  modifySourceValue={(value) => createSlug(value as string)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                name="canonicalUrl"
                control={control}
                label="Canonical URL (Optional)"
                placeholder="https://example.com/blog"
              />
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="ogUrl"
                  control={control}
                  label="OG URL"
                  disabled={linkOgUrl}
                  placeholder="https://example.com/blog"
                />
                <HookFormAutoFill
                  label="Auto-generate from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="titleTag"
                  targetName="ogUrl"
                  link={linkOgUrl}
                  onToggle={setLinkOgUrl}
                  modifySourceValue={(value) => createOgUrl(value as string)}
                />
              </div>
            </div>

            {/* SEO */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                required
                name="focusKeywords"
                control={control}
                label="Focus Keywords"
                placeholder="comma separated"
              />

              <div className="space-y-2">
                <HookFormTextarea
                  required
                  name="metaDescription"
                  control={control}
                  label="Meta Description"
                  disabled={linkMetaDescription}
                  placeholder="Short meta description"
                />
                <HookFormAutoFill
                  label="Auto-generate from Short Description"
                  control={control}
                  setValue={setValue}
                  sourceName="shortDescription"
                  targetName="metaDescription"
                  link={linkMetaDescription}
                  onToggle={setLinkMetaDescription}
                />
              </div>
            </div>

            {/* Structured Data */}
            <HookFormTextarea
              name="structuredDataMarkup"
              control={control}
              label="Structured Data (JSON) - Optional"
              placeholder='{"@context": "https://schema.org", "@type": "Article"}'
            />

            {/* OG Meta */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="ogTitle"
                  control={control}
                  label="OG Title"
                  disabled={linkOgTitle}
                />
                <HookFormAutoFill
                  label="Auto-generate from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="titleTag"
                  targetName="ogTitle"
                  link={linkOgTitle}
                  onToggle={setLinkOgTitle}
                />
              </div>
              <div className="space-y-2">
                <HookFormTextarea
                  required
                  name="ogDescription"
                  control={control}
                  label="OG Description"
                  disabled={linkOgDescription}
                  placeholder="Short OG Description"
                />
                <HookFormAutoFill
                  label="Auto-generate from Short Description"
                  control={control}
                  setValue={setValue}
                  sourceName="shortDescription"
                  targetName="ogDescription"
                  link={linkOgDescription}
                  onToggle={setLinkOgDescription}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormInput
                required
                name="ogType"
                control={control}
                label="OG Type"
                placeholder="article"
              />
              <HookFormInput
                required
                name="ogSiteName"
                control={control}
                label="OG Site Name"
              />
            </div>

            {/* Primary Image and OG Image */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <HookFormImage
                required
                name="primaryImage"
                control={control}
                label="Primary Image"
                gridCols={1}
              />

              <HookFormImage
                required
                name="ogImage"
                control={control}
                label="OG Image"
                disabled={linkOgImage}
                gridCols={1}
              />

              <div className="col-span-2 -mt-2 grid grid-cols-2 gap-4">
                <div className="col-start-2">
                  <HookFormAutoFill
                    label="Same as primary image"
                    control={control}
                    setValue={setValue}
                    sourceName="primaryImage"
                    targetName="ogImage"
                    link={linkOgImage}
                    onToggle={setLinkOgImage}
                  />
                </div>
              </div>
            </div>

            {/* X Meta */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="xTitle"
                  control={control}
                  label="X Title"
                  disabled={linkXTitle}
                />
                <HookFormAutoFill
                  label="Auto-generate from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="titleTag"
                  targetName="xTitle"
                  link={linkXTitle}
                  onToggle={setLinkXTitle}
                />
              </div>
              <div className="space-y-2">
                <HookFormTextarea
                  required
                  name="xDescription"
                  control={control}
                  label="X Description"
                  disabled={linkXDescription}
                  placeholder="Short X Description"
                />
                <HookFormAutoFill
                  label="Auto-generate from Short Description"
                  control={control}
                  setValue={setValue}
                  sourceName="shortDescription"
                  targetName="xDescription"
                  link={linkXDescription}
                  onToggle={setLinkXDescription}
                />
              </div>
            </div>

            {/* Short Description */}
            <HookFormTextarea
              required
              name="shortDescription"
              control={control}
              label="Short Description"
              placeholder="Enter a brief description of the blog post..."
            />

            {/* Markdown Content */}

            <HookFormTextarea
              required
              name="markdownContent"
              control={control}
              label="Markdown Content"
              placeholder="# Your markdown here..."
            />

            <DialogFooter className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="border border-black"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-800"
              >
                {isSubmitting ? "Updating Blog..." : "Update Blog"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
