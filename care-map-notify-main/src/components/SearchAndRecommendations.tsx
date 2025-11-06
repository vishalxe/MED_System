import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Star, Clock, MapPin, Phone, Navigation2, Heart, AlertTriangle, Zap, TrendingUp } from "lucide-react";
import { HealthcareFacility } from "@/lib/storage";

interface SearchAndRecommendationsProps {
  facilities: HealthcareFacility[];
  userLocation: { lat: number; lng: number } | null;
  onFacilitySelect: (facility: HealthcareFacility) => void;
  selectedFacility: HealthcareFacility | null;
}

const SearchAndRecommendations: React.FC<SearchAndRecommendationsProps> = ({
  facilities,
  userLocation,
  onFacilitySelect,
  selectedFacility,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [recommendations, setRecommendations] = useState<HealthcareFacility[]>([]);
  const [emergencyMode, setEmergencyMode] = useState(false);

  // Calculate distance between two points
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Generate AI-powered recommendations
  const generateRecommendations = () => {
    if (!userLocation) return [];

    const facilitiesWithDistance = facilities.map(facility => ({
      ...facility,
      distance: calculateDistance(
        userLocation.lat, 
        userLocation.lng, 
        facility.coordinates.lat, 
        facility.coordinates.lng
      )
    }));

    // AI Recommendation Algorithm
    const scoredFacilities = facilitiesWithDistance.map(facility => {
      let score = 0;
      
      // Distance score (closer = higher score)
      score += Math.max(0, 10 - facility.distance) * 10;
      
      // Rating score
      score += facility.rating * 15;
      
      // Availability score
      if (facility.available) score += 20;
      
      // Emergency services bonus
      if (facility.type === 'hospital' && facility.services.includes('Emergency')) {
        score += 25;
      }
      
      // 24/7 availability bonus
      if (facility.hours === '24/7') {
        score += 15;
      }
      
      // Service variety bonus
      score += facility.services.length * 2;
      
      return { ...facility, score };
    });

    return scoredFacilities
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  };

  // Filter facilities based on search
  const filteredFacilities = facilities.filter(facility =>
    facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    facility.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    facility.services.some(service => 
      service.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Get emergency facilities
  const emergencyFacilities = facilities.filter(facility =>
    facility.type === 'hospital' && 
    facility.services.includes('Emergency') && 
    facility.available
  );

  // Get nearby facilities (within 5km)
  const nearbyFacilities = userLocation ? facilities
    .map(facility => ({
      ...facility,
      distance: calculateDistance(
        userLocation.lat, 
        userLocation.lng, 
        facility.coordinates.lat, 
        facility.coordinates.lng
      )
    }))
    .filter(facility => facility.distance <= 5)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 8) : [];

  useEffect(() => {
    setRecommendations(generateRecommendations());
  }, [facilities, userLocation]);

  const getFacilityIcon = (type: string) => {
    switch (type) {
      case 'hospital':
        return '🏥';
      case 'pharmacy':
        return '💊';
      case 'clinic':
        return '🏥';
      default:
        return '📍';
    }
  };

  const getDistanceText = (distance: number) => {
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  const getRecommendationReason = (facility: any) => {
    const reasons = [];
    if (facility.distance < 1) reasons.push('Very close');
    if (facility.rating >= 4.5) reasons.push('Highly rated');
    if (facility.available) reasons.push('Open now');
    if (facility.hours === '24/7') reasons.push('24/7 service');
    if (facility.type === 'hospital' && facility.services.includes('Emergency')) {
      reasons.push('Emergency services');
    }
    return reasons.slice(0, 2).join(' • ');
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            Smart Search & Recommendations
          </CardTitle>
          <CardDescription>
            Find the best healthcare facilities near you with AI-powered recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search hospitals, pharmacies, clinics, or services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant={emergencyMode ? "destructive" : "outline"}
              onClick={() => setEmergencyMode(!emergencyMode)}
              className={emergencyMode ? "bg-destructive shadow-md" : ""}
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              {emergencyMode ? "Emergency Mode" : "Emergency"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Mode Alert */}
      {emergencyMode && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-destructive" />
              <div>
                <h3 className="font-semibold text-destructive">Emergency Mode Active</h3>
                <p className="text-sm text-muted-foreground">
                  Showing only emergency services and 24/7 facilities
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="recommendations" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="recommendations" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            AI Recommendations
          </TabsTrigger>
          <TabsTrigger value="nearby" className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Nearby (5km)
          </TabsTrigger>
          <TabsTrigger value="emergency" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Emergency
          </TabsTrigger>
          <TabsTrigger value="search" className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Search Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-4">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>
                Best healthcare facilities based on distance, ratings, and availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.map((facility, index) => (
                  <Card
                    key={facility.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedFacility?.id === facility.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => onFacilitySelect(facility)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{getFacilityIcon(facility.type)}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{facility.name}</h4>
                              {index < 3 && (
                                <Badge className="bg-gradient-primary text-white">
                                  #{index + 1} Recommended
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {getRecommendationReason(facility)}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {getDistanceText(facility.distance)}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                {facility.rating}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {facility.hours}
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Navigation2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nearby" className="space-y-4">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Nearby Facilities (Within 5km)
              </CardTitle>
              <CardDescription>
                Healthcare facilities closest to your location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {nearbyFacilities.map((facility) => (
                  <Card
                    key={facility.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedFacility?.id === facility.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => onFacilitySelect(facility)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{getFacilityIcon(facility.type)}</div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">{facility.name}</h4>
                            <p className="text-sm text-muted-foreground mb-2">{facility.address}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {getDistanceText(facility.distance)}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                {facility.rating}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {facility.hours}
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Navigation2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emergency" className="space-y-4">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Emergency Services
              </CardTitle>
              <CardDescription>
                24/7 emergency hospitals and urgent care facilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {emergencyFacilities.map((facility) => (
                  <Card
                    key={facility.id}
                    className={`cursor-pointer transition-all hover:shadow-md border-destructive/20 ${
                      selectedFacility?.id === facility.id ? 'ring-2 ring-destructive' : ''
                    }`}
                    onClick={() => onFacilitySelect(facility)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">🚨</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{facility.name}</h4>
                              <Badge className="bg-destructive text-white">Emergency</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{facility.address}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {facility.distance}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3" />
                                {facility.rating}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                24/7
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="destructive">
                            <Phone className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Navigation2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="search" className="space-y-4">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Search Results
              </CardTitle>
              <CardDescription>
                {searchQuery ? `Found ${filteredFacilities.length} facilities` : 'Enter a search term to find facilities'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {searchQuery ? (
                <div className="space-y-3">
                  {filteredFacilities.map((facility) => (
                    <Card
                      key={facility.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedFacility?.id === facility.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => onFacilitySelect(facility)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="text-2xl">{getFacilityIcon(facility.type)}</div>
                            <div className="flex-1">
                              <h4 className="font-semibold mb-1">{facility.name}</h4>
                              <p className="text-sm text-muted-foreground mb-2">{facility.address}</p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {facility.distance}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="w-3 h-3" />
                                  {facility.rating}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {facility.hours}
                                </div>
                              </div>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            <Navigation2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Enter a search term to find healthcare facilities</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SearchAndRecommendations;
