'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { TablePagination } from '@/components/ui/table-pagination';

type TReviewsTableProps = {
  reviewsData: TReview[];
  asin: string;
};

const PAGE_SIZE = 15;

const ReviewsTable = ({ reviewsData, asin }: TReviewsTableProps) => {
  const router = useRouter();
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(reviewsData.length / PAGE_SIZE);
  const paginatedReviews = useMemo(
    () =>
      reviewsData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [reviewsData, page]
  );

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Rating
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Title
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Content
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {paginatedReviews.map((data) => (
              <tr
                key={data.id}
                className="group hover:bg-accent/30 cursor-pointer transition-colors"
                onClick={() => router.push(`/trends?ASIN=${asin}`)}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground group-hover:text-chart-2 transition-colors">{data.rating}</td>
                <td className="px-6 py-4 text-sm text-foreground">{data.title}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground max-w-md truncate">{data.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={reviewsData.length}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
};

export { ReviewsTable };
