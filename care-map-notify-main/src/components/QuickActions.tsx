import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, Navigation2, Heart, AlertTriangle, Clock, MapPin, Zap } from "lucide-react";
import { HealthcareFacility } from "@/lib/storage";

interface QuickActionsProps {
  facilities: HealthcareFacility[];
  userLocation: { lat: number; lng: number } | null;
  onFacilitySelect: (facility: HealthcareFacility) => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({
  facilities,
  userLocation,
  onFacilitySelect,
}) => {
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

  // Get nearest emergency facility
  const getNearestEmergency = () => {
    if (!userLocation) return null;
    
    const emergencyFacilities = facilities.filter(facility =>
      facility.type === 'hospital' && 
      facility.services.includes('Emergency') && 
      facility.available
    );

    if (emergencyFacilities.length === 0) return null;

    return emergencyFacilities.reduce((nearest, facility) => {
      const distance = calculateDistance(
        userLocation.lat, 
        userLocation.lng, 
        facility.coordinates.lat, 
        facility.coordinates.lng
      );
      
      if (!nearest || distance < nearest.distance) {
        return { ...facility, distance };
      }
      return nearest;
    }, null as any);
  };

  // Get nearest pharmacy
  const getNearestPharmacy = () => {
    if (!userLocation) return null;
    
    const pharmacies = facilities.filter(facility =>
      facility.type === 'pharmacy' && facility.available
    );

    if (pharmacies.length === 0) return null;

    return pharmacies.reduce((nearest, facility) => {
      const distance = calculateDistance(
        userLocation.lat, 
        userLocation.lng, 
        facility.coordinates.lat, 
        facility.coordinates.lng
      );
      
      if (!nearest || distance < nearest.distance) {
        return { ...facility, distance };
      }
      return nearest;
    }, null as any);
  };

  // Get nearest clinic
  const getNearestClinic = () => {
    if (!userLocation) return null;
    
    const clinics = facilities.filter(facility =>
      facility.type === 'clinic' && facility.available
    );

    if (clinics.length === 0) return null;

    return clinics.reduce((nearest, facility) => {
      const distance = calculateDistance(
        userLocation.lat, 
        userLocation.lng, 
        facility.coordinates.lat, 
        facility.coordinates.lng
      );
      
      if (!nearest || distance < nearest.distance) {
        return { ...facility, distance };
      }
      return nearest;
    }, null as any);
  };

  const nearestEmergency = getNearestEmergency();
  const nearestPharmacy = getNearestPharmacy();
  const nearestClinic = getNearestClinic();

  const getDistanceText = (distance: number) => {
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  const handleEmergencyCall = () => {
    window.open('tel:108', '_self'); // Tamil Nadu ambulance service
  };

  const handlePoliceCall = () => {
    window.open('tel:100', '_self'); // Tamil Nadu police
  };

  const handleQuickDirections = (facility: HealthcareFacility) => {
    if (!userLocation) return;
    
    const directionsUrl = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${facility.coordinates.lat},${facility.coordinates.lng}`;
    window.open(directionsUrl, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Emergency Quick Actions */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            Emergency Quick Actions
          </CardTitle>
          <CardDescription>
            Immediate access to emergency services and nearest facilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              size="lg"
              variant="destructive"
              onClick={handleEmergencyCall}
              className="bg-destructive shadow-md hover:shadow-glow"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call 108 (Ambulance)
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handlePoliceCall}
              className="border-blue-500 text-blue-600 hover:bg-blue-50"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call 100 (Police)
            </Button>
            
            {nearestEmergency && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => handleQuickDirections(nearestEmergency)}
                className="border-destructive/20 text-destructive hover:bg-destructive/10"
              >
                <Navigation2 className="w-5 h-5 mr-2" />
                Nearest Emergency ({getDistanceText(nearestEmergency.distance)})
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Access to Nearest Facilities */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Nearest Emergency */}
        {nearestEmergency && (
          <Card className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer"
                onClick={() => onFacilitySelect(nearestEmergency)}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-destructive/10 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Nearest Emergency</CardTitle>
                    <CardDescription className="text-sm">24/7 Emergency Services</CardDescription>
                  </div>
                </div>
                <Badge className="bg-destructive text-white">Emergency</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h4 className="font-semibold mb-2">{nearestEmergency.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">{nearestEmergency.address}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {getDistanceText(nearestEmergency.distance)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    {nearestEmergency.rating}
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  <Navigation2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Nearest Pharmacy */}
        {nearestPharmacy && (
          <Card className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer"
                onClick={() => onFacilitySelect(nearestPharmacy)}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Heart className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Nearest Pharmacy</CardTitle>
                    <CardDescription className="text-sm">Prescriptions & OTC</CardDescription>
                  </div>
                </div>
                <Badge className="bg-primary text-white">Pharmacy</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h4 className="font-semibold mb-2">{nearestPharmacy.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">{nearestPharmacy.address}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {getDistanceText(nearestPharmacy.distance)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {nearestPharmacy.hours}
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  <Navigation2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Nearest Clinic */}
        {nearestClinic && (
          <Card className="border-none shadow-md hover:shadow-lg transition-all cursor-pointer"
                onClick={() => onFacilitySelect(nearestClinic)}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-success/10 rounded-lg">
                    <Zap className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Nearest Clinic</CardTitle>
                    <CardDescription className="text-sm">General Practice</CardDescription>
                  </div>
                </div>
                <Badge className="bg-success text-white">Clinic</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h4 className="font-semibold mb-2">{nearestClinic.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">{nearestClinic.address}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {getDistanceText(nearestClinic.distance)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    {nearestClinic.rating}
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  <Navigation2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Health Tips */}
      <Card className="border-none shadow-md bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            Health Tips & Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Emergency Preparedness</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Keep emergency contacts handy</li>
                <li>• Know your nearest hospital location</li>
                <li>• Have a first aid kit ready</li>
                <li>• Save emergency numbers in your phone</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Regular Health Check</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Schedule regular check-ups</li>
                <li>• Keep prescriptions up to date</li>
                <li>• Monitor vital signs regularly</li>
                <li>• Maintain a healthy lifestyle</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuickActions;
