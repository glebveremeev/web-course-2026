/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль, его нельзя бандлить, он подключается как обычный пакет Node.js
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
