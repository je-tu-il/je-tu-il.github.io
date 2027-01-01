/**
 * MacroSnap — Offline Nutrition, BMR/TDEE & 125+ Bilingual Food Database Engine
 * Zero-dependency ES module. All food macros are per 100g (USDA / CIQUAL standard reference).
 */

export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const GOAL_PRESETS = {
  cut: { kcalFactor: 0.8, proteinPct: 0.32, carbsPct: 0.4, fatPct: 0.28 },
  maintain: { kcalFactor: 1.0, proteinPct: 0.28, carbsPct: 0.44, fatPct: 0.28 },
  lean_bulk: { kcalFactor: 1.1, proteinPct: 0.28, carbsPct: 0.48, fatPct: 0.24 },
  high_protein: { kcalFactor: 0.9, proteinPct: 0.38, carbsPct: 0.37, fatPct: 0.25 },
};

export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'];

export const FOOD_CATEGORIES = [
  'proteins',
  'carbs',
  'dairy',
  'produce',
  'fats',
  'french',
  'snacks',
];

/**
 * Compact tuple expansion to keep 126 real everyday FR & EN foods clean and fast:
 * [id, nameFr, nameEn, category, kcal, protein, carbs, fat, servingFr, servingEn, servingGrams]
 */
const RAW_FOODS = [
  // PROTEINS (24)
  ['chicken_breast', 'Blanc de poulet cuit', 'Chicken Breast (cooked)', 'proteins', 165, 31, 0, 3.6, '1 filet (150g)', '1 breast (150g)', 150],
  ['turkey_breast', 'Escalope de dinde', 'Turkey Breast', 'proteins', 135, 29, 0, 1.5, '1 escalope (140g)', '1 cutlet (140g)', 140],
  ['beef_steak_5', 'Steak haché 5% MG', 'Lean Beef Patty (5% fat)', 'proteins', 137, 21.4, 0, 5.2, '1 steak (125g)', '1 patty (125g)', 125],
  ['beef_steak_15', 'Steak haché 15% MG', 'Ground Beef (15% fat)', 'proteins', 215, 19.5, 0, 15, '1 steak (125g)', '1 patty (125g)', 125],
  ['salmon_fillet', 'Pavé de saumon', 'Salmon Fillet', 'proteins', 208, 20.4, 0, 13.4, '1 pavé (140g)', '1 fillet (140g)', 140],
  ['smoked_salmon', 'Saumon fumé', 'Smoked Salmon', 'proteins', 180, 22, 0, 10, '2 tranches (70g)', '2 slices (70g)', 70],
  ['tuna_canned', 'Thon au naturel', 'Canned Tuna in Water', 'proteins', 116, 25.5, 0, 1, '1 boîte égouttée (112g)', '1 drained can (112g)', 112],
  ['cod_fillet', 'Filet de cabillaud', 'Cod Fillet', 'proteins', 82, 18, 0, 0.7, '1 filet (150g)', '1 fillet (150g)', 150],
  ['shrimp_cooked', 'Crevettes cuites', 'Cooked Shrimp', 'proteins', 99, 24, 0.2, 0.3, '1 portion (100g)', '1 serving (100g)', 100],
  ['sardines_oil', 'Sardines à l’huile', 'Sardines in Olive Oil', 'proteins', 208, 24.6, 0, 11.5, '1 boîte (90g)', '1 tin (90g)', 90],
  ['egg_whole', 'Œuf entier', 'Whole Egg', 'proteins', 143, 12.6, 0.7, 9.5, '1 œuf moyen (60g)', '1 medium egg (60g)', 60],
  ['egg_white', 'Blanc d’œuf', 'Egg White', 'proteins', 52, 10.9, 0.7, 0.2, '1 blanc (33g)', '1 egg white (33g)', 33],
  ['ham_lean', 'Jambon blanc dégraissé', 'Lean Cooked Ham', 'proteins', 107, 21, 0.8, 2.2, '2 tranches (80g)', '2 slices (80g)', 80],
  ['bacon_lardons', 'Lardons fumés', 'Smoked Bacon Lardons', 'proteins', 275, 16, 0.5, 23, '1 poignée (50g)', '1 handful (50g)', 50],
  ['pork_tenderloin', 'Filet mignon de porc', 'Pork Tenderloin', 'proteins', 143, 26, 0, 3.5, '1 portion (150g)', '1 serving (150g)', 150],
  ['duck_breast', 'Magret de canard', 'Duck Breast', 'proteins', 210, 22, 0, 13, '1 portion (150g)', '1 serving (150g)', 150],
  ['tofu_firm', 'Tofu ferme nature', 'Firm Tofu', 'proteins', 144, 15.8, 2.8, 8.7, '1 bloc (125g)', '1 block (125g)', 125],
  ['tempeh', 'Tempeh nature', 'Plain Tempeh', 'proteins', 193, 20.3, 7.6, 10.8, '1 portion (100g)', '1 serving (100g)', 100],
  ['seitan', 'Seitan nature', 'Seitan', 'proteins', 148, 28, 4.5, 1.8, '1 portion (100g)', '1 serving (100g)', 100],
  ['whey_protein', 'Whey protéine (poudre)', 'Whey Protein Powder', 'proteins', 385, 78, 7, 5, '1 dose (30g)', '1 scoop (30g)', 30],
  ['plant_protein', 'Protéine végétale (poudre)', 'Plant Protein Powder', 'proteins', 375, 74, 8, 5.5, '1 dose (30g)', '1 scoop (30g)', 30],
  ['lentils_cooked', 'Lentilles vertes cuites', 'Cooked Green Lentils', 'proteins', 116, 9, 20, 0.4, '1 bol (180g)', '1 bowl (180g)', 180],
  ['chickpeas_cooked', 'Pois chiches cuits', 'Cooked Chickpeas', 'proteins', 164, 8.9, 27.4, 2.6, '1 bol (150g)', '1 bowl (150g)', 150],
  ['edamame', 'Edamame décortiqués', 'Shelled Edamame', 'proteins', 121, 11.9, 8.9, 5.2, '1 portion (100g)', '1 serving (100g)', 100],

  // CARBS & GRAINS (22)
  ['white_rice_cooked', 'Riz basmati cuit', 'Cooked Basmati Rice', 'carbs', 130, 2.7, 28.2, 0.3, '1 bol (180g)', '1 bowl (180g)', 180],
  ['brown_rice_cooked', 'Riz complet cuit', 'Cooked Brown Rice', 'carbs', 123, 2.7, 25.6, 1, '1 bol (180g)', '1 bowl (180g)', 180],
  ['pasta_cooked', 'Pâtes blanches cuites', 'Cooked White Pasta', 'carbs', 131, 5, 25, 1.1, '1 assiette (200g)', '1 plate (200g)', 200],
  ['whole_pasta_cooked', 'Pâtes complètes cuites', 'Cooked Whole Wheat Pasta', 'carbs', 124, 5.3, 26.5, 0.5, '1 assiette (200g)', '1 plate (200g)', 200],
  ['oats_dry', 'Flocons d’avoine (secs)', 'Rolled Oats (dry)', 'carbs', 379, 13.2, 67.7, 6.5, '1 bol (60g)', '1 bowl (60g)', 60],
  ['quinoa_cooked', 'Quinoa cuit', 'Cooked Quinoa', 'carbs', 120, 4.4, 21.3, 1.9, '1 bol (170g)', '1 bowl (170g)', 170],
  ['couscous_cooked', 'Semoule couscous cuite', 'Cooked Couscous', 'carbs', 112, 3.8, 23.2, 0.2, '1 bol (180g)', '1 bowl (180g)', 180],
  ['bulgur_cooked', 'Boulgour cuit', 'Cooked Bulgur', 'carbs', 83, 3.1, 18.6, 0.2, '1 bol (180g)', '1 bowl (180g)', 180],
  ['potato_boiled', 'Pomme de terre vapeur', 'Boiled Potato', 'carbs', 87, 1.9, 20.1, 0.1, '2 moyennes (200g)', '2 medium (200g)', 200],
  ['sweet_potato', 'Patate douce cuite', 'Baked Sweet Potato', 'carbs', 90, 2, 20.7, 0.2, '1 moyenne (180g)', '1 medium (180g)', 180],
  ['french_fries', 'Frites au four', 'Oven French Fries', 'carbs', 196, 3.2, 31, 6.5, '1 portion (150g)', '1 serving (150g)', 150],
  ['baguette', 'Baguette tradition', 'French Baguette', 'carbs', 274, 9.2, 56, 1.2, '1/4 baguette (60g)', '2 slices (60g)', 60],
  ['wholemeal_bread', 'Pain complet', 'Whole Wheat Bread', 'carbs', 247, 10, 43, 3.2, '2 tranches (70g)', '2 slices (70g)', 70],
  ['sourdough_bread', 'Pain au levain', 'Sourdough Bread', 'carbs', 260, 9.5, 51, 1.4, '2 tranches (80g)', '2 slices (80g)', 80],
  ['toast_bread', 'Pain de mie complet', 'Wholemeal Sandwich Bread', 'carbs', 265, 9.2, 46, 4.2, '2 tranches (75g)', '2 slices (75g)', 75],
  ['wrap_tortilla', 'Tortilla blé (wrap)', 'Wheat Tortilla Wrap', 'carbs', 305, 8.2, 51, 7.2, '1 wrap (62g)', '1 tortilla (62g)', 62],
  ['rice_cake', 'Galette de riz soufflé', 'Puffed Rice Cake', 'carbs', 387, 8.2, 81.5, 2.8, '2 galettes (18g)', '2 cakes (18g)', 18],
  ['muesli_no_sugar', 'Muesli sans sucres ajoutés', 'No-Added-Sugar Muesli', 'carbs', 368, 10.5, 62, 7.2, '1 bol (50g)', '1 bowl (50g)', 50],
  ['granola', 'Granola croustillant', 'Crunchy Granola', 'carbs', 455, 9, 63, 18, '1 bol (50g)', '1 bowl (50g)', 50],
  ['corn_canned', 'Maïs doux en boîte', 'Sweet Corn (canned)', 'carbs', 96, 3.2, 19, 1.2, '1 portion (100g)', '1 serving (100g)', 100],
  ['red_beans', 'Haricots rouges cuits', 'Cooked Kidney Beans', 'carbs', 127, 8.7, 22.8, 0.5, '1 portion (150g)', '1 serving (150g)', 150],
  ['rice_noodles', 'Nouilles de riz cuites', 'Cooked Rice Noodles', 'carbs', 109, 0.9, 24.9, 0.2, '1 bol (180g)', '1 bowl (180g)', 180],

  // DAIRY & ALTERNATIVES (16)
  ['skyr_plain', 'Skyr nature 0%', 'Plain Skyr 0%', 'dairy', 63, 10.6, 4, 0.2, '1 pot (150g)', '1 cup (150g)', 150],
  ['fromage_blanc_0', 'Fromage blanc 0%', 'Fromage Blanc 0%', 'dairy', 48, 8, 3.8, 0.1, '1 bol (150g)', '1 bowl (150g)', 150],
  ['fromage_blanc_3', 'Fromage blanc 3% MG', 'Fromage Blanc 3%', 'dairy', 73, 7.5, 3.8, 3.2, '1 bol (150g)', '1 bowl (150g)', 150],
  ['greek_yogurt', 'Yaourt grec nature', 'Plain Greek Yogurt', 'dairy', 97, 9, 3.6, 5, '1 pot (150g)', '1 cup (150g)', 150],
  ['plain_yogurt', 'Yaourt nature brassé', 'Plain Natural Yogurt', 'dairy', 61, 4.3, 4.7, 2.8, '1 pot (125g)', '1 pot (125g)', 125],
  ['cottage_cheese', 'Cottage cheese', 'Cottage Cheese', 'dairy', 98, 11.1, 3.4, 4.3, '1 portion (150g)', '1 serving (150g)', 150],
  ['milk_semi', 'Lait demi-écrémé', 'Semi-Skimmed Milk', 'dairy', 46, 3.2, 4.8, 1.5, '1 verre (250g)', '1 glass (250g)', 250],
  ['soy_milk', 'Boisson soja sans sucre', 'Unsweetened Soy Milk', 'dairy', 33, 3.3, 0.5, 1.8, '1 verre (250g)', '1 glass (250g)', 250],
  ['almond_milk', 'Lait d’amande sans sucre', 'Unsweetened Almond Milk', 'dairy', 15, 0.5, 0.3, 1.2, '1 verre (250g)', '1 glass (250g)', 250],
  ['oat_milk', 'Boisson avoine', 'Oat Milk', 'dairy', 45, 0.8, 7, 1.5, '1 verre (250g)', '1 glass (250g)', 250],
  ['comte_cheese', 'Comté affiné', 'Comté Cheese', 'dairy', 417, 27, 0.5, 34, '1 portion (30g)', '1 slice (30g)', 30],
  ['emmental', 'Emmental râpé', 'Grated Emmental', 'dairy', 380, 28.5, 0.4, 29.5, '1 poignée (30g)', '1 handful (30g)', 30],
  ['camembert', 'Camembert', 'Camembert Cheese', 'dairy', 299, 20, 0.5, 24, '1 part (35g)', '1 wedge (35g)', 35],
  ['mozzarella', 'Mozzarella boule', 'Fresh Mozzarella', 'dairy', 254, 18.5, 1, 19.5, '1/2 boule (62g)', '1/2 ball (62g)', 62],
  ['feta_cheese', 'Feta AOP', 'Feta Cheese', 'dairy', 264, 14.2, 4.1, 21.3, '1 portion (40g)', '1 serving (40g)', 40],
  ['parmesan', 'Parmesan râpé', 'Parmesan Cheese', 'dairy', 402, 35.8, 0.1, 28.4, '2 c. à s. (20g)', '2 tbsp (20g)', 20],

  // FRUITS & VEGETABLES (26)
  ['banana', 'Banane', 'Banana', 'produce', 89, 1.1, 22.8, 0.3, '1 moyenne (120g)', '1 medium (120g)', 120],
  ['apple', 'Pomme', 'Apple', 'produce', 52, 0.3, 13.8, 0.2, '1 moyenne (160g)', '1 medium (160g)', 160],
  ['orange', 'Orange', 'Orange', 'produce', 47, 0.9, 11.8, 0.1, '1 moyenne (150g)', '1 medium (150g)', 150],
  ['strawberries', 'Fraises', 'Strawberries', 'produce', 32, 0.7, 7.7, 0.3, '1 bol (150g)', '1 cup (150g)', 150],
  ['blueberries', 'Myrtilles', 'Blueberries', 'produce', 57, 0.7, 14.5, 0.3, '1 poignée (100g)', '1 cup (100g)', 100],
  ['raspberries', 'Framboises', 'Raspberries', 'produce', 52, 1.2, 11.9, 0.7, '1 poignée (100g)', '1 cup (100g)', 100],
  ['kiwi', 'Kiwi', 'Kiwi', 'produce', 61, 1.1, 14.7, 0.5, '1 fruit (75g)', '1 fruit (75g)', 75],
  ['pear', 'Poire', 'Pear', 'produce', 57, 0.4, 15.2, 0.1, '1 moyenne (170g)', '1 medium (170g)', 170],
  ['mango', 'Mangue fraîche', 'Fresh Mango', 'produce', 60, 0.8, 15, 0.4, '1/2 mangue (150g)', '1/2 mango (150g)', 150],
  ['grapes', 'Raisin blanc/noir', 'Grapes', 'produce', 69, 0.7, 18.1, 0.2, '1 grappe (120g)', '1 cup (120g)', 120],
  ['watermelon', 'Pastèque', 'Watermelon', 'produce', 30, 0.6, 7.6, 0.2, '1 tranche (200g)', '1 wedge (200g)', 200],
  ['clementine', 'Clémentine', 'Clementine', 'produce', 47, 0.9, 12, 0.2, '2 fruits (140g)', '2 fruits (140g)', 140],
  ['dates_medjool', 'Dattes Medjool', 'Medjool Dates', 'produce', 277, 1.8, 75, 0.2, '2 dattes (48g)', '2 dates (48g)', 48],
  ['broccoli', 'Brocoli cuit vapeur', 'Steamed Broccoli', 'produce', 35, 2.4, 7.2, 0.4, '1 portion (150g)', '1 serving (150g)', 150],
  ['spinach', 'Épinards frais', 'Fresh Spinach', 'produce', 23, 2.9, 3.6, 0.4, '1 grande poignée (80g)', '2 cups (80g)', 80],
  ['green_beans', 'Haricots verts', 'Green Beans', 'produce', 31, 1.8, 7, 0.2, '1 portion (150g)', '1 serving (150g)', 150],
  ['zucchini', 'Courgette', 'Zucchini / Courgette', 'produce', 17, 1.2, 3.1, 0.3, '1 moyenne (200g)', '1 medium (200g)', 200],
  ['carrot', 'Carotte crue', 'Raw Carrot', 'produce', 41, 0.9, 9.6, 0.2, '1 moyenne (100g)', '1 medium (100g)', 100],
  ['tomato', 'Tomate fraîche', 'Fresh Tomato', 'produce', 18, 0.9, 3.9, 0.2, '1 moyenne (130g)', '1 medium (130g)', 130],
  ['cucumber', 'Concombre', 'Cucumber', 'produce', 15, 0.7, 3.6, 0.1, '1/2 concombre (150g)', '1/2 cucumber (150g)', 150],
  ['bell_pepper', 'Poivron rouge', 'Red Bell Pepper', 'produce', 31, 1, 6, 0.3, '1 moyen (150g)', '1 medium (150g)', 150],
  ['mushrooms', 'Champignons de Paris', 'Button Mushrooms', 'produce', 22, 3.1, 3.3, 0.3, '1 portion (100g)', '1 cup (100g)', 100],
  ['cauliflower', 'Chou-fleur cuit', 'Cooked Cauliflower', 'produce', 23, 1.8, 4.1, 0.5, '1 portion (150g)', '1 serving (150g)', 150],
  ['lettuce_salad', 'Salade verte / Mâche', 'Mixed Green Salad', 'produce', 16, 1.4, 2.9, 0.2, '1 bol (75g)', '1 bowl (75g)', 75],
  ['onion', 'Oignon jaune', 'Yellow Onion', 'produce', 40, 1.1, 9.3, 0.1, '1 moyen (110g)', '1 medium (110g)', 110],
  ['peas_green', 'Petits pois cuits', 'Cooked Green Peas', 'produce', 84, 5.4, 15.6, 0.2, '1 portion (120g)', '1 serving (120g)', 120],

  // HEALTHY FATS & NUTS (12)
  ['avocado', 'Avocat frais', 'Fresh Avocado', 'fats', 160, 2, 8.5, 14.7, '1/2 avocat (80g)', '1/2 avocado (80g)', 80],
  ['olive_oil', 'Huile d’olive vierge', 'Extra Virgin Olive Oil', 'fats', 884, 0, 0, 100, '1 c. à s. (10g)', '1 tbsp (10g)', 10],
  ['butter', 'Beurre doux / demi-sel', 'Butter', 'fats', 717, 0.8, 0.1, 81, '1 noisette (10g)', '1 pat (10g)', 10],
  ['almonds', 'Amandes nature', 'Raw Almonds', 'fats', 579, 21.2, 21.6, 49.9, '1 poignée (25g)', '1 handful (25g)', 25],
  ['walnuts', 'Noix décortiquées', 'Walnuts', 'fats', 654, 15.2, 13.7, 65.2, '1 poignée (25g)', '1 handful (25g)', 25],
  ['cashews', 'Noix de cajou nature', 'Cashew Nuts', 'fats', 553, 18.2, 30.2, 43.9, '1 poignée (25g)', '1 handful (25g)', 25],
  ['peanut_butter', 'Beurre de cacahuète 100%', '100% Peanut Butter', 'fats', 598, 25, 16, 50, '1 c. à s. (20g)', '1 tbsp (20g)', 20],
  ['almond_butter', 'Purée d’amandes', 'Almond Butter', 'fats', 614, 21, 18.8, 55.5, '1 c. à s. (20g)', '1 tbsp (20g)', 20],
  ['chia_seeds', 'Graines de chia', 'Chia Seeds', 'fats', 486, 16.5, 42.1, 30.7, '1 c. à s. (15g)', '1 tbsp (15g)', 15],
  ['flax_seeds', 'Graines de lin moulues', 'Ground Flaxseeds', 'fats', 534, 18.3, 28.9, 42.2, '1 c. à s. (12g)', '1 tbsp (12g)', 12],
  ['dark_chocolate_85', 'Chocolat noir 85%', 'Dark Chocolate 85%', 'fats', 580, 9.5, 22, 48, '2 carrés (20g)', '2 squares (20g)', 20],
  ['hummus', 'Houmous nature', 'Classic Hummus', 'fats', 240, 7.5, 14, 17, '2 c. à s. (40g)', '2 tbsp (40g)', 40],

  // FRENCH & EVERYDAY MEALS (14)
  ['croissant', 'Croissant au beurre', 'Butter Croissant', 'french', 406, 8.2, 45.8, 21, '1 croissant (55g)', '1 croissant (55g)', 55],
  ['pain_chocolat', 'Pain au chocolat', 'Pain au Chocolat', 'french', 415, 7.5, 47, 21.5, '1 pièce (65g)', '1 pastry (65g)', 65],
  ['brioche', 'Brioche tranchée', 'Sliced Brioche', 'french', 346, 8.5, 51, 11.5, '1 tranche (40g)', '1 slice (40g)', 40],
  ['jambon_beurre', 'Sandwich jambon-beurre', 'Ham & Butter Baguette', 'french', 265, 12.2, 34, 8.6, '1 sandwich (190g)', '1 sandwich (190g)', 190],
  ['quiche_lorraine', 'Quiche lorraine', 'Quiche Lorraine', 'french', 278, 10.5, 18, 18.2, '1 part (160g)', '1 slice (160g)', 160],
  ['croque_monsieur', 'Croque-monsieur', 'Croque-Monsieur', 'french', 272, 13.8, 24.5, 13, '1 croque (140g)', '1 sandwich (140g)', 140],
  ['crepe_plain', 'Crêpe nature maison', 'Homemade Plain Crepe', 'french', 210, 6.8, 28, 7.5, '1 crêpe (55g)', '1 crepe (55g)', 55],
  ['ratatouille', 'Ratatouille provençale', 'Provençal Ratatouille', 'french', 54, 1.4, 5.8, 2.5, '1 portion (200g)', '1 serving (200g)', 200],
  ['beef_bourguignon', 'Bœuf bourguignon', 'Beef Bourguignon', 'french', 135, 14.5, 4.5, 6.2, '1 assiette (250g)', '1 serving (250g)', 250],
  ['poke_bowl_salmon', 'Poke bowl saumon riz', 'Salmon Poke Bowl', 'french', 152, 9.8, 18.5, 4.4, '1 bol (380g)', '1 bowl (380g)', 380],
  ['caesar_salad', 'Salade César poulet', 'Chicken Caesar Salad', 'french', 142, 11.2, 6.5, 8.2, '1 bol (300g)', '1 bowl (300g)', 300],
  ['pizza_margherita', 'Pizza Margherita', 'Margherita Pizza', 'french', 252, 10.5, 31.5, 9.2, '1/2 pizza (200g)', '1/2 pizza (200g)', 200],
  ['burger_classic', 'Cheeseburger classique', 'Classic Cheeseburger', 'french', 268, 14.5, 25, 12.2, '1 burger (200g)', '1 burger (200g)', 200],
  ['sushi_salmon', 'Sushi nigiri saumon', 'Salmon Nigiri Sushi', 'french', 158, 7.8, 24.5, 3.2, '4 pièces (140g)', '4 pieces (140g)', 140],

  // SNACKS & DRINKS (12)
  ['protein_bar', 'Barre protéinée', 'Protein Bar', 'snacks', 360, 33, 32, 11, '1 barre (60g)', '1 bar (60g)', 60],
  ['compote_no_sugar', 'Compote pomme sans sucre', 'No-Sugar Applesauce', 'snacks', 54, 0.3, 12.8, 0.1, '1 gourde (90g)', '1 pouch (90g)', 90],
  ['honey', 'Miel de fleurs', 'Flower Honey', 'snacks', 304, 0.3, 82.4, 0, '1 c. à c. (10g)', '1 tsp (10g)', 10],
  ['jam_fruit', 'Confiture fraise', 'Strawberry Jam', 'snacks', 250, 0.4, 61, 0.1, '1 c. à s. (20g)', '1 tbsp (20g)', 20],
  ['chocolate_spread', 'Pâte à tartiner noisette', 'Hazelnut Cocoa Spread', 'snacks', 539, 6.3, 57.5, 30.9, '1 c. à s. (20g)', '1 tbsp (20g)', 20],
  ['potato_chips', 'Chips nature', 'Salted Potato Chips', 'snacks', 536, 7, 53, 34, '1 petit paquet (35g)', '1 small bag (35g)', 35],
  ['popcorn_light', 'Pop-corn légèrement salé', 'Lightly Salted Popcorn', 'snacks', 387, 11, 74, 4.5, '1 bol (30g)', '1 bowl (30g)', 30],
  ['orange_juice', 'Jus d’orange pressé', 'Fresh Orange Juice', 'snacks', 45, 0.7, 10.4, 0.2, '1 verre (200g)', '1 glass (200g)', 200],
  ['cappuccino', 'Cappuccino (lait demi-écr.)', 'Cappuccino (semi-skim)', 'snacks', 34, 2.2, 3.4, 1.2, '1 tasse (200g)', '1 cup (200g)', 200],
  ['black_coffee', 'Café espresso noir', 'Black Espresso Coffee', 'snacks', 2, 0.1, 0, 0, '1 tasse (60g)', '1 cup (60g)', 60],
  ['cola_regular', 'Soda cola classique', 'Regular Cola Soda', 'snacks', 42, 0, 10.6, 0, '1 canette (330g)', '1 can (330g)', 330],
  ['beer_lager', 'Bière blonde 5%', 'Lager Beer 5%', 'snacks', 43, 0.5, 3.6, 0, '1 demi (250g)', '1 glass (250g)', 250],
];

export const FOOD_DATABASE = RAW_FOODS.map(
  ([id, nameFr, nameEn, category, kcal, protein, carbs, fat, servingNameFr, servingNameEn, servingGrams]) => ({
    id,
    nameFr,
    nameEn,
    category,
    kcal,
    protein,
    carbs,
    fat,
    servingNameFr,
    servingNameEn,
    servingGrams,
  })
);

export const DEFAULT_USER_PROFILE = {
  sex: 'male', // 'male' | 'female'
  age: 28,
  heightCm: 178,
  weightKg: 76,
  activityLevel: 'moderate',
  goal: 'maintain',
  waterTargetMl: 2500,
};

/**
 * Exact Mifflin-St Jeor Resting Basal Metabolic Rate (BMR) formula.
 */
export function calculateBMR({ sex = 'male', weightKg = 70, heightCm = 175, age = 28 } = {}) {
  const w = Math.max(30, Math.min(300, Number(weightKg) || 70));
  const h = Math.max(120, Math.min(240, Number(heightCm) || 175));
  const a = Math.max(14, Math.min(100, Number(age) || 28));
  const base = 10 * w + 6.25 * h - 5 * a;
  return Math.round(sex === 'female' ? base - 161 : base + 5);
}

/**
 * Calculate BMR, TDEE, daily kcal target, and Protein / Carbs / Fat gram targets.
 */
export function calculateTargets(profile = DEFAULT_USER_PROFILE) {
  const bmr = calculateBMR(profile);
  const mult = ACTIVITY_MULTIPLIERS[profile.activityLevel] || ACTIVITY_MULTIPLIERS.moderate;
  const preset = GOAL_PRESETS[profile.goal] || GOAL_PRESETS.maintain;

  const tdee = Math.round(bmr * mult);
  const targetKcal = Math.max(1200, Math.round(tdee * preset.kcalFactor));

  const proteinG = Math.round((targetKcal * preset.proteinPct) / 4);
  const carbsG = Math.round((targetKcal * preset.carbsPct) / 4);
  const fatG = Math.round((targetKcal * preset.fatPct) / 9);

  return {
    bmr,
    tdee,
    targetKcal,
    proteinG,
    carbsG,
    fatG,
    macroPercentages: {
      protein: Math.round(preset.proteinPct * 100),
      carbs: Math.round(preset.carbsPct * 100),
      fat: Math.round(preset.fatPct * 100),
    },
  };
}

/**
 * Scale food nutrition (per 100g) to an exact gram portion.
 */
export function computeFoodMacros(food, grams) {
  const g = Math.max(1, Math.min(5000, Number(grams) || 100));
  const ratio = g / 100;
  return {
    grams: Math.round(g),
    kcal: Math.round((Number(food.kcal) || 0) * ratio),
    protein: Number(((Number(food.protein) || 0) * ratio).toFixed(1)),
    carbs: Number(((Number(food.carbs) || 0) * ratio).toFixed(1)),
    fat: Number(((Number(food.fat) || 0) * ratio).toFixed(1)),
  };
}

function normalizeStr(s = '') {
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Accent-insensitive bilingual search across both French & English food names.
 */
export function searchFoods(allFoods, query = '', category = 'all') {
  const q = normalizeStr(query);
  return allFoods.filter((f) => {
    if (category && category !== 'all' && f.category !== category) return false;
    if (!q) return true;
    const fr = normalizeStr(f.nameFr);
    const en = normalizeStr(f.nameEn);
    return fr.includes(q) || en.includes(q);
  });
}

/**
 * Summarize all logged entries for a day against macro targets.
 */
export function summarizeDayLog(entries = [], targets) {
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  const byMeal = {
    breakfast: { kcal: 0, protein: 0, carbs: 0, fat: 0, items: [] },
    lunch: { kcal: 0, protein: 0, carbs: 0, fat: 0, items: [] },
    dinner: { kcal: 0, protein: 0, carbs: 0, fat: 0, items: [] },
    snack: { kcal: 0, protein: 0, carbs: 0, fat: 0, items: [] },
  };

  for (const item of entries) {
    const slot = byMeal[item.meal] ? item.meal : 'snack';
    const k = Number(item.kcal) || 0;
    const p = Number(item.protein) || 0;
    const c = Number(item.carbs) || 0;
    const f = Number(item.fat) || 0;

    totals.kcal += k;
    totals.protein += p;
    totals.carbs += c;
    totals.fat += f;

    byMeal[slot].kcal += k;
    byMeal[slot].protein += p;
    byMeal[slot].carbs += c;
    byMeal[slot].fat += f;
    byMeal[slot].items.push(item);
  }

  totals.kcal = Math.round(totals.kcal);
  totals.protein = Number(totals.protein.toFixed(1));
  totals.carbs = Number(totals.carbs.toFixed(1));
  totals.fat = Number(totals.fat.toFixed(1));

  const pct = (val, target) => (target > 0 ? Math.min(100, Math.round((val / target) * 100)) : 0);

  return {
    totals,
    byMeal,
    remaining: {
      kcal: Math.round(targets.targetKcal - totals.kcal),
      protein: Number((targets.proteinG - totals.protein).toFixed(1)),
      carbs: Number((targets.carbsG - totals.carbs).toFixed(1)),
      fat: Number((targets.fatG - totals.fat).toFixed(1)),
    },
    percentages: {
      kcal: pct(totals.kcal, targets.targetKcal),
      protein: pct(totals.protein, targets.proteinG),
      carbs: pct(totals.carbs, targets.carbsG),
      fat: pct(totals.fat, targets.fatG),
    },
    proteinGoalMet: totals.protein >= targets.proteinG * 0.9,
  };
}

export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatDateKey(dt);
}

/**
 * Compute 14-day weight trend, 7-day average kcal/protein, and consecutive protein target streak.
 */
export function computeTrend14Days(weightHistory = {}, diaryByDate = {}, proteinTarget = 140, endDateKey = formatDateKey()) {
  const days = [];
  for (let offset = -13; offset <= 0; offset++) {
    const dk = shiftDateKey(endDateKey, offset);
    const entries = Array.isArray(diaryByDate[dk]) ? diaryByDate[dk] : [];
    let kcal = 0;
    let protein = 0;
    for (const e of entries) {
      kcal += Number(e.kcal) || 0;
      protein += Number(e.protein) || 0;
    }
    const weight = Number.isFinite(Number(weightHistory[dk])) ? Number(weightHistory[dk]) : null;
    days.push({
      dateKey: dk,
      kcal: Math.round(kcal),
      protein: Number(protein.toFixed(1)),
      weight,
      proteinMet: protein >= proteinTarget * 0.9,
    });
  }

  // Consecutive protein streak ending at endDateKey (or yesterday if today not finished yet)
  let proteinStreak = 0;
  let idx = days.length - 1;
  if (!days[idx].proteinMet && idx > 0 && days[idx - 1].proteinMet) {
    idx = idx - 1;
  }
  while (idx >= 0 && days[idx].proteinMet) {
    proteinStreak++;
    idx--;
  }

  const last7 = days.slice(-7);
  const logged7 = last7.filter((d) => d.kcal > 0);
  const avgKcal7d = logged7.length > 0 ? Math.round(logged7.reduce((s, d) => s + d.kcal, 0) / logged7.length) : 0;
  const avgProtein7d =
    logged7.length > 0
      ? Number((logged7.reduce((s, d) => s + d.protein, 0) / logged7.length).toFixed(1))
      : 0;
  const proteinAdherence7d = Math.round((last7.filter((d) => d.proteinMet).length / 7) * 100);

  const weightsOnly = days.filter((d) => d.weight !== null);
  const weightDelta =
    weightsOnly.length >= 2
      ? Number((weightsOnly[weightsOnly.length - 1].weight - weightsOnly[0].weight).toFixed(1))
      : 0;

  return {
    days,
    proteinStreak,
    avgKcal7d,
    avgProtein7d,
    proteinAdherence7d,
    weightDelta,
  };
}
