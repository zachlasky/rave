import Link from 'next/link';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/trends', label: 'Trends' },
  { href: '/insights', label: 'Insights' }
];

const Navbar = () => {
  return (
    <nav className="border-b border-border bg-card/30 px-6 py-3">
      <ul className="flex gap-6 justify-start">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export { Navbar };
