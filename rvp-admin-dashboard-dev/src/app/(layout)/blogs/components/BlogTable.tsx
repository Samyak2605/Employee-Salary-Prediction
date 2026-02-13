"use client";

import Loading from "@/components/loading";
import type { Blog, BlogSortOptions } from "@/types/blog";
import { SortingOrder } from "@/types/order";
import { useState } from "react";
import DeleteBlogModal from "./DeleteBlogModal";
import EditBlogModal from "./EditBlogModal";
import { SortableTableHeader } from "@/components/SortableTableHeader";
import { Pencil, Trash2 } from "lucide-react";

type Props = {
  blogs?: Blog[];
  isLoading?: boolean;
  sortBy: BlogSortOptions;
  sort: SortingOrder;
  onSortChange: (sortBy: BlogSortOptions, sort: SortingOrder) => void;
  onBlogUpdated: () => void;
  refetch: () => void;
};

export default function BlogTable({
  blogs = [],
  isLoading,
  sortBy,
  sort,
  onSortChange,
  onBlogUpdated,
  refetch,
}: Props) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [deleteBlogItem, setDeleteBlogItem] = useState<Blog | null>(null);

  // Map sortBy to table column keys
  const getSortKey = (columnKey: string): BlogSortOptions | null => {
    const mapping: Record<string, BlogSortOptions> = {
      id: "id",
      titleTag: "title",
      createdAt: "publishedAt",
      updatedAt: "modifiedAt",
    };
    return mapping[columnKey] || null;
  };

  const handleSortChange = (key: string, dir: "asc" | "desc") => {
    const sortKey = getSortKey(key);
    if (sortKey) {
      onSortChange(sortKey, dir);
    }
  };

  // --- COLUMNS ---
  const columns = [
    { key: "id", label: "ID", sortable: true, width: "80px" },
    { key: "titleTag", label: "Title", sortable: true, width: "300px" },
    { key: "createdAt", label: "Published", sortable: true, width: "140px" },
    { key: "updatedAt", label: "Modified", sortable: true, width: "140px" },
    { key: "actions", label: "Actions", sortable: false, width: "150px" },
  ] as const;

  // Get current sort state for table
  const getCurrentSortKey = (): string => {
    const reverseMapping: Record<BlogSortOptions, string> = {
      id: "id",
      title: "titleTag",
      publishedAt: "createdAt",
      modifiedAt: "updatedAt",
    };
    return reverseMapping[sortBy] || "id";
  };

  // --- RENDER CELL DYNAMIC ---
  const renderCell = (key: string, blog: Blog) => {
    switch (key) {
      case "id":
        return blog.id;

      case "titleTag":
        return (
          <div className="text-left">
            <span className="line-clamp-2 font-medium">{blog.titleTag}</span>
          </div>
        );

      case "createdAt":
        return new Date(blog.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

      case "updatedAt":
        return new Date(blog.updatedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

      case "actions":
        return (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => {
                setEditingBlog(blog);
                setEditModalOpen(true);
              }}
              className="rounded-full p-2 text-blue-600 transition-colors hover:bg-blue-100"
              title="Edit Blog"
            >
              <Pencil className="h-4 w-4" />
            </button>

            <button
              onClick={() => setDeleteBlogItem(blog)}
              className="rounded-full p-2 text-red-600 transition-colors hover:bg-red-100"
              title="Delete Blog"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );

      default:
        return "-";
    }
  };

  return (
    <>
      <div className="relative w-full overflow-x-auto rounded-lg border shadow">
        <table
          className="w-full min-w-[950px] border-collapse text-sm md:text-base"
        >
          <thead className="sticky top-0">
            <tr className="border-b">
              <SortableTableHeader
                columns={columns}
                sortBy={getCurrentSortKey()}
                sortDir={sort}
                onSortChange={handleSortChange}
              />
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <Loading />
                </td>
              </tr>
            ) : blogs.length > 0 ? (
              blogs.map((blog) => (
                <tr
                  key={blog.id}
                  className="border-b hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-4 py-3 text-center"
                      style={{ width: col.width, minWidth: col.width }}
                    >
                      {renderCell(col.key, blog)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center">
                  No blogs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingBlog && (
        <EditBlogModal
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open);
            if (!open) setEditingBlog(null);
          }}
          onBlogUpdated={() => {
            onBlogUpdated();
            setEditingBlog(null);
            refetch();
          }}
          blogId={editingBlog.id}
        />
      )}

      {/* Delete Modal */}
      {deleteBlogItem && (
        <DeleteBlogModal
          blog={deleteBlogItem}
          open={!!deleteBlogItem}
          onClose={() => setDeleteBlogItem(null)}
          onDeleted={() => {
            onBlogUpdated();
            setDeleteBlogItem(null);
            refetch();
          }}
        />
      )}
    </>
  );
}
