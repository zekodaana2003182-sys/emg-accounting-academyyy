import {
  Briefcase,
  Building2,
  Car,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hotel,
  Landmark,
  Laptop,
  Package,
  ShoppingCart,
  Store,
  Truck,
  UtensilsCrossed,
} from "lucide-react";

/* ==========================================================================
   ZeroSum — Interview sectors (14 options, 13 with specific questions)
   ========================================================================== */

export interface InterviewSector {
  id: string;
  titleAr: string;
  titleEn: string;
  icon: typeof Briefcase;
}

export const INTERVIEW_SECTORS: InterviewSector[] = [
  { id: "general", titleAr: "عام / أي شركة", titleEn: "General", icon: Briefcase },
  { id: "fnb", titleAr: "مطعم / كافيه", titleEn: "F&B", icon: UtensilsCrossed },
  { id: "trading", titleAr: "شركة تجارية وتوزيع", titleEn: "Trading & Distribution", icon: Store },
  { id: "manufacturing", titleAr: "مصنع / شركة صناعية", titleEn: "Manufacturing", icon: Building2 },
  { id: "construction", titleAr: "مقاولات وإنشاءات", titleEn: "Construction", icon: HardHat },
  { id: "realestate", titleAr: "تطوير وإدارة عقارية", titleEn: "Real Estate", icon: Car },
  { id: "hotel", titleAr: "فندق / سياحة", titleEn: "Hotel & Tourism", icon: Hotel },
  { id: "retail", titleAr: "ريتيل / سوبرماركت وفروع", titleEn: "Retail", icon: ShoppingCart },
  { id: "ecommerce", titleAr: "متجر إلكتروني", titleEn: "E-Commerce", icon: Package },
  { id: "healthcare", titleAr: "مستشفى / مركز طبي / صيدلية", titleEn: "Healthcare", icon: HeartPulse },
  { id: "logistics", titleAr: "شحن ولوجستيات", titleEn: "Logistics", icon: Truck },
  { id: "accounting_office", titleAr: "مكتب محاسبة ومراجعة", titleEn: "Accounting Office", icon: GraduationCap },
  { id: "tech", titleAr: "شركة تقنية / ستارت أب", titleEn: "Tech / Startup", icon: Laptop },
  { id: "bank", titleAr: "بنك / خدمات مالية", titleEn: "Banking", icon: Landmark },
];

export const INTERVIEW_SECTOR_BY_ID = new Map<string, InterviewSector>(
  INTERVIEW_SECTORS.map((sector) => [sector.id, sector]),
);
