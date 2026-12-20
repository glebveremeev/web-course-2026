import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="header">
          <h1>Zen-Money</h1>
          <nav className="nav">
            <Link href="/">Операции</Link>
            <Link href="/add">Добавить</Link>
          </nav>
        </header>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
