export interface RecipeItem {
  id: string;
  title: string;
  subtitle: string;
  cuisine: "North Indian" | "South Indian" | "Pan-Indian" | "Global" | "East Indian" | "West Indian";
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack" | "High Protein";
  prepTimeMin: number;
  cookTimeMin: number;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  isVegetarian: boolean;
  isVegan: boolean;
  dietaryTags: string[];
  ingredients: { name: string; amount: string }[];
  instructions: string[];
  youtubeVideoId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  chefNote?: string;
}

export const CURATED_RECIPES: RecipeItem[] = [
  {
    id: "rec-1",
    title: "High Protein Paneer Bhurji",
    subtitle: "Quick scrambled cottage cheese loaded with capsicum, tomatoes & spices.",
    cuisine: "North Indian",
    category: "High Protein",
    prepTimeMin: 10,
    cookTimeMin: 12,
    servings: 2,
    calories: 320,
    protein: 24,
    carbs: 8,
    fat: 22,
    fiber: 3,
    isVegetarian: true,
    isVegan: false,
    dietaryTags: ["High-Protein", "Keto-Friendly", "Quick & Easy"],
    ingredients: [
      { name: "Low-fat Paneer", amount: "200g (crumbled)" },
      { name: "Onion", amount: "1 medium (finely chopped)" },
      { name: "Tomato", amount: "1 medium (chopped)" },
      { name: "Green Capsicum", amount: "1/2 cup (dice)" },
      { name: "Green Chilies & Ginger", amount: "1 tsp paste" },
      { name: "Turmeric, Red Chili & Garam Masala", amount: "1/2 tsp each" },
      { name: "Olive Oil / Ghee", amount: "1 tsp" }
    ],
    instructions: [
      "Heat 1 tsp oil in a pan. Add cumin seeds and chopped ginger-green chili paste.",
      "Sauté onions and capsicum for 3-4 minutes until translucent.",
      "Add tomatoes, turmeric, red chili powder, and salt. Cook until soft.",
      "Crumble fresh paneer into the pan and toss gently for 2 minutes.",
      "Garnish with coriander leaves and serve warm with multigrain roti."
    ],
    youtubeVideoId: "U330Tj8D3lY",
    youtubeUrl: "https://www.youtube.com/watch?v=U330Tj8D3lY",
    thumbnailUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=800&auto=format&fit=crop",
    chefNote: "Pair with 2 egg whites or a scoop of protein shake for a 40g+ protein power meal."
  },
  {
    id: "rec-2",
    title: "Healthy Oats Upma",
    subtitle: "Fibrous South-Indian style oats cooked with roasted mustard seeds & veggies.",
    cuisine: "South Indian",
    category: "Breakfast",
    prepTimeMin: 8,
    cookTimeMin: 10,
    servings: 2,
    calories: 210,
    protein: 8,
    carbs: 34,
    fat: 5,
    fiber: 6,
    isVegetarian: true,
    isVegan: true,
    dietaryTags: ["High-Fiber", "Vegan", "Heart-Healthy"],
    ingredients: [
      { name: "Rolled Oats", amount: "1 cup" },
      { name: "Mustard Seeds & Curry Leaves", amount: "1 tsp" },
      { name: "Mixed Veggies (Carrots, Peas)", amount: "1/2 cup" },
      { name: "Roasted Peanuts", amount: "1 tbsp" },
      { name: "Lemon Juice", amount: "1 tbsp" }
    ],
    instructions: [
      "Dry roast oats in a pan for 3 minutes and set aside.",
      "Splutter mustard seeds, chana dal, urad dal, and curry leaves in 1 tsp oil.",
      "Add onions, chilies, carrots, and green peas. Sauté until tender.",
      "Add 1.5 cups water and salt. Bring to boil.",
      "Stir in roasted oats, reduce heat, and cover for 3 minutes.",
      "Drizzle fresh lemon juice and top with roasted peanuts."
    ],
    youtubeVideoId: "D8h71m8pB08",
    youtubeUrl: "https://www.youtube.com/watch?v=D8h71m8pB08",
    thumbnailUrl: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?q=80&w=800&auto=format&fit=crop",
    chefNote: "Great low-glycemic breakfast that stabilizes blood sugar throughout the morning."
  },
  {
    id: "rec-3",
    title: "Grilled Tandoori Chicken Breast",
    subtitle: "Juicy yogurt & spice marinaded chicken breast grilled to perfection.",
    cuisine: "North Indian",
    category: "High Protein",
    prepTimeMin: 15,
    cookTimeMin: 15,
    servings: 2,
    calories: 290,
    protein: 42,
    carbs: 4,
    fat: 10,
    fiber: 1,
    isVegetarian: false,
    isVegan: false,
    dietaryTags: ["High-Protein", "Low-Carb", "Muscle-Building"],
    ingredients: [
      { name: "Boneless Chicken Breast", amount: "300g" },
      { name: "Greek Yogurt / Hung Curd", amount: "3 tbsp" },
      { name: "Kashmiri Red Chili & Garam Masala", amount: "1 tbsp" },
      { name: "Ginger Garlic Paste", amount: "1 tbsp" },
      { name: "Lemon Juice & Kasuri Methi", amount: "1 tsp each" }
    ],
    instructions: [
      "Score chicken breast diagonally.",
      "Mix yogurt, ginger-garlic paste, spices, lemon juice, and salt to form marinade.",
      "Coat chicken thoroughly and marinate for 20 minutes.",
      "Grill on a non-stick pan or oven at 200°C for 6-7 minutes on each side.",
      "Rest for 3 minutes before slicing. Serve with mint chutney."
    ],
    youtubeVideoId: "7fN4Z2z2V1E",
    youtubeUrl: "https://www.youtube.com/watch?v=7fN4Z2z2V1E",
    thumbnailUrl: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?q=80&w=800&auto=format&fit=crop",
    chefNote: "High lean protein count (42g) ideal for post-workout muscle recovery."
  },
  {
    id: "rec-4",
    title: "Protein Power Sprouted Moong Salad",
    subtitle: "Crunchy mung bean sprouts tossed with cucumber, pomegranates & tangy dressing.",
    cuisine: "Pan-Indian",
    category: "Snack",
    prepTimeMin: 10,
    cookTimeMin: 0,
    servings: 2,
    calories: 165,
    protein: 11,
    carbs: 26,
    fat: 2,
    fiber: 8,
    isVegetarian: true,
    isVegan: true,
    dietaryTags: ["Zero-Cooking", "High-Fiber", "Vegan", "Gut-Health"],
    ingredients: [
      { name: "Sprouted Green Moong", amount: "1.5 cups" },
      { name: "Cucumber & Tomato", amount: "1/2 cup diced" },
      { name: "Pomegranate Seeds", amount: "1/4 cup" },
      { name: "Chaat Masala & Roasted Cumin", amount: "1/2 tsp" },
      { name: "Lemon Juice & Fresh Mint", amount: "to taste" }
    ],
    instructions: [
      "Steam sprouts for 2 minutes (optional for easy digestion) or keep raw.",
      "In a large bowl, combine sprouts, cucumber, tomato, and pomegranate.",
      "Add chaat masala, roasted cumin powder, black salt, and lemon juice.",
      "Toss well and garnish with chopped coriander and mint."
    ],
    youtubeVideoId: "bJ1YpYqL6Y8",
    youtubeUrl: "https://www.youtube.com/watch?v=bJ1YpYqL6Y8",
    thumbnailUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=800&auto=format&fit=crop",
    chefNote: "Packed with active enzymes and fiber to boost digestion and satiety."
  },
  {
    id: "rec-5",
    title: "High Protein Palak Egg Curry",
    subtitle: "Hard-boiled eggs simmered in a spiced spinach garlic gravy.",
    cuisine: "North Indian",
    category: "Dinner",
    prepTimeMin: 12,
    cookTimeMin: 18,
    servings: 2,
    calories: 260,
    protein: 20,
    carbs: 10,
    fat: 15,
    fiber: 4,
    isVegetarian: false,
    isVegan: false,
    dietaryTags: ["High-Protein", "Keto-Friendly", "Iron-Rich"],
    ingredients: [
      { name: "Hard Boiled Eggs", amount: "4 whole" },
      { name: "Fresh Spinach (Palak)", amount: "250g (blanched & pureed)" },
      { name: "Garlic", amount: "6 cloves (minced)" },
      { name: "Onion & Tomato Purée", amount: "1/2 cup" },
      { name: "Coriander & Garam Masala", amount: "1 tsp" }
    ],
    instructions: [
      "Blanch spinach leaves in boiling water for 2 minutes, then plunge into ice water and puree.",
      "Pan-fry boiled eggs slightly with a pinch of turmeric until golden.",
      "In 1 tsp oil, sauté minced garlic until fragrant, then add onion-tomato puree.",
      "Pour in spinach puree, salt, and spices. Simmer for 5 minutes.",
      "Add eggs to gravy and cook for 2 more minutes."
    ],
    youtubeVideoId: "Qp4wY7e4R20",
    youtubeUrl: "https://www.youtube.com/watch?v=Qp4wY7e4R20",
    thumbnailUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop",
    chefNote: "Spinach provides iron and folate, combined with complete egg protein."
  },
  {
    id: "rec-6",
    title: "Classic Rajma Masala",
    subtitle: "Slow-cooked red kidney bean curry infused with aromatic North Indian spices.",
    cuisine: "North Indian",
    category: "Lunch",
    prepTimeMin: 15,
    cookTimeMin: 30,
    servings: 3,
    calories: 240,
    protein: 12,
    carbs: 38,
    fat: 5,
    fiber: 9,
    isVegetarian: true,
    isVegan: true,
    dietaryTags: ["High-Fiber", "Vegan", "Comfort-Food"],
    ingredients: [
      { name: "Red Kidney Beans (Rajma)", amount: "1 cup (soaked overnight)" },
      { name: "Tomato & Onion Gravy", amount: "1 cup" },
      { name: "Ginger-Garlic & Green Chili", amount: "1 tbsp paste" },
      { name: "Rajma Masala Powder", amount: "1.5 tbsp" }
    ],
    instructions: [
      "Pressure cook soaked rajma with salt and whole spices for 6-7 whistles until soft.",
      "Sauté ginger-garlic and onion-tomato gravy base in a heavy pot.",
      "Add rajma masala, coriander powder, and chili powder.",
      "Add cooked rajma along with its water. Simmer on low heat for 15 minutes.",
      "Serve hot with steamed brown or basmati rice."
    ],
    youtubeVideoId: "3m0Vv5U8a9g",
    youtubeUrl: "https://www.youtube.com/watch?v=3m0Vv5U8a9g",
    thumbnailUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
    chefNote: "Rich complex carbohydrates and soluble fiber for sustained energy."
  }
];