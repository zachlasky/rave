type TReviewsSummaryProps = {
  reviewsSummaryData: TReviewSummary;
};

const ReviewsSummary = ({ reviewsSummaryData }: TReviewsSummaryProps) => {
  const items = [
    { label: 'Total Ratings', value: reviewsSummaryData.count_ratings },
    { label: 'Total Reviews', value: reviewsSummaryData.count_reviews },
    { label: 'Five Star', value: reviewsSummaryData.five_star_percentage },
    { label: 'Four Star', value: reviewsSummaryData.four_star_percentage },
    { label: 'Three Star', value: reviewsSummaryData.three_star_percentage },
    { label: 'Two Star', value: reviewsSummaryData.two_star_percentage },
    { label: 'One Star', value: reviewsSummaryData.one_star_percentage }
  ];

  return (
    <div className="flex flex-wrap gap-4 p-4 rounded-lg border border-border bg-card">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-0.5">
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            {label}
          </span>
          <span className="text-sm font-medium text-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
};

export { ReviewsSummary };
