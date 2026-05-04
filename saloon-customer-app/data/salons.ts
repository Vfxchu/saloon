export interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  rating: number;
  experience: string;
}

export interface Salon {
  id: string;
  name: string;
  address: string;
  city: string;
  area: string;
  distance: string;
  rating: number;
  reviewCount: number;
  priceTier: string;
  openNow: boolean;
  closingTime: string;
  tags: string[];
  amenities: string[];
  gender: "unisex" | "male" | "female";
  coverImage?: any;
  coverImageUrl?: string;
  images?: any[];
  services: Service[];
  stylists: Stylist[];
  latitude: number;
  longitude: number;
  phone: string;
  about: string;
}

const SALON_IMAGES = [
  require("../assets/images/salon-hero-1.png"),
  require("../assets/images/salon-hero-2.png"),
  require("../assets/images/salon-hero-3.png"),
];

export const SALONS: Salon[] = [
  {
    id: "1",
    name: "Blade & Co.",
    address: "14, Linking Road, Bandra West",
    city: "Mumbai",
    area: "Bandra",
    distance: "1.2 km",
    rating: 4.6,
    reviewCount: 328,
    priceTier: "₹₹",
    openNow: true,
    closingTime: "9 PM",
    tags: ["Haircut", "Beard", "Facial"],
    amenities: ["WiFi", "AC", "Parking"],
    gender: "male",
    coverImage: SALON_IMAGES[0],
    images: SALON_IMAGES,
    phone: "+91 98765 43210",
    about:
      "Blade & Co. is Mumbai's premier grooming studio for modern men. We specialize in classic cuts, hot towel shaves, and beard styling with a focus on precision and craft. Our team of expert stylists brings a blend of traditional barbering techniques and contemporary trends.",
    stylists: [
      { id: "s1", name: "Rahul Kumar", role: "Senior Stylist", rating: 4.8, experience: "7 years" },
      { id: "s2", name: "Amit Shah", role: "Beard Specialist", rating: 4.6, experience: "5 years" },
      { id: "s3", name: "Vijay Nair", role: "Colorist", rating: 4.5, experience: "4 years" },
    ],
    services: [
      { id: "sv1", name: "Haircut", category: "Hair", price: 299, duration: 30, description: "Precision cut tailored to your face shape" },
      { id: "sv2", name: "Beard Trim & Shape", category: "Beard", price: 199, duration: 20, description: "Expert beard grooming and shaping" },
      { id: "sv3", name: "Hot Towel Shave", category: "Beard", price: 349, duration: 40, description: "Classic hot towel shave with premium products" },
      { id: "sv4", name: "Facial", category: "Skin", price: 499, duration: 60, description: "Deep cleansing facial for men" },
      { id: "sv5", name: "Hair Color", category: "Hair", price: 799, duration: 90, description: "Full color treatment with ammonia-free products" },
      { id: "sv6", name: "Head Massage", category: "Wellness", price: 249, duration: 30, description: "Relaxing scalp and neck massage" },
    ],
    latitude: 19.054,
    longitude: 72.842,
  },
  {
    id: "2",
    name: "The Glamour Studio",
    address: "Block C, Connaught Place",
    city: "Delhi",
    area: "Connaught Place",
    distance: "0.8 km",
    rating: 4.8,
    reviewCount: 512,
    priceTier: "₹₹₹",
    openNow: true,
    closingTime: "10 PM",
    tags: ["Bridal", "Hair Color", "Facial"],
    amenities: ["WiFi", "AC", "Valet"],
    gender: "female",
    coverImage: SALON_IMAGES[1],
    images: [SALON_IMAGES[1], SALON_IMAGES[2], SALON_IMAGES[0]],
    phone: "+91 87654 32109",
    about:
      "The Glamour Studio is Delhi's most sought-after destination for bridal and luxury hair services. With a team of internationally trained stylists, we bring world-class techniques to every treatment. Our signature facials and hair therapies use premium European products.",
    stylists: [
      { id: "s4", name: "Priya Sharma", role: "Bridal Specialist", rating: 4.9, experience: "10 years" },
      { id: "s5", name: "Neha Gupta", role: "Hair Colorist", rating: 4.7, experience: "8 years" },
    ],
    services: [
      { id: "sv7", name: "Haircut & Blowdry", category: "Hair", price: 599, duration: 60, description: "Precision cut with expert blowdry finish" },
      { id: "sv8", name: "Highlights", category: "Hair", price: 1499, duration: 120, description: "Balayage or foil highlights" },
      { id: "sv9", name: "Bridal Makeup", category: "Makeup", price: 4999, duration: 180, description: "Full bridal makeup with trial" },
      { id: "sv10", name: "Facial", category: "Skin", price: 899, duration: 60, description: "Luxury anti-aging facial" },
      { id: "sv11", name: "Manicure & Pedicure", category: "Nails", price: 699, duration: 60, description: "Classic mani-pedi with gel finish" },
      { id: "sv12", name: "Keratin Treatment", category: "Hair", price: 2999, duration: 180, description: "Smoothing keratin treatment" },
    ],
    latitude: 28.632,
    longitude: 77.219,
  },
  {
    id: "3",
    name: "Urban Cuts",
    address: "27, Indiranagar 100ft Road",
    city: "Bangalore",
    area: "Indiranagar",
    distance: "2.1 km",
    rating: 4.4,
    reviewCount: 189,
    priceTier: "₹",
    openNow: false,
    closingTime: "8 PM",
    tags: ["Haircut", "Beard", "Spa"],
    amenities: ["WiFi", "AC"],
    gender: "unisex",
    coverImage: SALON_IMAGES[2],
    images: [SALON_IMAGES[2], SALON_IMAGES[0], SALON_IMAGES[1]],
    phone: "+91 76543 21098",
    about:
      "Urban Cuts is Bangalore's go-to neighbourhood salon for quick, quality grooming without the premium price tag. Our experienced team delivers consistent results for all your grooming needs.",
    stylists: [
      { id: "s6", name: "Karthik B", role: "Senior Stylist", rating: 4.5, experience: "6 years" },
      { id: "s7", name: "Divya R", role: "Skin Therapist", rating: 4.3, experience: "4 years" },
    ],
    services: [
      { id: "sv13", name: "Haircut", category: "Hair", price: 199, duration: 25, description: "Clean, precise haircut" },
      { id: "sv14", name: "Beard Trim", category: "Beard", price: 99, duration: 15, description: "Quick beard shaping" },
      { id: "sv15", name: "Facial", category: "Skin", price: 299, duration: 45, description: "Basic cleansing facial" },
      { id: "sv16", name: "Spa", category: "Wellness", price: 499, duration: 60, description: "Relaxing full-body spa" },
    ],
    latitude: 12.978,
    longitude: 77.641,
  },
  {
    id: "4",
    name: "Pearl Beauty Lounge",
    address: "45, Anna Nagar",
    city: "Chennai",
    area: "Anna Nagar",
    distance: "3.0 km",
    rating: 4.7,
    reviewCount: 267,
    priceTier: "₹₹",
    openNow: true,
    closingTime: "9:30 PM",
    tags: ["Bridal", "Hair Spa", "Nails"],
    amenities: ["WiFi", "AC", "Parking"],
    gender: "female",
    coverImage: SALON_IMAGES[1],
    images: [SALON_IMAGES[1], SALON_IMAGES[0], SALON_IMAGES[2]],
    phone: "+91 65432 10987",
    about:
      "Pearl Beauty Lounge is Chennai's favourite destination for comprehensive beauty treatments. Specialising in bridal packages, hair spa treatments, and nail art, our salon provides a relaxing escape from the city.",
    stylists: [
      { id: "s8", name: "Meena Krishnan", role: "Senior Beautician", rating: 4.8, experience: "9 years" },
      { id: "s9", name: "Lakshmi V", role: "Nail Artist", rating: 4.7, experience: "5 years" },
    ],
    services: [
      { id: "sv17", name: "Hair Spa", category: "Hair", price: 599, duration: 90, description: "Deep conditioning hair spa" },
      { id: "sv18", name: "Nail Art", category: "Nails", price: 399, duration: 45, description: "Custom nail art design" },
      { id: "sv19", name: "Threading", category: "Skin", price: 50, duration: 15, description: "Eyebrow and upper lip threading" },
      { id: "sv20", name: "Waxing", category: "Skin", price: 299, duration: 45, description: "Full leg waxing" },
    ],
    latitude: 13.085,
    longitude: 80.209,
  },
  {
    id: "5",
    name: "The Grooming Lounge",
    address: "8, Jubilee Hills",
    city: "Hyderabad",
    area: "Jubilee Hills",
    distance: "1.5 km",
    rating: 4.5,
    reviewCount: 143,
    priceTier: "₹₹",
    openNow: true,
    closingTime: "10 PM",
    tags: ["Haircut", "Beard", "Head Massage"],
    amenities: ["WiFi", "AC"],
    gender: "male",
    coverImage: SALON_IMAGES[0],
    images: [SALON_IMAGES[0], SALON_IMAGES[2], SALON_IMAGES[1]],
    phone: "+91 54321 09876",
    about:
      "The Grooming Lounge is Hyderabad's premium men's grooming destination. We combine classic barbering with modern techniques to deliver a superior grooming experience.",
    stylists: [
      { id: "s10", name: "Srikant Rao", role: "Master Barber", rating: 4.6, experience: "8 years" },
    ],
    services: [
      { id: "sv21", name: "Classic Cut", category: "Hair", price: 349, duration: 35, description: "Traditional scissors cut" },
      { id: "sv22", name: "Beard Styling", category: "Beard", price: 249, duration: 25, description: "Full beard styling and grooming" },
      { id: "sv23", name: "Head Massage", category: "Wellness", price: 199, duration: 20, description: "Oil head massage" },
    ],
    latitude: 17.433,
    longitude: 78.408,
  },
];

export const CATEGORIES = [
  { id: "all", label: "All", icon: "apps" },
  { id: "haircut", label: "Haircut", icon: "cut" },
  { id: "beard", label: "Beard", icon: "man" },
  { id: "facial", label: "Facial", icon: "happy" },
  { id: "bridal", label: "Bridal", icon: "heart" },
  { id: "spa", label: "Spa", icon: "leaf" },
  { id: "nails", label: "Nails", icon: "hand-left" },
  { id: "color", label: "Color", icon: "color-palette" },
];

export const SALON_CATEGORY_TAGS: Record<string, string> = {
  haircut: "Haircut",
  beard: "Beard",
  facial: "Facial",
  bridal: "Bridal",
  spa: "Spa",
  nails: "Nails",
  color: "Hair Color",
};

export const TIME_SLOTS = [
  "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM",
  "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM",
  "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM",
  "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM",
];

export const UNAVAILABLE_SLOTS = ["10:30 AM", "11:30 AM", "2:00 PM", "5:00 PM", "7:00 PM"];
