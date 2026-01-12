import Link from 'next/link';

const Navbar = () => {
  return (
    <ul>
      <li className="text-blue-500 underline">
        <Link href="/">Home</Link>
      </li>
      <li className="text-blue-500 underline">
        <Link href="/products">Products</Link>
      </li>
    </ul>
  );
};

export { Navbar };
