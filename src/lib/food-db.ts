import type { FoodItem } from "./store";

export type FoodCategory =
  | "Fruits"
  | "Vegetables"
  | "Protein"
  | "Grains"
  | "Snacks"
  | "Beverages"
  | "Meals";

export interface CategorizedFood extends FoodItem {
  category: FoodCategory;
}

export const FOOD_DB: CategorizedFood[] = [
  // Fruits
  { id: "fr1", category: "Fruits", name: "Apple", serving: "1 medium", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: "fr2", category: "Fruits", name: "Banana", serving: "1 medium", calories: 105, protein: 1.3, carbs: 27, fat: 0.3 },
  { id: "fr3", category: "Fruits", name: "Mango", serving: "1 cup sliced", calories: 99, protein: 1.4, carbs: 25, fat: 0.6 },
  { id: "fr4", category: "Fruits", name: "Orange", serving: "1 medium", calories: 62, protein: 1.2, carbs: 15, fat: 0.2 },
  { id: "fr5", category: "Fruits", name: "Grapes", serving: "1 cup", calories: 104, protein: 1.1, carbs: 27, fat: 0.2 },
  { id: "fr6", category: "Fruits", name: "Watermelon", serving: "1 cup diced", calories: 46, protein: 0.9, carbs: 12, fat: 0.2 },
  { id: "fr7", category: "Fruits", name: "Pineapple", serving: "1 cup chunks", calories: 82, protein: 0.9, carbs: 22, fat: 0.2 },
  { id: "fr8", category: "Fruits", name: "Papaya", serving: "1 cup cubed", calories: 62, protein: 0.7, carbs: 16, fat: 0.4 },
  { id: "fr9", category: "Fruits", name: "Kiwi", serving: "1 fruit", calories: 42, protein: 0.8, carbs: 10, fat: 0.4 },
  { id: "fr10", category: "Fruits", name: "Strawberry", serving: "1 cup", calories: 49, protein: 1, carbs: 12, fat: 0.5 },
  { id: "fr11", category: "Fruits", name: "Blueberries", serving: "1 cup", calories: 84, protein: 1.1, carbs: 21, fat: 0.5 },
  { id: "fr12", category: "Fruits", name: "Avocado", serving: "1/2 fruit", calories: 161, protein: 2, carbs: 8.5, fat: 15 },

  // Vegetables
  { id: "vg1", category: "Vegetables", name: "Broccoli", serving: "1 cup", calories: 55, protein: 3.7, carbs: 11, fat: 0.6 },
  { id: "vg2", category: "Vegetables", name: "Spinach", serving: "1 cup raw", calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1 },
  { id: "vg3", category: "Vegetables", name: "Tomato", serving: "1 medium", calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2 },
  { id: "vg4", category: "Vegetables", name: "Carrot", serving: "1 medium", calories: 25, protein: 0.6, carbs: 6, fat: 0.1 },
  { id: "vg5", category: "Vegetables", name: "Cucumber", serving: "1 cup sliced", calories: 16, protein: 0.7, carbs: 3.8, fat: 0.1 },
  { id: "vg6", category: "Vegetables", name: "Onion", serving: "1 medium", calories: 44, protein: 1.2, carbs: 10, fat: 0.1 },
  { id: "vg7", category: "Vegetables", name: "Bell Pepper", serving: "1 medium", calories: 37, protein: 1.2, carbs: 7, fat: 0.4 },
  { id: "vg8", category: "Vegetables", name: "Lettuce", serving: "1 cup", calories: 8, protein: 0.6, carbs: 1.6, fat: 0.1 },
  { id: "vg9", category: "Vegetables", name: "Cauliflower", serving: "1 cup", calories: 27, protein: 2.1, carbs: 5.3, fat: 0.3 },
  { id: "vg10", category: "Vegetables", name: "Green Beans", serving: "1 cup", calories: 31, protein: 1.8, carbs: 7, fat: 0.2 },
  { id: "vg11", category: "Vegetables", name: "Sweet Potato", serving: "1 medium", calories: 112, protein: 2, carbs: 26, fat: 0.1 },
  { id: "vg12", category: "Vegetables", name: "Kale", serving: "1 cup", calories: 33, protein: 2.9, carbs: 6.7, fat: 0.6 },

  // Protein
  { id: "pr1", category: "Protein", name: "Chicken Breast", serving: "100 g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "pr2", category: "Protein", name: "Eggs", serving: "2 large", calories: 156, protein: 12.6, carbs: 1.2, fat: 11 },
  { id: "pr3", category: "Protein", name: "Salmon", serving: "150 g", calories: 280, protein: 39, carbs: 0, fat: 13 },
  { id: "pr4", category: "Protein", name: "Tuna (canned)", serving: "100 g", calories: 132, protein: 28, carbs: 0, fat: 1 },
  { id: "pr5", category: "Protein", name: "Paneer", serving: "100 g", calories: 265, protein: 18, carbs: 1.2, fat: 21 },
  { id: "pr6", category: "Protein", name: "Tofu", serving: "100 g", calories: 144, protein: 17, carbs: 3, fat: 9 },
  { id: "pr7", category: "Protein", name: "Greek Yogurt", serving: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0 },
  { id: "pr8", category: "Protein", name: "Lentils (cooked)", serving: "1 cup", calories: 230, protein: 18, carbs: 40, fat: 0.8 },
  { id: "pr9", category: "Protein", name: "Chickpeas (cooked)", serving: "1 cup", calories: 269, protein: 14.5, carbs: 45, fat: 4.2 },
  { id: "pr10", category: "Protein", name: "Whey Protein", serving: "1 scoop", calories: 120, protein: 24, carbs: 3, fat: 1 },
  { id: "pr11", category: "Protein", name: "Cottage Cheese", serving: "1 cup", calories: 220, protein: 25, carbs: 9, fat: 9 },
  { id: "pr12", category: "Protein", name: "Beef Steak", serving: "150 g", calories: 380, protein: 46, carbs: 0, fat: 21 },
  { id: "pr13", category: "Protein", name: "Turkey Breast", serving: "100 g", calories: 135, protein: 30, carbs: 0, fat: 1 },
  { id: "pr14", category: "Protein", name: "Black Beans", serving: "1 cup", calories: 227, protein: 15, carbs: 41, fat: 0.9 },

  // Grains
  { id: "gr1", category: "Grains", name: "White Rice (cooked)", serving: "1 cup", calories: 206, protein: 4.3, carbs: 45, fat: 0.4 },
  { id: "gr2", category: "Grains", name: "Brown Rice (cooked)", serving: "1 cup", calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { id: "gr3", category: "Grains", name: "Oats", serving: "1 cup cooked", calories: 158, protein: 6, carbs: 27, fat: 3.2 },
  { id: "gr4", category: "Grains", name: "Quinoa", serving: "1 cup cooked", calories: 222, protein: 8, carbs: 39, fat: 3.6 },
  { id: "gr5", category: "Grains", name: "Whole Wheat Bread", serving: "1 slice", calories: 80, protein: 4, carbs: 14, fat: 1 },
  { id: "gr6", category: "Grains", name: "Pasta (cooked)", serving: "1 cup", calories: 221, protein: 8, carbs: 43, fat: 1.3 },
  { id: "gr7", category: "Grains", name: "Chapati", serving: "1 piece", calories: 104, protein: 3, carbs: 18, fat: 2.5 },
  { id: "gr8", category: "Grains", name: "Dosa", serving: "1 plain", calories: 168, protein: 4, carbs: 29, fat: 3.7 },
  { id: "gr9", category: "Grains", name: "Idli", serving: "2 pieces", calories: 78, protein: 2, carbs: 17, fat: 0.4 },
  { id: "gr10", category: "Grains", name: "Poha", serving: "1 cup", calories: 180, protein: 4, carbs: 32, fat: 4 },
  { id: "gr11", category: "Grains", name: "Bagel", serving: "1 medium", calories: 245, protein: 10, carbs: 48, fat: 1.5 },
  { id: "gr12", category: "Grains", name: "Tortilla", serving: "1 medium", calories: 138, protein: 4, carbs: 23, fat: 3.5 },

  // Snacks
  { id: "sn1", category: "Snacks", name: "Almonds", serving: "30 g", calories: 173, protein: 6, carbs: 6, fat: 15 },
  { id: "sn2", category: "Snacks", name: "Cashews", serving: "30 g", calories: 157, protein: 5, carbs: 9, fat: 12 },
  { id: "sn3", category: "Snacks", name: "Peanut Butter", serving: "2 tbsp", calories: 188, protein: 8, carbs: 6, fat: 16 },
  { id: "sn4", category: "Snacks", name: "Protein Bar", serving: "1 bar", calories: 210, protein: 20, carbs: 22, fat: 7 },
  { id: "sn5", category: "Snacks", name: "Popcorn (air-popped)", serving: "3 cups", calories: 93, protein: 3, carbs: 19, fat: 1.1 },
  { id: "sn6", category: "Snacks", name: "Dark Chocolate (70%)", serving: "30 g", calories: 170, protein: 2, carbs: 13, fat: 12 },
  { id: "sn7", category: "Snacks", name: "Trail Mix", serving: "30 g", calories: 137, protein: 4, carbs: 13, fat: 9 },
  { id: "sn8", category: "Snacks", name: "Potato Chips", serving: "30 g", calories: 152, protein: 2, carbs: 15, fat: 10 },
  { id: "sn9", category: "Snacks", name: "Cookies", serving: "2 pieces", calories: 160, protein: 2, carbs: 22, fat: 7 },
  { id: "sn10", category: "Snacks", name: "Energy Bar", serving: "1 bar", calories: 240, protein: 9, carbs: 35, fat: 7 },
  { id: "sn11", category: "Snacks", name: "Walnuts", serving: "30 g", calories: 196, protein: 4.5, carbs: 4, fat: 19.5 },
  { id: "sn12", category: "Snacks", name: "Hummus", serving: "2 tbsp", calories: 70, protein: 2, carbs: 6, fat: 5 },
  { id: "sn13", category: "Snacks", name: "Granola Bar", serving: "1 bar", calories: 130, protein: 3, carbs: 22, fat: 4 },
  { id: "sn14", category: "Snacks", name: "Mixed Berries", serving: "1 cup", calories: 70, protein: 1, carbs: 17, fat: 0.4 },

  // Beverages
  { id: "bv1", category: "Beverages", name: "Coffee (black)", serving: "1 cup", calories: 2, protein: 0.3, carbs: 0, fat: 0 },
  { id: "bv2", category: "Beverages", name: "Tea (plain)", serving: "1 cup", calories: 2, protein: 0, carbs: 0.5, fat: 0 },
  { id: "bv3", category: "Beverages", name: "Green Tea", serving: "1 cup", calories: 2, protein: 0, carbs: 0, fat: 0 },
  { id: "bv4", category: "Beverages", name: "Milk (whole)", serving: "1 cup", calories: 149, protein: 8, carbs: 12, fat: 8 },
  { id: "bv5", category: "Beverages", name: "Coconut Water", serving: "1 cup", calories: 46, protein: 1.7, carbs: 9, fat: 0.5 },
  { id: "bv6", category: "Beverages", name: "Orange Juice", serving: "1 cup", calories: 112, protein: 2, carbs: 26, fat: 0.5 },
  { id: "bv7", category: "Beverages", name: "Soft Drink (cola)", serving: "330 ml", calories: 139, protein: 0, carbs: 39, fat: 0 },
  { id: "bv8", category: "Beverages", name: "Sports Drink", serving: "500 ml", calories: 125, protein: 0, carbs: 35, fat: 0 },
  { id: "bv9", category: "Beverages", name: "Almond Milk (unsweetened)", serving: "1 cup", calories: 30, protein: 1, carbs: 1, fat: 2.5 },
  { id: "bv10", category: "Beverages", name: "Latte", serving: "1 cup", calories: 135, protein: 8, carbs: 13, fat: 5 },
  { id: "bv11", category: "Beverages", name: "Smoothie", serving: "1 glass", calories: 180, protein: 5, carbs: 32, fat: 4 },
  { id: "bv12", category: "Beverages", name: "Beer", serving: "330 ml", calories: 153, protein: 1.6, carbs: 12.6, fat: 0 },

  // Meals
  { id: "ml1", category: "Meals", name: "Chicken Biryani", serving: "1 plate", calories: 490, protein: 24, carbs: 60, fat: 17 },
  { id: "ml2", category: "Meals", name: "Paneer Butter Masala", serving: "1 cup", calories: 380, protein: 14, carbs: 18, fat: 28 },
  { id: "ml3", category: "Meals", name: "Pizza Slice (pepperoni)", serving: "1 slice", calories: 298, protein: 13, carbs: 34, fat: 12 },
  { id: "ml4", category: "Meals", name: "Cheeseburger", serving: "1 burger", calories: 535, protein: 25, carbs: 40, fat: 30 },
  { id: "ml5", category: "Meals", name: "Caesar Salad", serving: "1 bowl", calories: 360, protein: 9, carbs: 16, fat: 28 },
  { id: "ml6", category: "Meals", name: "Turkey Sandwich", serving: "1 sandwich", calories: 320, protein: 22, carbs: 38, fat: 8 },
  { id: "ml7", category: "Meals", name: "Fried Rice", serving: "1 cup", calories: 333, protein: 9, carbs: 41, fat: 14 },
  { id: "ml8", category: "Meals", name: "Pasta Alfredo", serving: "1 plate", calories: 540, protein: 18, carbs: 60, fat: 25 },
  { id: "ml9", category: "Meals", name: "Sushi Roll", serving: "6 pieces", calories: 250, protein: 9, carbs: 38, fat: 7 },
  { id: "ml10", category: "Meals", name: "Chicken Wrap", serving: "1 wrap", calories: 480, protein: 28, carbs: 38, fat: 24 },
  { id: "ml11", category: "Meals", name: "Avocado Toast", serving: "1 slice", calories: 250, protein: 7, carbs: 24, fat: 15 },
  { id: "ml12", category: "Meals", name: "Grilled Salmon Bowl", serving: "1 bowl", calories: 520, protein: 38, carbs: 42, fat: 22 },
  { id: "ml13", category: "Meals", name: "Veggie Stir Fry", serving: "1 plate", calories: 280, protein: 10, carbs: 38, fat: 10 },
  { id: "ml14", category: "Meals", name: "Tacos (2 pieces)", serving: "2 tacos", calories: 380, protein: 18, carbs: 32, fat: 20 },
  { id: "ml15", category: "Meals", name: "Pad Thai", serving: "1 plate", calories: 486, protein: 20, carbs: 60, fat: 18 },
  { id: "ml16", category: "Meals", name: "Omelette (3 eggs)", serving: "1 omelette", calories: 304, protein: 21, carbs: 2, fat: 23 },
  { id: "ml17", category: "Meals", name: "Burrito Bowl", serving: "1 bowl", calories: 620, protein: 32, carbs: 70, fat: 22 },
  { id: "ml18", category: "Meals", name: "Ramen", serving: "1 bowl", calories: 436, protein: 14, carbs: 60, fat: 16 },
  { id: "fr13", category: "Fruits", name: "Peach", serving: "1 medium", calories: 59, protein: 1.4, carbs: 14, fat: 0.4 },
  { id: "fr14", category: "Fruits", name: "Pear", serving: "1 medium", calories: 101, protein: 0.6, carbs: 27, fat: 0.2 },
  { id: "vg13", category: "Vegetables", name: "Zucchini", serving: "1 cup", calories: 21, protein: 1.5, carbs: 4, fat: 0.4 },
  { id: "vg14", category: "Vegetables", name: "Mushrooms", serving: "1 cup", calories: 15, protein: 2.2, carbs: 2.3, fat: 0.2 },
  { id: "gr13", category: "Grains", name: "Couscous (cooked)", serving: "1 cup", calories: 176, protein: 6, carbs: 36, fat: 0.3 },
  { id: "sn15", category: "Snacks", name: "Pretzels", serving: "30 g", calories: 113, protein: 3, carbs: 24, fat: 0.8 },
  { id: "bv13", category: "Beverages", name: "Kombucha", serving: "1 cup", calories: 30, protein: 0, carbs: 7, fat: 0 },
];

export const CATEGORIES: FoodCategory[] = [
  "Fruits",
  "Vegetables",
  "Protein",
  "Grains",
  "Snacks",
  "Beverages",
  "Meals",
];
