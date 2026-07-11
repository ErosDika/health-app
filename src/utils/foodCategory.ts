export type FoodCategory = "protein" | "carbs" | "produce" | "drink" | "fat" | "meal";

export type CategoryVisual = {
  category: FoodCategory;
  icon: string;
  tint: string;
  label: string;
};

const RULES: { category: FoodCategory; keywords: string[]; icon: string; tint: string; label: string }[] = [
  { category: "drink", keywords: ["coffee", "water", "shake", "juice", "tea", "milk"], icon: "☕", tint: "#E8F0FF", label: "Drink" },
  { category: "protein", keywords: ["chicken", "protein", "egg", "steak", "fish", "turkey", "beef", "tuna", "salmon"], icon: "🍗", tint: "#FCEEEA", label: "Protein" },
  { category: "carbs", keywords: ["rice", "bread", "burger", "pasta", "oat", "cereal", "potato", "pizza"], icon: "🍚", tint: "#FBF6E4", label: "Carbs" },
  { category: "produce", keywords: ["salad", "apple", "banana", "vegetable", "fruit", "berry", "greens"], icon: "🥗", tint: "#ECF5EE", label: "Produce" },
  { category: "fat", keywords: ["avocado", "nut", "oil", "cheese", "butter"], icon: "🥑", tint: "#E8F3F0", label: "Fats" },
];

export const inferFoodCategory = (name: string, protein = 0, carbs = 0): CategoryVisual => {
  const lower = name.toLowerCase();
  for (const rule of RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) {
      return { category: rule.category, icon: rule.icon, tint: rule.tint, label: rule.label };
    }
  }
  if (protein >= 25) return { category: "protein", icon: "🍗", tint: "#FCEEEA", label: "Protein" };
  if (carbs >= 40) return { category: "carbs", icon: "🍚", tint: "#FBF6E4", label: "Carbs" };
  return { category: "meal", icon: "🍽", tint: "#F1F4F0", label: "Meal" };
};

export const sourceLabel = (source?: string | null) => {
  switch (source) {
    case "saved_meal":
      return "Saved meal";
    case "manual":
      return "Manual";
    case "database":
      return "Database";
    case "barcode":
      return "Barcode";
    case "photo_estimate":
      return "Photo scan";
    default:
      return null;
  }
};
