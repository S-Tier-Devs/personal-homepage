import { asc, desc } from "drizzle-orm";
import type { Metadata } from "next";

import ApiTokensCard from "@/components/dashboard/settings/api-tokens-card";
import SettingsView from "@/components/dashboard/settings/settings-view";
import type { ApiTokenMeta } from "@/lib/blog/types";
import type { Category } from "@/lib/dashboard/types";
import { getDb } from "@/lib/db/client";
import { apiTokens, dashboardCategories } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Settings",
};

/**
 * The wire shape for a category. See app/api/categories/route.ts for why this
 * has to be named explicitly rather than selecting every column: the table
 * has a `created_at` column the `Category` contract never exposed.
 */
const CATEGORY_FIELDS = {
  id: dashboardCategories.id,
  ctx: dashboardCategories.ctx,
  kind: dashboardCategories.kind,
  name: dashboardCategories.name,
  sort_order: dashboardCategories.sort_order,
};

/** Token metadata — never includes token_hash. See lib/blog/types.ts ApiTokenMeta. */
const TOKEN_META_FIELDS = {
  id: apiTokens.id,
  name: apiTokens.name,
  token_prefix: apiTokens.token_prefix,
  scopes: apiTokens.scopes,
  created_at: apiTokens.created_at,
  last_used_at: apiTokens.last_used_at,
  revoked_at: apiTokens.revoked_at,
};

export default async function SettingsPage() {
  // The dashboard layout has already established that the caller is the admin.
  const db = getDb();

  // Unlike Links and Notes, this page never filters by workspace: the design
  // renders a Work card and a Home card side by side, so the whole table is the
  // payload rather than a per-workspace slice.
  //
  // drizzle-orm's QueryPromise is a lazy thenable — nothing runs until
  // `.then()`/`await`, so building both query objects up front does not start
  // them. `Promise.allSettled` is what actually fires both in the same tick
  // *and* lets each be handled on its own terms: a failed token-list read is
  // non-fatal (the card starts empty), but a failed category read is fatal, which
  // a bare `Promise.all` could not distinguish once a Drizzle query throws
  // instead of returning a Supabase-style `{ error }`.
  const categoriesPromise = db
    .select(CATEGORY_FIELDS)
    .from(dashboardCategories)
    .orderBy(
      asc(dashboardCategories.ctx),
      asc(dashboardCategories.kind),
      asc(dashboardCategories.sort_order)
    );
  const tokensPromise = db
    .select(TOKEN_META_FIELDS)
    .from(apiTokens)
    .orderBy(desc(apiTokens.created_at));

  const [categoriesResult, tokensResult] = await Promise.allSettled([
    categoriesPromise,
    tokensPromise,
  ]);

  if (categoriesResult.status === "rejected") {
    console.error("Settings page load error:", categoriesResult.reason);

    return (
      <section className="rounded-2xl border border-border bg-surface p-5 shadow">
        <h2 className="font-heading text-[17px] font-semibold">Categories &amp; Types</h2>
        <p className="mt-2 text-sm text-text-2">
          Categories could not be loaded. Reload the page — if it keeps failing, the dashboard
          tables are unavailable.
        </p>
      </section>
    );
  }

  const categories = categoriesResult.value as Category[];

  let tokens: ApiTokenMeta[] = [];

  if (tokensResult.status === "fulfilled") {
    tokens = tokensResult.value as ApiTokenMeta[];
  } else {
    console.error("Settings token list error:", tokensResult.reason);
  }

  return (
    <>
      <SettingsView initialCategories={categories} />
      <ApiTokensCard initialTokens={tokens} />
    </>
  );
}
