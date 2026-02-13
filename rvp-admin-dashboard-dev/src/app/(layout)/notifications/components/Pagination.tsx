import React from 'react';
import { Button } from '@/components/ui/button';
import { Notification } from './types';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  fetchPage: (page: number) => void;
  isLoading: boolean;
  filteredNotifications: Notification[];
  itemsPerPage: number;
}

export const Pagination = ({
  currentPage,
  totalPages,
  fetchPage,
  isLoading,
  filteredNotifications,
  itemsPerPage
}: PaginationProps) => {
  if (filteredNotifications.length <= itemsPerPage) return null;

  const renderPageButtons = () => {
    const buttons = [];


    buttons.push(
      <Button
        key={1}
        variant={currentPage === 1 ? 'default' : 'outline'}
        size="sm"
        onClick={() => fetchPage(1)}
        disabled={isLoading}
        className={currentPage === 1 ? 'bg-[#45D4B0]' : ''}
      >
        1
      </Button>
    );

    if (currentPage !== 1 && currentPage !== totalPages) {
      buttons.push(
        <Button
          key={currentPage}
          variant="default"
          size="sm"
          disabled
          className="bg-[#45D4B0] text-black"
        >
          {currentPage}
        </Button>
      );
    }

    if (totalPages > 1) {
      buttons.push(
        <Button
          key={totalPages}
          variant={currentPage === totalPages ? 'default' : 'outline'}
          size="sm"
          onClick={() => fetchPage(totalPages)}
          disabled={isLoading}
          className={currentPage === totalPages ? 'bg-[#45D4B0]' : ''}
        >
          {totalPages}
        </Button>
      );
    }

    return buttons;
  };

return (
  <div className="flex justify-end mt-6 pt-6 border-t border-slate-200">
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => fetchPage(currentPage - 1)}
        disabled={currentPage === 1 || isLoading}
      >
        Previous
      </Button>

      {renderPageButtons()}

      <Button
        variant="outline"
        size="sm"
        onClick={() => fetchPage(currentPage + 1)}
        disabled={currentPage === totalPages || isLoading}
      >
        Next
      </Button>
    </div>
  </div>
);

};
