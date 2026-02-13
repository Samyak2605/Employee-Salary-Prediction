export type Blog = {
  id: number;
  focusKeywords?: string | null;
  metaDescription?: string | null;
  titleTag?: string | null;
  urlSlug: string;
  structuredDataMarkup?: any | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogType?: string | null;
  ogSiteName?: string | null;
  ogImage?: string | null;
  ogUrl?: string | null;
  canonicalUrl?: string | null;
  xTitle?: string | null;
  xDescription?: string | null;
  markdownContent?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BlogSortOptions = "id" | "title" | "publishedAt" | "modifiedAt";

export type BlogsFetchParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: BlogSortOptions;
  sort?: "asc" | "desc";
  publishedFrom?: string;
  publishedTo?: string;
  modifiedFrom?: string;
  modifiedTo?: string;
};

export type BlogsAPIResponse = {
  blogs: Blog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type Filters = {
  search: string;
  publishedDate: string;
  modifiedDate: string;
};
