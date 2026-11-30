import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="text-5xl font-bold text-red-600">403</h1>

      <h2 className="mt-4 text-2xl font-semibold text-gray-900">
        Access Denied
      </h2>

      <p className="mt-2 text-gray-500">
        You do not have permission to access this page.
      </p>

      <Link
        href="/dashboard"
        className="mt-6 rounded-lg bg-violet-600 px-6 py-3 text-white"
      >
        Return to Dashboard
      </Link>
    </main>
  );
}