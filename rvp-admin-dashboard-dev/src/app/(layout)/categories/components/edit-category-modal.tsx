"use client";

import { HookFormAutoFill } from "@/components/hook-form/auto-fill";
import { HookFormImage } from "@/components/hook-form/hook-form-image";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { HookFormRadio } from "@/components/hook-form/hook-form-radio";
import { HookFormTextarea } from "@/components/hook-form/hook-form-textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EditCategoryFormOutput,
  EditCategoryFormType,
  editCategorySchema,
} from "@/form-schemas/categories";
import { useZodForm } from "@/hooks/use-zod-form";
import { changeNullToUndefined } from "@/lib/object";
import { createSlug, formatWord } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";

interface EditCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: string;
  category: EditCategoryFormType;
  onEdit: (category: EditCategoryFormOutput) => Promise<void>;
}

export function EditCategoryModal({
  open,
  onOpenChange,
  level,
  category,
  onEdit,
}: EditCategoryModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    reset,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useZodForm<EditCategoryFormType, EditCategoryFormOutput>({
    resolver: zodResolver(editCategorySchema),
    defaultValues: changeNullToUndefined({
      title: category.title ?? "",
      status: category.status.toString() as "0" | "1",
      description: category.description ?? "",
      img: category.img ?? undefined,
      canonicalUrl: category.canonicalUrl ?? "",
      metaDescription: category.metaDescription ?? "",
      slugUrl: category.slugUrl ?? "",
      focusKeyword: category.focusKeyword ?? "",
      structuredData: category.structuredData,
      ogTitle: category.ogTitle ?? "",
      ogDescription: category.ogDescription ?? "",
      ogImage: category.ogImage ?? undefined,
    }),
  });

  const [linkSlugUrl, setLinkSlugUrl] = useState(false);
  const [linkOgTitle, setLinkOgTitle] = useState(false);
  const [linkOgDescription, setLinkOgDescription] = useState(false);
  const [linkOgImage, setLinkOgImage] = useState(false);

  const onSubmit = async (data: EditCategoryFormOutput) => {
    setIsSubmitting(true);

    await onEdit(data);
    reset();
    onOpenChange(false);

    setIsSubmitting(false);
  };

  const onError = () => console.log(errors);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Edit {formatWord(level)} Category
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit, onError)}
          className="space-y-10 py-4"
        >
          {/* SECTION 1 — Basic Information */}
          <section>
            <h3
              className="mb-4 border-b pb-2 text-lg font-semibold text-gray-800"
            >
              Basic Information
            </h3>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-1.5 md:space-y-3">
                <HookFormInput
                  required
                  name="title"
                  control={control}
                  label="Category Title"
                  placeholder="Enter category name"
                />

                <HookFormTextarea
                  required
                  name="description"
                  label="Category Description"
                  control={control}
                  placeholder="Category description"
                  className="md:col-span-2"
                />

                <HookFormRadio
                  required
                  name="status"
                  label="Status"
                  control={control}
                  placeholder="Select Status"
                  options={[
                    { value: "1", label: "Active" },
                    { value: "0", label: "Inactive" },
                  ]}
                />
              </div>

              <HookFormImage
                required
                gridCols={1}
                control={control}
                name="img"
                label="Category Image"
                accept="image/webp,image/avif"
              />
            </div>
          </section>

          {/* SECTION 2 — SEO & Metadata */}
          <section>
            <h3
              className="mb-4 border-b pb-2 text-lg font-semibold text-gray-800"
            >
              SEO & Metadata
            </h3>

            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="slugUrl"
                  label="Slug URL"
                  control={control}
                  placeholder="/category-name"
                />

                <HookFormAutoFill
                  label="Derived from Title"
                  control={control}
                  setValue={setValue}
                  sourceName="title"
                  targetName="slugUrl"
                  link={linkSlugUrl}
                  onToggle={setLinkSlugUrl}
                  modifySourceValue={(value) => createSlug(value as string)}
                />
              </div>

              <HookFormInput
                name="canonicalUrl"
                label="Canonical URL"
                control={control}
                placeholder="https://example.com/category"
              />

              <HookFormTextarea
                required
                name="metaDescription"
                label="Meta Description"
                control={control}
                placeholder="Meta description"
              />

              <HookFormTextarea
                required
                name="focusKeyword"
                label="Focus Keyword"
                control={control}
                placeholder="Main SEO keyword"
              />

              <HookFormTextarea
                required
                name="structuredData"
                label="Structured Data (JSON-LD)"
                control={control}
                placeholder='{"@context": "https://schema.org", "@type": "Category", ...}'
                className="md:col-span-2"
              />
            </div>
          </section>

          {/* SECTION 3 — Open Graph */}
          <section>
            <h3
              className="mb-4 border-b pb-2 text-lg font-semibold text-gray-800"
            >
              Open Graph (Social Sharing)
            </h3>

            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <HookFormInput
                  required
                  name="ogTitle"
                  label="OG Title"
                  control={control}
                  placeholder="Facebook/Twitter share title"
                />
                <HookFormAutoFill
                  label="Same as Title"
                  control={control}
                  setValue={setValue}
                  sourceName="title"
                  targetName="ogTitle"
                  link={linkOgTitle}
                  onToggle={setLinkOgTitle}
                />

                <HookFormInput
                  required
                  name="ogDescription"
                  label="OG Description"
                  control={control}
                  placeholder="Description for social media sharing"
                />
                <HookFormAutoFill
                  label="Same as Meta Description"
                  control={control}
                  setValue={setValue}
                  sourceName="metaDescription"
                  targetName="ogDescription"
                  link={linkOgDescription}
                  onToggle={setLinkOgDescription}
                />
              </div>

              <div className="space-y-2">
                <HookFormImage
                  required
                  gridCols={1}
                  name="ogImage"
                  control={control}
                  label="OG Image"
                  disabled={linkOgImage}
                  accept="image/webp, image/avif"
                />
                <HookFormAutoFill
                  label="Same as Category Image"
                  control={control}
                  setValue={setValue}
                  sourceName="img"
                  targetName="ogImage"
                  link={linkOgImage}
                  onToggle={setLinkOgImage}
                />
              </div>
            </div>
          </section>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="destructive"
              disabled={isSubmitting}
              onClick={() => reset()}
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-900"
            >
              {isSubmitting ? "Updating..." : "Update Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
