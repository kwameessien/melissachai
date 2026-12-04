import Link from "next/link";
import {cachedSanity} from "@/sanity/live";
import {PAGES_QUERY, SITE_SETTINGS_QUERY} from "@/sanity/queries";

export default async function Home() {
  const [{data: settings}, {data: pages}] = await Promise.all([
    cachedSanity({query: SITE_SETTINGS_QUERY, perspective: "published", stega: false}),
    cachedSanity({query: PAGES_QUERY, perspective: "published", stega: false}),
  ]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <main className="flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">Melissa Chai</p>
          <h1 className="text-4xl font-semibold tracking-tight">
            {settings?.title ?? "Melissa Chai"}
          </h1>
          <p className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            {settings?.tagline ?? "Add a title and tagline in the CMS to show them here."}
          </p>
        </div>
        {pages && pages.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {pages.map((page) => (
              <li key={page._id}>
                <Link
                  href={`/${page.slug}`}
                  className="text-lg font-medium underline-offset-4 hover:underline"
                >
                  {page.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-zinc-500">No pages yet. Create one in the CMS.</p>
        )}
      </main>
    </div>
  );
}
