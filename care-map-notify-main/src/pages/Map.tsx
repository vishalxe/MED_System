import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Hospital, Store, Building2, Search, Zap, AlertTriangle } from "lucide-react";
import RealTimeMap from "@/components/RealTimeMap";
import SearchAndRecommendations from "@/components/SearchAndRecommendations";
import QuickActions from "@/components/QuickActions";
import ChennaiEmergencyServices from "@/components/ChennaiEmergencyServices";
import { storage, HealthcareFacility } from "@/lib/storage";

const Map: React.FC = () => {
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedFacility, setSelectedFacility] = useState<HealthcareFacility | null>(null);
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeView, setActiveView] = useState<"map" | "recommendations" | "emergency">("map");

  useEffect(() => {
    // Clear existing facilities to load new ones with better coordinates
    localStorage.removeItem('facilities');
    
    // Initialize storage and load facilities
    storage.initializeDefaultData();
    setFacilities(storage.getFacilities());

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          // Default location if geolocation fails - Chennai, Tamil Nadu
          setUserLocation({ lat: 13.0827, lng: 80.2707 });
        }
      );
    }
  }, []);

  const filterTypes = [
    { value: "all", label: "All Facilities", icon: MapPin },
    { value: "hospital", label: "Hospitals", icon: Hospital },
    { value: "pharmacy", label: "Pharmacies", icon: Store },
    { value: "clinic", label: "Clinics", icon: Building2 },
  ];

  const filteredFacilities = selectedType === "all" 
    ? facilities 
    : facilities.filter(f => f.type === selectedType);


  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Chennai Healthcare Locator
              </h1>
              <p className="text-muted-foreground">
                Find nearby medical facilities, pharmacies, and hospitals in Chennai with AI-powered recommendations
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={activeView === "map" ? "default" : "outline"}
                onClick={() => setActiveView("map")}
                className={activeView === "map" ? "bg-gradient-primary" : ""}
              >
                <MapPin className="w-4 h-4 mr-2" />
                Map View
              </Button>
              <Button
                variant={activeView === "recommendations" ? "default" : "outline"}
                onClick={() => setActiveView("recommendations")}
                className={activeView === "recommendations" ? "bg-gradient-primary" : ""}
              >
                <Zap className="w-4 h-4 mr-2" />
                AI Recommendations
              </Button>
              <Button
                variant={activeView === "emergency" ? "default" : "outline"}
                onClick={() => setActiveView("emergency")}
                className={activeView === "emergency" ? "bg-gradient-primary" : ""}
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Emergency Services
              </Button>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-3 mb-6 animate-slide-up">
          {filterTypes.map((filter) => (
            <Button
              key={filter.value}
              variant={selectedType === filter.value ? "default" : "outline"}
              onClick={() => setSelectedType(filter.value)}
              className={selectedType === filter.value ? "bg-gradient-primary shadow-md" : ""}
            >
              <filter.icon className="w-4 h-4 mr-2" />
              {filter.label}
            </Button>
          ))}
          <div className="ml-auto flex gap-2">
            <Badge className="bg-success/10 text-success border-success/20 px-4 py-2">
              📍 Within 10km: {filteredFacilities.length} resources
            </Badge>
            <Badge className="bg-muted text-foreground px-4 py-2">
              Total: {facilities.length} facilities
            </Badge>
          </div>
        </div>

        {/* Main Content Area */}
        {activeView === "map" ? (
          <>
            {/* Real-time Map View */}
            <RealTimeMap
              facilities={filteredFacilities}
              selectedType={selectedType}
              onFacilitySelect={setSelectedFacility}
              selectedFacility={selectedFacility}
            />
          </>
        ) : activeView === "recommendations" ? (
          <>
            {/* AI Recommendations View */}
            <SearchAndRecommendations
              facilities={facilities}
              userLocation={userLocation}
              onFacilitySelect={setSelectedFacility}
              selectedFacility={selectedFacility}
            />
          </>
        ) : (
          <>
            {/* Chennai Emergency Services View */}
            <ChennaiEmergencyServices />
          </>
        )}

        {/* Quick Actions Panel */}
        <QuickActions
          facilities={facilities}
          userLocation={userLocation}
          onFacilitySelect={setSelectedFacility}
        />

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {filteredFacilities.filter(f => f.type === "hospital").length}
              </div>
              <div className="text-sm text-muted-foreground">Hospitals Nearby</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {filteredFacilities.filter(f => f.type === "pharmacy").length}
              </div>
              <div className="text-sm text-muted-foreground">Pharmacies Nearby</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {filteredFacilities.filter(f => f.type === "clinic").length}
              </div>
              <div className="text-sm text-muted-foreground">Clinics Nearby</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-success mb-1">
                {filteredFacilities.filter(f => f.available).length}
              </div>
              <div className="text-sm text-muted-foreground">Open Now</div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Map;
