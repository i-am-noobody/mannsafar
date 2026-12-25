import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  blogCategoryColumns,
  blogCategoryFields,
  blogPostFilters,
  blogPostColumns,
  blogPostFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Journal management",
  robots: { index: false, follow: false },
};

export default function AdminBlogPage() {
  return (
    <div className="admin-resource-stack">
      <AdminResourceManager
        columns={blogPostColumns}
        createLabel="Write article"
        description="Draft, publish, and maintain journal articles. Published articles are paginated on the public website."
        endpoint="/api/admin/blog-posts"
        fields={blogPostFields}
        filters={blogPostFilters}
        title="Journal articles"
      />
      <AdminResourceManager
        columns={blogCategoryColumns}
        createLabel="Add category"
        description="Group published articles into useful topics."
        endpoint="/api/admin/blog-categories"
        fields={blogCategoryFields}
        deleteWarning="Articles assigned to this category will remain, but become uncategorized."
        title="Journal categories"
      />
    </div>
  );
}
