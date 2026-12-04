import {PortableText} from "next-sanity";
import {draftMode} from "next/headers";
import {notFound} from "next/navigation";
import {Suspense} from "react";
import {cachedSanity, getDynamicFetchOptions, type DynamicFetchOptions} from "@/sanity/live";
import {PAGE_QUERY} from "@/sanity/queries";

export default function Page({params}: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<p className="cms-page">Loading…</p>}>
      <PageContent params={params} />
    </Suspense>
  );
}

async function PageContent({params}: Pick<PageProps<"/[slug]">, "params">) {
  const {slug} = await params;
  const {isEnabled: isDraftMode} = await draftMode();

  if (!isDraftMode) {
    return <CachedPage slug={slug} perspective="published" stega={false} />;
  }

  const options = await getDynamicFetchOptions();
  return <CachedPage slug={slug} {...options} />;
}

async function CachedPage({slug, perspective, variant, stega}: {slug: string} & DynamicFetchOptions) {
  const {data: page} = await cachedSanity({
    query: PAGE_QUERY,
    params: {slug},
    perspective,
    variant,
    stega,
  });

  if (!page) notFound();

  return (
    <article className="cms-page">
      <h1>{page.title}</h1>
      {page.body ? (
        <div className="flex flex-col gap-4">
          <PortableText value={page.body} />
        </div>
      ) : null}
    </article>
  );
}
