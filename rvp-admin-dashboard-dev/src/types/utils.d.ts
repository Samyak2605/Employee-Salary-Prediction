type Theme = "light" | "dark";
type Status = "0" | "1";

type Modify<T, R> = Omit<T, keyof R> & R;

type APIResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      message: string;
    };

type Pagination = {
  totalPages: number;
  currentPage: number;
  totalItems: number;
  hasMore: boolean;
};