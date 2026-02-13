import { BlogsAPIResponse, BlogsFetchParams } from "@/types/blog";
import { toast } from "sonner";

export async function fetchBlogs({
  page = 1,
  limit = 10,
  sort = "desc",
  sortBy = "id",
  search,
  publishedFrom,
  publishedTo,
  modifiedFrom,
  modifiedTo,
}: BlogsFetchParams) {
  try {
    const params = new URLSearchParams();

    params.set("page", page.toString());
    params.set("limit", limit.toString());
    params.set("sort", sort);
    params.set("sortBy", sortBy);

    if (search) params.set("search", search);
    if (publishedFrom) params.set("publishedFrom", publishedFrom);
    if (publishedTo) params.set("publishedTo", publishedTo);
    if (modifiedFrom) params.set("modifiedFrom", modifiedFrom);
    if (modifiedTo) params.set("modifiedTo", modifiedTo);

    const response = await fetch(`/api/blogs?${params.toString()}`);
    const result = (await response.json()) as APIResponse<BlogsAPIResponse>;

    if (result.success) {
      const blogs = result.data.blogs ?? [];
      const pagination = result.data.pagination ?? {};

      return {
        blogs,
        totalPages: pagination.totalPages,
        total: pagination.total,
        page: pagination.page,
        limit: pagination.limit,
      };
    }

    return {
      blogs: [],
      totalPages: 0,
      total: 0,
      page: 1,
      limit: 10,
    };
  } catch (error) {
    console.error("Error fetching blogs:", error);
    toast.error("Failed to fetch blogs");
    return {
      blogs: [],
      totalPages: 0,
      total: 0,
      page: 1,
      limit: 10,
    };
  }
}