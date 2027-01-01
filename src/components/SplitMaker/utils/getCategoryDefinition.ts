import type {
  CategoryDefinition,
  CategoryDirectory,
} from "../../../lib/categories.ts";

export default function getCategoryDefinition(
  categories: CategoryDirectory,
  targetCategoryName: string,
): CategoryDefinition | undefined {
  return Object.values(categories)
    .flat()
    .find((category) => category.fileName === targetCategoryName);
}
