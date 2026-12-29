export interface DepartmentCityRow {
  department?: string | null;
  slug?: string | null;
  published?: boolean | null;
}

export declare const OPENED_DEPARTMENT_SLUGS: readonly string[];
export declare function isOpenedDepartment(slug: string | null | undefined): boolean;
export declare function isPublishedCityRow(row: DepartmentCityRow | null | undefined): boolean;
export declare function departmentsWithPublishedCity(cityRows: DepartmentCityRow[] | null | undefined): Set<string>;
export declare function isDepartmentIndexable(
  page: { slug?: string | null; noindex?: boolean | null } | null | undefined,
  publishedCityCount: number,
): boolean;
