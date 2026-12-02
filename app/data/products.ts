import { type ProductTag } from "../components/ui/ProductTags";

export type Product = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  subtitle?: string;
  price: number;
  oldPrice?: number;
  rating?: number;
  reviewCount?: number;
  image: string;
  images: string[];
  sizes?: string[];
  colors?: string[];
  options?: ProductOption[];
  specifications?: ProductSpecification[];
  stock?: number;
  createdAt?: string;
  newTagAddedAt?: string;
  tags: ProductTag[];
  club?: string;
  description: string;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type SpecificationValueType = "text" | "textarea" | "dropdown";

export type ProductSpecification = {
  name: string;
  value: string;
  valueType?: SpecificationValueType;
  choices?: string[];
};

const products: Product[] = [
  { id: "1", name: "Barcelona Home 25/26", category: "Jerseys", subcategory: "Club Jersey", club: "FC Barcelona", price: 1490, oldPrice: 1790, image: "/images/homekitbarca.png", images: ["/images/homekitbarca.png", "/images/homekitbarca.png", "/images/homekitbarca.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Popular", "Trending"], description: "A premium Barcelona home jersey made for match days, celebrations and everyday football style." },
  { id: "3", name: "Real Madrid Home Kit", category: "Jerseys", subcategory: "Club Jersey", club: "Real Madrid", price: 1790, image: "/images/realhome.png", images: ["/images/realhome.png", "/images/realhome.png", "/images/realhome.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Popular", "New"], description: "A clean and iconic club kit designed with comfort, movement and supporter pride in mind." },
  { id: "4", name: "AC Milan Retro Kit", category: "Jerseys", subcategory: "Retro Edition", club: "AC Milan", price: 1390, oldPrice: 1590, image: "/images/image copy 6.png", images: ["/images/image copy 6.png", "/images/image copy 6.png", "/images/image copy 6.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Trending"], description: "A nostalgic retro-inspired football shirt with classic colours and an easy, relaxed fit." },
  { id: "13", name: "Real Madrid Away Kit", category: "Jerseys", subcategory: "Away Jersey", club: "Real Madrid", price: 1690, image: "/images/realawaykit.png", images: ["/images/realawaykit.png", "/images/realawaykit.png", "/images/realawaykit.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Trending", "New"], description: "A sharp away kit finish with breathable fabric for match days and casual wear." },
  { id: "14", name: "Barcelona Away Kit", category: "Jerseys", subcategory: "Away Jersey", club: "FC Barcelona", price: 1490, image: "/images/barca.png", images: ["/images/barca.png", "/images/barca.png", "/images/barca.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Popular", "New"], description: "Show your colours with a modern away jersey built for comfort and supporter style." },
  { id: "15", name: "Bayern Munich Home Kit", category: "Jerseys", subcategory: "Club Jersey", club: "Bayern Munich", price: 1590, image: "/images/bayarnhome.png", images: ["/images/bayarnhome.png", "/images/bayarnhome.png", "/images/bayarnhome.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["Popular", "Trending"], description: "A bold club jersey with a polished finish, made for supporters who wear their passion." },
  { id: "16", name: "Arsenal Home Jersey", category: "Jerseys", subcategory: "Club Jersey", club: "Arsenal", price: 1590, image: "/images/arsenal.png", images: ["/images/arsenal.png", "/images/arsenal.png", "/images/arsenal.png"], specifications: [{ name: "Size", value: "", valueType: "dropdown", choices: ["M", "L", "XL", "XXL"] }], tags: ["New"], description: "A supporter favourite with a timeless look and a comfortable everyday fit." },
  { id: "5", name: "Pearl Flower Bracelet", category: "Jewellery", subcategory: "Bracelets", price: 520, oldPrice: 620, image: "/images/image copy 3.png", images: ["/images/image copy 3.png", "/images/image copy 3.png", "/images/image copy 3.png"], tags: ["Popular"], description: "A delicate handmade bracelet featuring pearl details and soft floral accents." },
  { id: "6", name: "Golden Charm Bracelet", category: "Jewellery", subcategory: "Bracelets", price: 680, image: "/images/image copy 2.png", images: ["/images/image copy 2.png", "/images/image copy 2.png", "/images/image copy 2.png"], tags: ["Trending", "New"], description: "A handcrafted charm bracelet with a warm finish for effortless everyday styling." },
  { id: "7", name: "Pink Bloom Bouquet", category: "Bouquets", subcategory: "Hand Bouquets", price: 890, oldPrice: 1050, image: "/images/image copy 4.png", images: ["/images/image copy 4.png", "/images/image copy 4.png", "/images/image copy 4.png"], tags: ["Popular", "Trending"], description: "A thoughtful hand-arranged bouquet made to brighten birthdays, celebrations and special moments." },
  { id: "8", name: "Morning Tulip Bouquet", category: "Bouquets", subcategory: "Hand Bouquets", price: 760, image: "/images/image copy 4.png", images: ["/images/image copy 4.png", "/images/image copy 4.png", "/images/image copy 4.png"], tags: ["New"], description: "A fresh floral arrangement with soft colours and a charming, gift-ready finish." },
  { id: "9", name: "Pressed Flower Frame", category: "Crafts", subcategory: "Aesthetic Crafts", price: 760, image: "/images/image copy 4.png", images: ["/images/image copy 4.png", "/images/image copy 4.png", "/images/image copy 4.png"], tags: ["Trending"], description: "A beautiful handcrafted floral frame that adds a personal, nature-inspired touch to any room." },
  { id: "10", name: "Handmade Memory Box", category: "Crafts", subcategory: "Gift Boxes", price: 980, oldPrice: 1190, image: "/images/craft.svg", images: ["/images/craft.svg", "/images/craft.svg", "/images/craft.svg"], tags: ["Popular"], description: "A carefully finished keepsake box for preserving letters, photos and meaningful memories." },
  { id: "11", name: "Floral Flower Keychain", category: "Crafts", subcategory: "Keychains", price: 260, image: "/images/kanerdul2.png", images: ["/images/kanerdul2.png", "/images/kanerdul2.png", "/images/kanerdul2.png"], tags: ["Popular", "Trending"], description: "A small handmade floral accessory that makes keys, bags and gifts feel special." },
  { id: "12", name: "Personalised Photo Frame", category: "Crafts", subcategory: "Aesthetic Crafts", price: 1100, image: "/images/image copy 4.png", images: ["/images/image copy 4.png", "/images/image copy 4.png", "/images/image copy 4.png"], tags: ["New"], description: "A personalised handcrafted frame made to hold favourite moments and thoughtful gifts." },
];

export default products;
