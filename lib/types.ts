export interface Category {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
}

export interface MenuItem {
  name: string;
  description: string | null;
  foodCategory: string;
  image: string | null;
}

export interface PackageManager {
  id: string;
  name: string;
  image: string | null;
  businessName: string | null;
  businessDescription: string | null;
  businessImage: string | null;
}

export interface CateringPackage {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string | null;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  additionalInfo: string | null;
  isFeatured: boolean;
  isActive: boolean;
  managerId: string;
  manager?: PackageManager | null;
  menuItems: MenuItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PackageListResponse {
  packages: CateringPackage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
