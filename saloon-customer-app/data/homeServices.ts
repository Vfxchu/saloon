export type HomeServiceCategory =
  | "barber"
  | "mehndi"
  | "bridal-makeup"
  | "party-makeup"
  | "pre-bridal"
  | "hair-styling"
  | "spa"
  | "nails"
  | "threading"
  | "tattoo";

export interface HomeServiceItem {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
}

export interface HomeServiceProvider {
  id: string;
  name: string;
  category: HomeServiceCategory;
  categoryLabel: string;
  rating: number;
  reviewCount: number;
  basePrice: number;
  coverImage: any;
  avatarColor: string;
  description: string;
  location: string;
  services: HomeServiceItem[];
  availableDays: string[];
  travelNote: string;
  tags: string[];
  badge?: string;
  experience: string;
}

export const HOME_SERVICE_CATEGORIES: { id: HomeServiceCategory | "all"; label: string; icon: string }[] = [
  { id: "all", label: "All", icon: "apps-outline" },
  { id: "barber", label: "Barber", icon: "cut-outline" },
  { id: "mehndi", label: "Mehndi", icon: "color-palette-outline" },
  { id: "bridal-makeup", label: "Bridal Makeup", icon: "heart-outline" },
  { id: "party-makeup", label: "Party Makeup", icon: "sparkles-outline" },
  { id: "pre-bridal", label: "Pre-Bridal", icon: "flower-outline" },
  { id: "hair-styling", label: "Hair Styling", icon: "woman-outline" },
  { id: "spa", label: "Spa & Massage", icon: "leaf-outline" },
  { id: "nails", label: "Nails", icon: "hand-left-outline" },
  { id: "threading", label: "Threading & Waxing", icon: "body-outline" },
  { id: "tattoo", label: "Tattoo Artist", icon: "brush-outline" },
];

export const HOME_SERVICE_PROVIDERS: HomeServiceProvider[] = [
  {
    id: "hs1",
    name: "Rajesh Kumar",
    category: "barber",
    categoryLabel: "Personal Barber",
    rating: 4.8,
    reviewCount: 214,
    basePrice: 300,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#4F46E5",
    description:
      "Professional barber with 8 years of experience. Specialises in modern haircuts, beard sculpting, and traditional shaves. Brings professional-grade tools to your doorstep.",
    location: "Andheri, Mumbai",
    experience: "8 years",
    travelNote: "Serves within 12 km of Andheri",
    badge: "Top Rated",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    tags: ["haircut", "beard", "grooming", "shave"],
    services: [
      { id: "hs1-s1", name: "Haircut", description: "Precision cut with wash and finish", duration: 45, price: 300 },
      { id: "hs1-s2", name: "Beard Trim & Shaping", description: "Professional beard sculpting and shaping", duration: 30, price: 200 },
      { id: "hs1-s3", name: "Full Grooming Package", description: "Haircut + beard trim + face wash", duration: 75, price: 450 },
      { id: "hs1-s4", name: "Kids Haircut", description: "Gentle haircut for children", duration: 30, price: 200 },
      { id: "hs1-s5", name: "Traditional Shave", description: "Hot towel shave with premium products", duration: 40, price: 250 },
    ],
  },
  {
    id: "hs2",
    name: "Arjun Mobile Grooming",
    category: "barber",
    categoryLabel: "Personal Barber",
    rating: 4.6,
    reviewCount: 98,
    basePrice: 350,
    coverImage: require("../assets/images/salon-hero-2.png"),
    avatarColor: "#0891B2",
    description:
      "Mobile grooming specialist trained in European and Indian styling techniques. Serving Bandra and surrounding areas.",
    location: "Bandra, Mumbai",
    experience: "5 years",
    travelNote: "Serves within 8 km of Bandra",
    availableDays: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["haircut", "beard", "grooming"],
    services: [
      { id: "hs2-s1", name: "Haircut & Styling", description: "Wash, cut, and style", duration: 50, price: 350 },
      { id: "hs2-s2", name: "Beard Grooming", description: "Trim, shape, and condition", duration: 30, price: 220 },
      { id: "hs2-s3", name: "Combo Package", description: "Haircut + beard + hair colour touch-up", duration: 90, price: 600 },
    ],
  },
  {
    id: "hs3",
    name: "Fatima Mehndi Arts",
    category: "mehndi",
    categoryLabel: "Mehndi Artist",
    rating: 4.9,
    reviewCount: 342,
    basePrice: 800,
    coverImage: require("../assets/images/salon-hero-3.png"),
    avatarColor: "#DC2626",
    description:
      "Award-winning mehndi artist with expertise in bridal, Arabic, and Indo-Arabic designs. Over 10 years of experience creating intricate patterns.",
    location: "Malad, Mumbai",
    experience: "10 years",
    travelNote: "Serves anywhere in Mumbai & Navi Mumbai",
    badge: "Certified Artist",
    availableDays: ["Mon", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["mehndi", "henna", "bridal", "arabic"],
    services: [
      { id: "hs3-s1", name: "Bridal Mehndi (Both Hands & Feet)", description: "Full bridal mehndi with intricate patterns", duration: 240, price: 4000 },
      { id: "hs3-s2", name: "Arabic Design (Both Hands)", description: "Stylish Arabic mehndi for occasions", duration: 90, price: 800 },
      { id: "hs3-s3", name: "Simple Design (One Hand)", description: "Quick and elegant patterns", duration: 45, price: 400 },
      { id: "hs3-s4", name: "Kids Mehndi", description: "Simple fun patterns for children", duration: 20, price: 200 },
      { id: "hs3-s5", name: "Back Hand Design", description: "Detailed back-of-hand pattern", duration: 60, price: 600 },
    ],
  },
  {
    id: "hs4",
    name: "Sunita Mehndi Studio",
    category: "mehndi",
    categoryLabel: "Mehndi Artist",
    rating: 4.7,
    reviewCount: 189,
    basePrice: 600,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#7C3AED",
    description:
      "Specialising in Rajasthani and Mughal mehndi designs with natural organic henna. Perfect for weddings and festivals.",
    location: "Borivali, Mumbai",
    experience: "7 years",
    travelNote: "Serves within 15 km of Borivali",
    availableDays: ["Fri", "Sat", "Sun", "Mon"],
    tags: ["mehndi", "rajasthani", "organic", "festival"],
    services: [
      { id: "hs4-s1", name: "Full Bridal Package", description: "Hands, feet, and back", duration: 300, price: 5000 },
      { id: "hs4-s2", name: "Festival Mehndi (Both Hands)", description: "Festive designs", duration: 75, price: 600 },
      { id: "hs4-s3", name: "Finger Mehndi", description: "Trendy finger-tip designs", duration: 30, price: 300 },
    ],
  },
  {
    id: "hs5",
    name: "Priya Kapoor MUA",
    category: "bridal-makeup",
    categoryLabel: "Bridal Makeup Artist",
    rating: 4.9,
    reviewCount: 276,
    basePrice: 5000,
    coverImage: require("../assets/images/salon-hero-2.png"),
    avatarColor: "#BE185D",
    description:
      "Celebrity-trained bridal makeup artist with a portfolio of 500+ brides. Specialises in HD, airbrush, and traditional Indian bridal looks.",
    location: "Juhu, Mumbai",
    experience: "12 years",
    travelNote: "Serves Mumbai, Pune & Goa (travel charges extra)",
    badge: "Celebrity MUA",
    availableDays: ["Thu", "Fri", "Sat", "Sun"],
    tags: ["bridal", "airbrush", "HD makeup", "traditional"],
    services: [
      { id: "hs5-s1", name: "Bridal HD Airbrush Makeup", description: "Long-lasting, flawless bridal look", duration: 180, price: 8000 },
      { id: "hs5-s2", name: "Traditional Bridal Makeup", description: "Classic Indian bridal with saree draping tips", duration: 150, price: 6000 },
      { id: "hs5-s3", name: "Reception Makeup", description: "Glamorous reception evening look", duration: 120, price: 5000 },
      { id: "hs5-s4", name: "Mehndi/Haldi Function Makeup", description: "Fresh, dewy look for day functions", duration: 90, price: 3500 },
    ],
  },
  {
    id: "hs6",
    name: "Neha Bridal Studio",
    category: "bridal-makeup",
    categoryLabel: "Bridal Makeup Artist",
    rating: 4.8,
    reviewCount: 201,
    basePrice: 4500,
    coverImage: require("../assets/images/salon-hero-3.png"),
    avatarColor: "#D97706",
    description:
      "Professional bridal makeup artist serving South Mumbai. Known for natural, skin-loving products and long-lasting results.",
    location: "Colaba, Mumbai",
    experience: "9 years",
    travelNote: "Serves all of South & Central Mumbai",
    availableDays: ["Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["bridal", "natural", "south mumbai"],
    services: [
      { id: "hs6-s1", name: "Full Bridal Makeup", description: "Bridal look with skin prep and setting", duration: 150, price: 7000 },
      { id: "hs6-s2", name: "Engagement Makeup", description: "Glowing engagement-day look", duration: 100, price: 4500 },
      { id: "hs6-s3", name: "Sangeet Makeup", description: "Vibrant festive look", duration: 90, price: 3800 },
    ],
  },
  {
    id: "hs7",
    name: "Shreya Makeovers",
    category: "party-makeup",
    categoryLabel: "Party & Event Makeup",
    rating: 4.7,
    reviewCount: 312,
    basePrice: 1800,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#059669",
    description:
      "Your go-to artist for parties, events, and special occasions. Quick turnaround with stunning results — perfect for birthdays, anniversaries, and corporate events.",
    location: "Powai, Mumbai",
    experience: "6 years",
    travelNote: "Serves East, Central & West Mumbai",
    badge: "Quick Service",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["party", "events", "birthday", "corporate"],
    services: [
      { id: "hs7-s1", name: "Party Glam Makeup", description: "Bold and glamorous party look", duration: 75, price: 1800 },
      { id: "hs7-s2", name: "Cocktail Makeup", description: "Elegant evening event look", duration: 60, price: 2200 },
      { id: "hs7-s3", name: "Birthday Glam", description: "Fun and photogenic birthday look", duration: 60, price: 1500 },
      { id: "hs7-s4", name: "Natural Day Makeup", description: "Fresh and polished everyday look", duration: 45, price: 1200 },
    ],
  },
  {
    id: "hs8",
    name: "Anaya Skin Studio",
    category: "pre-bridal",
    categoryLabel: "Pre-Bridal Package",
    rating: 4.8,
    reviewCount: 158,
    basePrice: 3500,
    coverImage: require("../assets/images/salon-hero-2.png"),
    avatarColor: "#9333EA",
    description:
      "Comprehensive pre-bridal skincare and beauty packages designed to get you glowing and camera-ready for your big day. Customised to your skin type.",
    location: "Kandivali, Mumbai",
    experience: "8 years",
    travelNote: "Serves Mumbai suburbs",
    badge: "Certified Aesthetician",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    tags: ["pre-bridal", "glow", "facial", "waxing", "threading"],
    services: [
      { id: "hs8-s1", name: "Complete Pre-Bridal Package (5 Sessions)", description: "Facial, cleanup, threading, waxing, tan removal over 5 visits", duration: 180, price: 12000 },
      { id: "hs8-s2", name: "Gold Facial", description: "Brightening gold facial for radiant skin", duration: 75, price: 1200 },
      { id: "hs8-s3", name: "Full Body Waxing", description: "Arms, legs, underarms, and bikini line", duration: 90, price: 1800 },
      { id: "hs8-s4", name: "Threading (Eyebrows + Upper Lip)", description: "Precision threading for flawless brows", duration: 20, price: 150 },
      { id: "hs8-s5", name: "D-Tan + Cleanup", description: "De-tanning and skin-brightening cleanup", duration: 60, price: 800 },
    ],
  },
  {
    id: "hs9",
    name: "Tanya Hair Artist",
    category: "hair-styling",
    categoryLabel: "Hair Styling",
    rating: 4.7,
    reviewCount: 143,
    basePrice: 800,
    coverImage: require("../assets/images/salon-hero-3.png"),
    avatarColor: "#EA580C",
    description:
      "Expert hair stylist offering blowouts, straightening, curling, and braiding at your home. Uses premium tools and heat protectants.",
    location: "Santacruz, Mumbai",
    experience: "7 years",
    travelNote: "Serves Western suburbs",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["hair styling", "blowout", "straightening", "curling"],
    services: [
      { id: "hs9-s1", name: "Blowout & Styling", description: "Professional blowout with finish", duration: 60, price: 800 },
      { id: "hs9-s2", name: "Smoothening / Straightening", description: "Keratin or rebonding service", duration: 120, price: 2500 },
      { id: "hs9-s3", name: "Curling & Waves", description: "Beach waves or formal curls", duration: 75, price: 1000 },
      { id: "hs9-s4", name: "Bridal Hair Setting", description: "Traditional or modern bridal updo", duration: 90, price: 2000 },
      { id: "hs9-s5", name: "Braids & Plaits", description: "French, Dutch, fishtail braids", duration: 60, price: 700 },
    ],
  },
  {
    id: "hs10",
    name: "ZenHome Wellness",
    category: "spa",
    categoryLabel: "Spa & Massage",
    rating: 4.9,
    reviewCount: 387,
    basePrice: 1500,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#0D9488",
    description:
      "Certified spa therapists bringing the luxury spa experience to your home. Swedish, deep tissue, and Ayurvedic massages with premium oils.",
    location: "Thane",
    experience: "10 years",
    travelNote: "Serves Mumbai & Thane",
    badge: "Certified Therapist",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["spa", "massage", "relaxation", "ayurveda"],
    services: [
      { id: "hs10-s1", name: "Swedish Full Body Massage (60 min)", description: "Relaxing head-to-toe Swedish massage", duration: 60, price: 1500 },
      { id: "hs10-s2", name: "Deep Tissue Massage (90 min)", description: "Targeted muscle relief therapy", duration: 90, price: 2200 },
      { id: "hs10-s3", name: "Ayurvedic Abhyanga Massage", description: "Traditional Ayurvedic full-body massage", duration: 75, price: 1800 },
      { id: "hs10-s4", name: "Head, Neck & Shoulder Massage", description: "Stress-relief focused session", duration: 45, price: 900 },
      { id: "hs10-s5", name: "Manicure + Pedicure (Spa)", description: "Luxury mani-pedi with scrub and massage", duration: 90, price: 1200 },
      { id: "hs10-s6", name: "Body Scrub & Wrap", description: "Exfoliation and moisturising body treatment", duration: 75, price: 2000 },
    ],
  },
  {
    id: "hs11",
    name: "Serenity Spa at Home",
    category: "spa",
    categoryLabel: "Spa & Massage",
    rating: 4.6,
    reviewCount: 221,
    basePrice: 1200,
    coverImage: require("../assets/images/salon-hero-2.png"),
    avatarColor: "#16A34A",
    description:
      "Bringing premium wellness experiences to your doorstep. Specialising in couple massages, postnatal massages, and reflexology.",
    location: "Kharghar, Navi Mumbai",
    experience: "6 years",
    travelNote: "Serves Navi Mumbai & Vashi",
    availableDays: ["Mon", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["spa", "couples", "postnatal", "reflexology"],
    services: [
      { id: "hs11-s1", name: "Couple Massage (60 min each)", description: "Simultaneous relaxation for two", duration: 60, price: 2800 },
      { id: "hs11-s2", name: "Foot Reflexology", description: "Pressure-point foot massage", duration: 45, price: 700 },
      { id: "hs11-s3", name: "Postnatal Massage", description: "Gentle healing massage for new mothers", duration: 60, price: 1500 },
    ],
  },
  {
    id: "hs12",
    name: "Sparkle Nail Studio",
    category: "nails",
    categoryLabel: "Nail Artist",
    rating: 4.8,
    reviewCount: 264,
    basePrice: 600,
    coverImage: require("../assets/images/salon-hero-3.png"),
    avatarColor: "#DB2777",
    description:
      "Creative nail artist specialising in gel extensions, nail art, and manicures. Brings a full salon experience right to your sofa.",
    location: "Goregaon, Mumbai",
    experience: "5 years",
    travelNote: "Serves Western Mumbai suburbs",
    badge: "Nail Art Specialist",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["nails", "gel", "nail art", "manicure"],
    services: [
      { id: "hs12-s1", name: "Gel Manicure", description: "Gel polish with cuticle care and massage", duration: 60, price: 700 },
      { id: "hs12-s2", name: "Gel Pedicure", description: "Gel polish with foot scrub and massage", duration: 75, price: 800 },
      { id: "hs12-s3", name: "Nail Art (per nail)", description: "Custom nail art designs", duration: 5, price: 80 },
      { id: "hs12-s4", name: "Acrylic Extensions", description: "Full set of acrylic nail extensions", duration: 120, price: 1500 },
      { id: "hs12-s5", name: "Classic Manicure + Pedicure", description: "Traditional mani-pedi combo", duration: 90, price: 900 },
    ],
  },
  {
    id: "hs13",
    name: "Quick Beauty Services",
    category: "threading",
    categoryLabel: "Threading & Waxing",
    rating: 4.7,
    reviewCount: 418,
    basePrice: 150,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#B45309",
    description:
      "Fast, affordable threading and waxing at home. No mess, no waiting, no travel — beauty on your schedule.",
    location: "Mulund, Mumbai",
    experience: "6 years",
    travelNote: "Serves Central Mumbai & Thane",
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    tags: ["threading", "waxing", "eyebrows", "upper lip"],
    services: [
      { id: "hs13-s1", name: "Eyebrow Threading", description: "Precise shaping and grooming", duration: 10, price: 80 },
      { id: "hs13-s2", name: "Upper Lip Threading", description: "Quick and precise threading", duration: 5, price: 50 },
      { id: "hs13-s3", name: "Full Face Threading", description: "Eyebrows, upper lip, forehead, chin", duration: 30, price: 200 },
      { id: "hs13-s4", name: "Full Arms Waxing", description: "Smooth waxing for both arms", duration: 30, price: 400 },
      { id: "hs13-s5", name: "Full Legs Waxing", description: "Smooth waxing for both legs", duration: 45, price: 600 },
      { id: "hs13-s6", name: "Full Body Waxing Package", description: "Arms, legs, underarms, upper lip", duration: 90, price: 1400 },
    ],
  },
  {
    id: "hs14",
    name: "Inkbound Studio — Vikram",
    category: "tattoo",
    categoryLabel: "Tattoo Artist",
    rating: 4.9,
    reviewCount: 312,
    basePrice: 1500,
    coverImage: require("../assets/images/salon-hero-1.png"),
    avatarColor: "#1F2937",
    description: "Award-winning tattoo artist specialising in fine line, geometric, and custom blackwork. Sterile equipment, vegan inks, and a private home setup.",
    location: "Mumbai · Travels within 25 km",
    availableDays: ["Mon", "Wed", "Thu", "Fri", "Sat"],
    travelNote: "₹250 travel charge beyond 12 km",
    tags: ["Custom Designs", "Fine Line", "Sterile Setup", "Vegan Inks"],
    badge: "Top Artist",
    experience: "9 years experience",
    services: [
      { id: "hs14-s1", name: "Mini Tattoo (up to 2 inch)", description: "Small symbols, initials, dainty designs", duration: 45, price: 1500 },
      { id: "hs14-s2", name: "Small Tattoo (2–4 inch)", description: "Quotes, simple line work, small portraits", duration: 90, price: 3000 },
      { id: "hs14-s3", name: "Medium Custom Design (4–6 inch)", description: "Custom illustration with shading", duration: 180, price: 6500 },
      { id: "hs14-s4", name: "Half Sleeve Session", description: "First session for a half-sleeve project", duration: 240, price: 9500 },
      { id: "hs14-s5", name: "Cover-Up Consultation", description: "Design consultation for covering an existing tattoo", duration: 60, price: 1000 },
      { id: "hs14-s6", name: "Touch-Up (existing client)", description: "Refresh of a previous tattoo", duration: 45, price: 800 },
    ],
  },
  {
    id: "hs15",
    name: "Henna & Ink — Aisha",
    category: "tattoo",
    categoryLabel: "Tattoo & Henna Artist",
    rating: 4.7,
    reviewCount: 178,
    basePrice: 800,
    coverImage: require("../assets/images/salon-hero-3.png"),
    avatarColor: "#7C2D12",
    description: "Specialising in feminine, floral, and minimalist tattoo styles plus traditional henna art. Comfortable, judgment-free home appointments.",
    location: "Mumbai · Travels within 18 km",
    availableDays: ["Tue", "Wed", "Thu", "Sat", "Sun"],
    travelNote: "Free travel within 8 km",
    tags: ["Floral", "Minimalist", "Women-Friendly", "Henna Tattoos"],
    badge: "Women's Choice",
    experience: "6 years experience",
    services: [
      { id: "hs15-s1", name: "Tiny Tattoo (under 1 inch)", description: "Hearts, stars, dots, single symbols", duration: 30, price: 800 },
      { id: "hs15-s2", name: "Small Floral Design (2–3 inch)", description: "Single flower or leaf design", duration: 60, price: 1800 },
      { id: "hs15-s3", name: "Wrist or Ankle Band", description: "Continuous fine-line band", duration: 75, price: 2500 },
      { id: "hs15-s4", name: "Custom Quote Design", description: "Personalised handwritten or typed quote", duration: 60, price: 1500 },
      { id: "hs15-s5", name: "Henna Tattoo (Bridal)", description: "Long-lasting henna ink design — perfect first tattoo trial", duration: 90, price: 1200 },
    ],
  },
];

export const PROVIDER_PHONES: Record<string, string> = {
  hs1: "+91 98765 43210",
  hs2: "+91 87654 32109",
  hs3: "+91 76543 21098",
  hs4: "+91 65432 10987",
  hs5: "+91 94567 89012",
  hs6: "+91 83456 78901",
  hs7: "+91 72345 67890",
  hs8: "+91 91234 56789",
  hs9: "+91 80123 45678",
  hs10: "+91 79012 34567",
  hs11: "+91 68901 23456",
  hs12: "+91 97890 12345",
  hs13: "+91 86789 01234",
  hs14: "+91 95678 90123",
  hs15: "+91 84567 89012",
};

export const TIME_SLOTS_HOME = [
  "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
  "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM",
];
