import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { targetCalories = 2000, targetProtein = 140, dietaryPattern = "Vegetarian" } = body;

    const days = [
      {
        day: "Monday",
        breakfast: "Poha + Plain Curd + 1 Banana (380 kcal, 14g P)",
        lunch: "Yellow Dal + 2 Phulkas + Bhindi Sabzi + Salad (460 kcal, 16g P)",
        snack: "Sprouted Moong Chaat + Buttermilk (180 kcal, 11g P)",
        dinner: dietaryPattern === "Non-Vegetarian" 
          ? "Grilled Chicken Curry + 2 Phulkas + Salad (510 kcal, 38g P)"
          : "Paneer Bhurji (150g) + 2 Phulkas + Cucumber Raita (520 kcal, 28g P)",
      },
      {
        day: "Tuesday",
        breakfast: "2 Idlis + Sambar + Coconut Chutney (320 kcal, 10g P)",
        lunch: "Rajma Masala + 1 Cup Steamed Rice + Curd (490 kcal, 18g P)",
        snack: "Roasted Chana + Green Tea (150 kcal, 8g P)",
        dinner: "Palak Paneer + 2 Rotis + Tomato Onion Salad (480 kcal, 22g P)",
      },
      {
        day: "Wednesday",
        breakfast: "Vegetable Upma + 1 Glass Chaas (310 kcal, 9g P)",
        lunch: "Chole Masala + 2 Multigrain Phulkas + Dahi (510 kcal, 20g P)",
        snack: "Apple Slices + 10 Almonds (190 kcal, 4g P)",
        dinner: dietaryPattern === "Non-Vegetarian"
          ? "Egg Bhurji (3 Eggs) + 2 Rotis + Salad (460 kcal, 24g P)"
          : "Tofu Vegetable Stir-Fry + 1 Cup Brown Rice (440 kcal, 22g P)",
      },
      {
        day: "Thursday",
        breakfast: "Oatmeal with Almond Milk & Chia Seeds (350 kcal, 12g P)",
        lunch: "Moong Dal Khichdi + Curd + Roasted Papad (460 kcal, 18g P)",
        snack: "Chilled Mint Buttermilk (50 kcal, 3g P)",
        dinner: "Paneer Tikka (Grilled) + 2 Phulkas + Mint Chutney (530 kcal, 30g P)",
      },
      {
        day: "Friday",
        breakfast: "Poha with Roasted Peanuts + 1 Boiled Egg (390 kcal, 15g P)",
        lunch: "Toor Dal + 2 Phulkas + Aloo Gobi + Salad (450 kcal, 14g P)",
        snack: "Moong Sprouts + Lemon Juice (120 kcal, 8g P)",
        dinner: "Soya Chunk Curry + 2 Rotis + Fresh Salad (470 kcal, 26g P)",
      },
      {
        day: "Saturday",
        breakfast: "Besan Chilla with Mint Chutney (2 pcs) (340 kcal, 16g P)",
        lunch: "Paneer Pulao + Mixed Veg Raita (520 kcal, 24g P)",
        snack: "Whey Protein Shake with Water (120 kcal, 24g P)",
        dinner: "Yellow Dal Tadka + 2 Rotis + Sauteed Veggies (440 kcal, 16g P)",
      },
      {
        day: "Sunday",
        breakfast: "Masala Omelette (or Tofu Scramble) + 2 Toast (380 kcal, 22g P)",
        lunch: "Sunday Special Biryani Bowl + Boondi Raita (560 kcal, 26g P)",
        snack: "Fresh Fruit Bowl + Chaat Masala (130 kcal, 2g P)",
        dinner: "Light Moong Dal Soup + 2 Phulkas + Bhindi (410 kcal, 15g P)",
      },
    ];

    return NextResponse.json({
      plan: {
        title: `Adaptive ${dietaryPattern} Plan`,
        targetCalories,
        targetProtein,
        days,
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
