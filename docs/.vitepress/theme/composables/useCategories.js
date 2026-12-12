import { computed } from "vue";
import { data as categoriesData } from "../categories.data.js";

/**
 * 站点分类数据的统一入口
 *
 * @returns {{ categories: import("vue").ComputedRef, getCategory: (key: string) => object }}
 */
export function useCategories() {
  const categories = computed(() =>
    Array.isArray(categoriesData) ? categoriesData : []
  );

  function getCategory(key) {
    return categories.value.find((item) => item.key === key) || null;
  }

  return { categories, getCategory };
}
