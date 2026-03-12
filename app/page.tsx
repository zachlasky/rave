import Link from 'next/link';

const Page = () => {
  return (
    <div className="px-6 py-16 animate-fade-in-up">
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <h1 className="font-display text-4xl font-bold text-foreground tracking-tight">
          Rave
        </h1>
        <p className="text-lg text-muted-foreground">
          Product reviews, trends, and AI-powered insights.
        </p>
        <div className="flex flex-wrap gap-4 justify-center pt-4">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-lg border border-chart-5/50 bg-chart-5/10 px-6 py-3 text-sm font-medium text-chart-5 hover:bg-chart-5/20 transition-colors">
            View Products
          </Link>
          <Link
            href="/trends"
            className="inline-flex items-center justify-center rounded-lg border border-chart-2/50 bg-chart-2/10 px-6 py-3 text-sm font-medium text-chart-2 hover:bg-chart-2/20 transition-colors">
            Trends
          </Link>
          <Link
            href="/marketing-campaigns"
            className="inline-flex items-center justify-center rounded-lg border border-chart-3/50 bg-chart-3/10 px-6 py-3 text-sm font-medium text-chart-3 hover:bg-chart-3/20 transition-colors">
            Marketing Campaigns
          </Link>
          <Link
            href="/insights"
            className="inline-flex items-center justify-center rounded-lg border border-chart-4/50 bg-chart-4/10 px-6 py-3 text-sm font-medium text-chart-4 hover:bg-chart-4/20 transition-colors">
            Insights
          </Link>
          <Link
            href="/reviews"
            className="inline-flex items-center justify-center rounded-lg border border-primary/50 bg-primary/10 px-6 py-3 text-sm font-medium text-primary hover:bg-primary/20 transition-colors">
            Reviews
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Page;
