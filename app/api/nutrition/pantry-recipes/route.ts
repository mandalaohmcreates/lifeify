import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";

interface PantryRecipeRequest {
  ingredients: string[];
  targetCalories?: number;
  dietPreference?: "any" | "vegetarian" | "vegan" | "eggetarian" | "high_protein";
  mealType?: "BREAKFAST" | "LUNCH" | "SNACK" | "DINNER";
}

interface GeneratedRecipe {
  id: string;
  title: string;
  emoji: string;
  readyInMinutes: number;
  difficulty: "Easy" | "Medium" | "Quick";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  matchPercentage: number;
  usedIngredients: string[];
  missingIngredients: string[];
  instructions: string[];
  tips: string;
}

const RECIPE_BLUEPRINTS: Array<{
  id: string;
  title: string;
  emoji: string;
  required: string[];
  optional: string[];
  readyInMinutes: number;
  difficulty: "Easy" | "Medium" | "Quick";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  diet: "veg" | "egg" | "non-veg" | "vegan";
  instructions: string[];
  tips: string;
}> = [
  {
    id: "pantry-egg-bhurji",
    title: "Masala Egg Bhurji with Toast",
    emoji: "🍳",
    required: ["egg"],
    optional: ["onion", "tomato", "bread", "oil", "spices", "garlic", "chili"],
    readyInMinutes: 12,
    difficulty: "Quick",
    calories: 340,
    proteinG: 22,
    carbsG: 26,
    fatG: 16,
    diet: "egg",
    instructions: [
      "Finely dice onions, tomatoes, and green chilies.",
      "Heat 1 tsp oil in a pan, add cumin and sauté the onions until golden brown.",
      "Add chopped tomatoes, turmeric, red chili powder, and salt. Cook until softened.",
      "Crack 3 whole eggs directly into the pan and scramble briskly over medium heat for 2-3 mins.",
      "Toast 1-2 slices of bread and serve hot with fresh coriander."
    ],
    tips: "Add a squeeze of fresh lemon at the end for enhanced iron absorption."
  },
  {
    id: "pantry-paneer-stirfry",
    title: "High-Protein Paneer & Veggie Sauté",
    emoji: "🧀",
    required: ["paneer"],
    optional: ["onion", "tomato", "spinach", "capsicum", "garlic", "oil", "spices"],
    readyInMinutes: 15,
    difficulty: "Easy",
    calories: 380,
    proteinG: 26,
    carbsG: 14,
    fatG: 24,
    diet: "veg",
    instructions: [
      "Cut 150g fresh paneer into bite-sized cubes.",
      "In a hot pan with 1 tsp oil, sauté crushed garlic, diced onions, and vegetables for 4 minutes.",
      "Add turmeric, garam masala, crushed black pepper, and salt.",
      "Toss the paneer cubes gently for 3 minutes until slightly golden on the edges.",
      "Garnish with chopped cilantro and enjoy hot."
    ],
    tips: "Do not overcook paneer to keep it juicy and soft."
  },
  {
    id: "pantry-curd-rice",
    title: "Probiotic South Indian Curd Rice (Thayir Sadam)",
    emoji: "🍚",
    required: ["curd", "rice"],
    optional: ["mustard", "chili", "ginger", "curry leaves", "oil", "salt"],
    readyInMinutes: 10,
    difficulty: "Quick",
    calories: 310,
    proteinG: 9,
    carbsG: 52,
    fatG: 6,
    diet: "veg",
    instructions: [
      "Take 1 cup cooked warm or cooled rice and mash slightly with a fork.",
      "Mix in 1 cup fresh curd/dahi and 1/2 tsp salt until creamy.",
      "In a small tempering pan, heat 1 tsp oil with mustard seeds, grated ginger, and chopped green chili.",
      "Pour the sizzling tempering over the curd rice and mix thoroughly."
    ],
    tips: "Excellent for gut microbiome recovery and post-workout cooling."
  },
  {
    id: "pantry-moong-khichdi",
    title: "Healing Yellow Dal & Rice Khichdi",
    emoji: "🍲",
    required: ["rice", "dal"],
    optional: ["onion", "tomato", "ghee", "cumin", "turmeric", "garlic", "salt"],
    readyInMinutes: 20,
    difficulty: "Easy",
    calories: 360,
    proteinG: 14,
    carbsG: 62,
    fatG: 5,
    diet: "veg",
    instructions: [
      "Wash 1/2 cup rice and 1/2 cup yellow moong dal together.",
      "In a pressure cooker or deep pot, add 1 tsp ghee/oil with cumin seeds and minced garlic.",
      "Add turmeric, salt, 3.5 cups water, and the washed dal-rice mixture.",
      "Cook for 3 whistles or simmer for 18 mins until comforting and porridge-like.",
      "Serve warm with a spoon of curd or pickle."
    ],
    tips: "Complete amino acid profile combining cereal grains and legumes."
  },
  {
    id: "pantry-oats-power-bowl",
    title: "Protein Power Oats with Curd & Banana",
    emoji: "🥣",
    required: ["oats"],
    optional: ["curd", "milk", "banana", "peanut butter", "honey", "apple"],
    readyInMinutes: 8,
    difficulty: "Quick",
    calories: 390,
    proteinG: 18,
    carbsG: 58,
    fatG: 9,
    diet: "veg",
    instructions: [
      "Dry roast 50g rolled oats for 2 minutes in a pan until nutty aroma appears.",
      "Add 1 cup water/milk and cook for 3-4 minutes until thick and creamy.",
      "Transfer to a bowl and fold in 3 tbsp curd or Greek yogurt.",
      "Top with sliced banana or apple and a spoonful of peanut butter/honey."
    ],
    tips: "Beta-glucan soluble fiber sustains steady insulin levels for hours."
  },
  {
    id: "pantry-egg-fried-rice",
    title: "Quick Pantry Egg Fried Rice",
    emoji: "🥢",
    required: ["egg", "rice"],
    optional: ["onion", "garlic", "oil", "soy sauce", "spinach", "vegetables", "pepper"],
    readyInMinutes: 12,
    difficulty: "Easy",
    calories: 420,
    proteinG: 19,
    carbsG: 56,
    fatG: 12,
    diet: "egg",
    instructions: [
      "Heat 1 tbsp oil in a wok or skillet on high heat.",
      "Sauté chopped garlic and diced onions for 2 mins.",
      "Push veggies to side, crack 2 eggs in center, scramble until 80% cooked.",
      "Toss in 1.5 cups cooked leftover rice and stir fry vigorously.",
      "Season with salt, black pepper, and a dash of soy sauce if available."
    ],
    tips: "Day-old cold rice gives the crispest restaurant-grade texture."
  },
  {
    id: "pantry-spinach-dal",
    title: "Iron-Boosted Palak Dal Tadka",
    emoji: "🥬",
    required: ["dal", "spinach"],
    optional: ["tomato", "onion", "garlic", "cumin", "oil", "spices"],
    readyInMinutes: 20,
    difficulty: "Easy",
    calories: 290,
    proteinG: 16,
    carbsG: 44,
    fatG: 4,
    diet: "vegan",
    instructions: [
      "Boil 1 cup toor or moong dal with turmeric and salt until tender.",
      "Finely chop fresh spinach leaves.",
      "Heat 1 tsp oil, add cumin, chopped garlic, and onion; cook till aromatic.",
      "Add tomatoes and chopped spinach; cook for 3 minutes until wilted.",
      "Pour cooked dal into the spinach mix, simmer for 5 minutes, and finish with lemon."
    ],
    tips: "Rich in plant-based bioavailable non-heme iron and folate."
  },
  {
    id: "pantry-peanut-toast",
    title: "Crisp Peanut Butter & Banana Energy Toast",
    emoji: "🥪",
    required: ["bread", "peanut butter"],
    optional: ["banana", "honey", "cinnamon"],
    readyInMinutes: 5,
    difficulty: "Quick",
    calories: 320,
    proteinG: 12,
    carbsG: 42,
    fatG: 14,
    diet: "vegan",
    instructions: [
      "Toast 2 slices of whole wheat or multigrain bread until golden crisp.",
      "Spread 1 generous tbsp peanut butter across both slices.",
      "Layer with freshly sliced banana rounds.",
      "Sprinkle a pinch of cinnamon or drizzle a light touch of honey."
    ],
    tips: "Ideal pre-workout fuel 45 minutes before intense lifting."
  },
];

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as PantryRecipeRequest;
    const userIngredients = (body.ingredients || []).map((i) => i.toLowerCase().trim());
    const targetCalories = body.targetCalories || 450;

    if (userIngredients.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one ingredient from your pantry/fridge." },
        { status: 400 }
      );
    }

    // Match recipes based on ingredient overlap
    const scoredRecipes: GeneratedRecipe[] = RECIPE_BLUEPRINTS.map((bp) => {
      const matchedReq = bp.required.filter((r) =>
        userIngredients.some((u) => u.includes(r) || r.includes(u))
      );
      const matchedOpt = bp.optional.filter((o) =>
        userIngredients.some((u) => u.includes(o) || o.includes(u))
      );

      const allMatched = Array.from(new Set([...matchedReq, ...matchedOpt]));
      const missing = bp.required.filter((r) => !matchedReq.includes(r));

      // Calculate match percentage
      const reqScore = (matchedReq.length / bp.required.length) * 70;
      const optScore = (matchedOpt.length / Math.max(1, bp.optional.length)) * 30;
      const totalScore = Math.min(100, Math.round(reqScore + optScore));

      return {
        id: bp.id,
        title: bp.title,
        emoji: bp.emoji,
        readyInMinutes: bp.readyInMinutes,
        difficulty: bp.difficulty,
        calories: bp.calories,
        proteinG: bp.proteinG,
        carbsG: bp.carbsG,
        fatG: bp.fatG,
        matchPercentage: totalScore,
        usedIngredients: allMatched,
        missingIngredients: missing,
        instructions: bp.instructions,
        tips: bp.tips,
      };
    })
      .filter((r) => r.matchPercentage >= 35)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);

    const finalRecipes =
      scoredRecipes.length > 0
        ? scoredRecipes
        : [
            {
              id: "pantry-custom-bowl",
              title: `AI Chef Special: Sautéed ${userIngredients.slice(0, 2).map((s) => s.toUpperCase()).join(" & ")} Fusion Bowl`,
              emoji: "🍲",
              readyInMinutes: 15,
              difficulty: "Easy" as const,
              calories: Math.round(targetCalories),
              proteinG: Math.round(targetCalories * 0.05),
              carbsG: Math.round((targetCalories * 0.5) / 4),
              fatG: Math.round((targetCalories * 0.25) / 9),
              matchPercentage: 100,
              usedIngredients: userIngredients,
              missingIngredients: [],
              instructions: [
                `Prep and clean all your available ingredients: ${userIngredients.join(", ")}.`,
                "Heat a non-stick pan with 1 tsp oil/ghee and temper with basic spices (salt, pepper, cumin).",
                `Sauté ${userIngredients[0]} first until tender, followed by ${userIngredients.slice(1).join(" and ")}.`,
                "Simmer on medium flame with 2 tbsp water covered for 5 minutes.",
                "Season to taste with fresh lemon or herbs and serve hot!",
              ],
              tips: "Custom-calibrated to match your exact macro and calorie balance.",
            },
          ];

    return NextResponse.json({
      success: true,
      query: {
        ingredients: userIngredients,
        targetCalories,
      },
      recipes: finalRecipes,
    });
  } catch (error: any) {
    console.error("[PANTRY_RECIPES_API_ERROR]", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
