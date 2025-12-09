import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Settings, Snowflake, Car, Star, ArrowRight, CheckCircle, Clock } from "lucide-react";

// Helper function to get brand logo path
const getBrandLogo = (brandName: string): string | null => {
  const brandMap: { [key: string]: string } = {
    "BMW": "/Assets/bmw.png",
    "Mercedes-Benz": "/Assets/mercedes-benz.png",
    "Mercedes": "/Assets/mercedes-benz.png",
    "Range": "/Assets/landrover.png",
    "Range Rover": "/Assets/landrover.png",
    "Porsche": "/Assets/porsche.png",
    "Audi": "/Assets/audi.png",
    "Tesla": "/Assets/tesla.png",
    "Toyota": "/Assets/toyota.png",
    "Honda": "/Assets/hondalogo.png",
    "Ford": "/Assets/ford.png",
    "Nissan": "/Assets/nissan.png",
    "Hyundai": "/Assets/hyundai.png",
    "Lexus": "/Assets/lexus.png",
    "Volkswagen": "/Assets/volkswagen.png",
    "Suzuki": "/Assets/suzuki.png",
    "Mazda": "/Assets/mazda.png",
  };

  const firstWord = brandName.split(" ")[0];
  const firstTwoWords = brandName.split(" ").slice(0, 2).join(" ");
  
  return brandMap[firstTwoWords] || brandMap[firstWord] || null;
};

// Color swatches for display
const colorSwatches: { [key: string]: string } = {
  "Black": "#1a1a1a",
  "White": "#f5f5f5",
  "Silver": "#c0c0c0",
  "Gray": "#808080",
  "Blue": "#2563eb",
  "Red": "#dc2626",
  "Green": "#16a34a",
  "Yellow": "#eab308",
};

interface VehicleCardProps {
  id: string;
  name: string;
  brand?: string;
  category: string;
  bodyType?: string;
  image: string;
  pricePerDay: number;
  seats: number;
  transmission: string;
  fuelType: string;
  color?: string;
  isAvailable?: boolean;
  features?: string[];
  rating?: number;
  reviewCount?: number;
  doors?: number;
}

export const VehicleCard = ({
  id,
  name,
  brand,
  category,
  bodyType,
  image,
  pricePerDay,
  seats,
  transmission,
  fuelType,
  color,
  isAvailable = true,
  features = [],
  rating = 4.8,
  reviewCount = 100,
  doors = 4,
}: VehicleCardProps) => {
  // Check if vehicle has air conditioning
  const hasAirConditioning = features.some(
    (feature) => feature.toLowerCase().includes("air conditioning") || feature.toLowerCase().includes("ac")
  ) || true; // Default to true if not specified

  // Format transmission (Manual or Matic/Automatic)
  const transmissionDisplay = transmission.toLowerCase().includes("auto") || 
    transmission.toLowerCase().includes("matic") || 
    transmission.toLowerCase().includes("pdk") ||
    transmission.toLowerCase().includes("dsg")
    ? "Automatic"
    : "Manual";

  // Infer doors from category/bodyType if not provided
  const vehicleDoors = doors || (
    category.toLowerCase().includes("coupe") || 
    category.toLowerCase().includes("sport") ||
    bodyType?.toLowerCase() === "coupe" ||
    bodyType?.toLowerCase() === "convertible"
      ? 2 : 4
  );

  // Get brand from name if not provided
  const vehicleBrand = brand || name.split(" ")[0];

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-border/50">
      <CardHeader className="p-0 relative">
        <div className="aspect-[16/10] overflow-hidden bg-muted">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        
        {/* Availability Badge */}
        <div className="absolute top-3 left-3">
          {isAvailable ? (
            <Badge className="bg-green-500/90 hover:bg-green-500 text-white border-0 shadow-md">
              <CheckCircle className="h-3 w-3 mr-1" />
              Available
            </Badge>
          ) : (
            <Badge className="bg-orange-500/90 hover:bg-orange-500 text-white border-0 shadow-md">
              <Clock className="h-3 w-3 mr-1" />
              On Rent
            </Badge>
          )}
        </div>

        {/* Body Type Badge */}
        {bodyType && (
          <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="bg-black/60 text-white border-0 backdrop-blur-sm">
              {bodyType}
            </Badge>
          </div>
        )}

        {/* Color indicator */}
        {color && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1">
            <div 
              className="w-3 h-3 rounded-full border border-white/50"
              style={{ backgroundColor: colorSwatches[color] || "#888" }}
            />
            <span className="text-[10px] text-white font-medium">{color}</span>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="p-4">
        {/* Rating */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">
              {rating} ({reviewCount}+ Reviews)
            </span>
          </div>
          <Badge variant="outline" className="text-xs">
            {category}
          </Badge>
        </div>

        {/* Vehicle Name with Logo */}
        <div className="flex items-center gap-2 mb-4">
          {getBrandLogo(vehicleBrand) && (
            <div className="relative w-9 h-9 flex-shrink-0 bg-muted/50 rounded-lg p-1">
              <img
                src={getBrandLogo(vehicleBrand)!}
                alt={`${vehicleBrand} logo`}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <CardTitle className="text-base font-bold flex-1 line-clamp-1">{name}</CardTitle>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="flex items-center gap-2 text-sm bg-muted/30 rounded-lg px-2 py-1.5">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground text-xs">{seats} Seats</span>
          </div>
          <div className="flex items-center gap-2 text-sm bg-muted/30 rounded-lg px-2 py-1.5">
            <Settings className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground text-xs">{transmissionDisplay}</span>
          </div>
          {hasAirConditioning && (
            <div className="flex items-center gap-2 text-sm bg-muted/30 rounded-lg px-2 py-1.5">
              <Snowflake className="h-3.5 w-3.5 text-primary" />
              <span className="text-muted-foreground text-xs">AC</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm bg-muted/30 rounded-lg px-2 py-1.5">
            <Car className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground text-xs">{vehicleDoors} Doors</span>
          </div>
        </div>

        {/* Price and Button */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div>
            <p className="text-lg font-bold text-primary">
              ${pricePerDay.toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">/day</span>
            </p>
          </div>
          <Link href={`/fleet/${id}`}>
            <Button 
              size="sm"
              className={isAvailable 
                ? "bg-primary hover:bg-primary/90" 
                : "bg-muted hover:bg-muted/80 text-muted-foreground"
              }
              disabled={!isAvailable}
            >
              {isAvailable ? "Rent Now" : "View Details"}
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
