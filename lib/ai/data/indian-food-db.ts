export interface FoodItem {
  id: string;
  name: string;
  category: "Home" | "Street" | "Restaurant" | "Snack" | "Beverage";
  dietType: "Vegetarian" | "Non-vegetarian";
  portionSize: string; // e.g., "1 katori", "1 piece"
  macros: {
    calories: number;
    protein: number; // grams
    carbs: number; // grams
    fat: number; // grams
  };
}

export const INDIAN_FOOD_DATABASE: FoodItem[] = [
  {
    id: "f1",
    name: "Dal Tadka",
    category: "Home",
    dietType: "Vegetarian",
    portionSize: "1 katori (150g)",
    macros: { calories: 150, protein: 7, carbs: 20, fat: 5 }
  },
  {
    id: "f2",
    name: "Paneer Tikka Masala",
    category: "Restaurant",
    dietType: "Vegetarian",
    portionSize: "1 katori (150g)",
    macros: { calories: 280, protein: 12, carbs: 10, fat: 22 }
  },
  {
    id: "f3",
    name: "Chicken Biryani",
    category: "Restaurant",
    dietType: "Non-vegetarian",
    portionSize: "1 plate (300g)",
    macros: { calories: 450, protein: 25, carbs: 45, fat: 18 }
  },
  {
    id: "f4",
    name: "Masala Dosa",
    category: "Street",
    dietType: "Vegetarian",
    portionSize: "1 dosa",
    macros: { calories: 250, protein: 5, carbs: 40, fat: 8 }
  },
  {
    id: "f5",
    name: "Moong Dal Chilla",
    category: "Home",
    dietType: "Vegetarian",
    portionSize: "1 chilla (50g)",
    macros: { calories: 90, protein: 5, carbs: 12, fat: 2 }
  }
];
