"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addBlogSchema, type AddBlogForm } from "@/form-schemas/blog";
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
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { addBlog } from "@/actions/blog";
import { createSlug } from "@/lib/utils";
import { toast } from "sonner";

export default function AddBlogModal({
  open,
  onOpenChange,
  onBlogAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBlogAdded: () => void;
}) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AddBlogForm>({
    resolver: zodResolver(addBlogSchema),
    mode: "onChange",
    defaultValues: {
      focusKeywords: "",
      metaDescription: "",
      titleTag: "",
      urlSlug: "",
      structuredDataMarkup: "",
      ogTitle: "",
      ogDescription: "",
      ogType: "article",
      ogSiteName: "farmlokal",
      primaryImage: undefined,
      ogImage: undefined,
      ogUrl: "",
      canonicalUrl: undefined,
      xTitle: "",
      xDescription: "",
      shortDescription: "",
      markdownContent: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkUrlSlug, setLinkUrlSlug] = useState(true);
  const [linkOgUrl, setLinkOgUrl] = useState(true);
  const [linkXTitle, setLinkXTitle] = useState(true);
  const [linkOgTitle, setLinkOgTitle] = useState(true);
  const [linkMetaDescription, setLinkMetaDescription] = useState(true);
  const [linkXDescription, setLinkXDescription] = useState(true);
  const [linkOgDescription, setLinkOgDescription] = useState(true);
  const [linkOgImage, setLinkOgImage] = useState(true);

  // Helper function to create OG URL from title
  const createOgUrl = (title: string) => {
    if (!title) return "";
    const slug = createSlug(title);
    return `https://farmlokal.com/blog/${slug}`;
  };

  const onSubmit = async (data: AddBlogForm) => {
    try {
      setIsSubmitting(true);
      console.log("Submitting blog data:", data);

      const cleanedData = {
        ...data,
        canonicalUrl: data.canonicalUrl || undefined,
      };

      const result = await addBlog(cleanedData);

      console.log("Server response:", result);

      if (result.success) {
        toast.success("Blog added successfully");
        onBlogAdded();
        reset();
        onOpenChange(false);
      } else {
        toast.error(result.message || "Failed to add blog");
      }
    } catch (err) {
      console.error("Error adding blog:", err);
      toast.error(
        "Failed to add blog: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Add Blog</DialogTitle>
        </DialogHeader>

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
                placeholder="https://farmlokal.com/blog/"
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
         
              {/* Short Description */}
          <HookFormTextarea
            required
            name="shortDescription"
            control={control}
            label="Short Description"
            placeholder="Enter a brief description of the blog post..."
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

          <HookFormTextarea
              required
              name="focusKeywords"
              control={control}
              label="Focus Keywords"
              placeholder="comma separated"
            />
          {/* Structured Data */}
          <HookFormTextarea
            required
            name="structuredDataMarkup"
            control={control}
            label="Structured Data (JSON)"
            placeholder='{"@context": "https://schema.org", "@type": "Article"}'
          />

          {/* OG Meta */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              variant="destructive"
              onClick={() => reset()}
              disabled={isSubmitting}
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-800"
            >
              {isSubmitting ? "Adding Blog..." : "Add Blog"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
