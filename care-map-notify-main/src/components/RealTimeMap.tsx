import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Hospital, Store, Building2, Navigation2, Phone, Clock, X, Star } from 'lucide-react';
import { HealthcareFacility } from '@/lib/storage';

interface RealTimeMapProps {
  facilities: HealthcareFacility[];
  selectedType: string;
  onFacilitySelect: (facility: HealthcareFacility | null) => void;
  selectedFacility: HealthcareFacility | null;
}

declare global {
  interface Window {
    google: typeof google;
    initMap: () => void;
  }
}

const RealTimeMap: React.FC<RealTimeMapProps> = ({
  facilities,
  selectedType,
  onFacilitySelect,
  selectedFacility,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt' | 'loading'>('prompt');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showLocationPopup, setShowLocationPopup] = useState(true);
  const [nearbyResources, setNearbyResources] = useState<HealthcareFacility[]>([]);

  // Load Google Maps API
  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google) {
        setIsLoaded(true);
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyChvTACZF0JXKrwfDybiBxK8iSyNaN4oQQ&libraries=places&callback=initMap`;
      script.async = true;
      script.defer = true;
      
      window.initMap = () => {
        setIsLoaded(true);
      };

      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  // Get user location with real-time updates
  useEffect(() => {
    let watchId: number | null = null;

    const getCurrentLocation = () => {
      if (navigator.geolocation) {
        setLocationPermission('loading');
        
        // Get current position first
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
            setLocationPermission('granted');
            setLocationError(null);
          },
          (error) => {
            console.warn('Geolocation error:', error);
            setLocationPermission('denied');
            
            let errorMessage = 'Unable to get your location. ';
            switch (error.code) {
              case error.PERMISSION_DENIED:
                errorMessage += 'Location access denied by user.';
                break;
              case error.POSITION_UNAVAILABLE:
                errorMessage += 'Location information unavailable.';
                break;
              case error.TIMEOUT:
                errorMessage += 'Location request timed out.';
                break;
              default:
                errorMessage += 'An unknown error occurred.';
                break;
            }
            setLocationError(errorMessage);
            
            // Default to Chennai, Tamil Nadu if geolocation fails
            setUserLocation({ lat: 13.0827, lng: 80.2707 });
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          }
        );

        // Watch position for real-time updates
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            console.warn('Watch position error:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000 // 1 minute
          }
        );
        } else {
          // Default to Chennai, Tamil Nadu if geolocation is not supported
          setUserLocation({ lat: 13.0827, lng: 80.2707 });
        }
    };

    getCurrentLocation();

    // Cleanup watch on unmount
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !userLocation) return;

    const map = new google.maps.Map(mapRef.current, {
      center: userLocation,
      zoom: 13,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }],
        },
      ],
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
      zoomControl: true,
      gestureHandling: 'greedy',
      disableDefaultUI: false,
    });

    mapInstanceRef.current = map;

    // Add user location marker with real-time updates
    const userMarker = new google.maps.Marker({
      position: userLocation,
      map,
      title: 'Your Current Location',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#3b82f6',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
      },
      animation: google.maps.Animation.BOUNCE,
    });

    // Add user location circle with pulsing effect (500m)
    const userCircle = new google.maps.Circle({
      strokeColor: '#3b82f6',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#3b82f6',
      fillOpacity: 0.2,
      map,
      center: userLocation,
      radius: 500, // 500m radius for immediate area
    });

    // Add 10km radius circle to show search area
    const searchRadiusCircle = new google.maps.Circle({
      strokeColor: '#10b981',
      strokeOpacity: 0.6,
      strokeWeight: 2,
      fillColor: '#10b981',
      fillOpacity: 0.1,
      map,
      center: userLocation,
      radius: 10000, // 10km radius
    });

    // Update marker and circle position when user location changes
    const updateUserLocation = () => {
      if (userLocation) {
        userMarker.setPosition(userLocation);
        userCircle.setCenter(userLocation);
        searchRadiusCircle.setCenter(userLocation);
        map.setCenter(userLocation);
      }
    };

    // Store references for cleanup
    (map as any).userMarker = userMarker;
    (map as any).userCircle = userCircle;
    (map as any).searchRadiusCircle = searchRadiusCircle;
    (map as any).updateUserLocation = updateUserLocation;

  }, [isLoaded, userLocation]);

  // Real-time location update effect
  useEffect(() => {
    if (!mapInstanceRef.current || !userLocation) return;

    const map = mapInstanceRef.current;
    const userMarker = (map as any).userMarker;
    const userCircle = (map as any).userCircle;
    const searchRadiusCircle = (map as any).searchRadiusCircle;

    if (userMarker && userCircle && searchRadiusCircle) {
      userMarker.setPosition(userLocation);
      userCircle.setCenter(userLocation);
      searchRadiusCircle.setCenter(userLocation);
      // Smoothly pan to new location
      map.panTo(userLocation);
      
      // Update nearby resources when location changes
      const nearby = getNearbyResources(userLocation.lat, userLocation.lng, facilities);
      setNearbyResources(nearby);
    }
  }, [userLocation, facilities]);

  // Update markers when facilities or selectedType changes
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Use nearby resources if available, otherwise use all facilities
    const resourcesToShow = nearbyResources.length > 0 ? nearbyResources : facilities;
    const filteredFacilities = selectedType === 'all' 
      ? resourcesToShow 
      : resourcesToShow.filter(f => f.type === selectedType);

    filteredFacilities.forEach((facility) => {
      const getIcon = (type: string) => {
        const color = type === 'hospital' ? '#ef4444' : 
                     type === 'pharmacy' ? '#3b82f6' : '#10b981';
        
        return {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        };
      };

      const marker = new google.maps.Marker({
        position: facility.coordinates,
        map: mapInstanceRef.current,
        title: facility.name,
        icon: getIcon(facility.type),
        animation: google.maps.Animation.DROP,
        optimized: false, // Prevent clustering
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">${facility.name}</h3>
            <p style="margin: 0 0 4px 0; color: #666; font-size: 14px;">${facility.address}</p>
            <p style="margin: 0 0 4px 0; color: #666; font-size: 14px;">${facility.phone}</p>
            <p style="margin: 0 0 4px 0; color: #666; font-size: 14px;">${facility.hours}</p>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
              <span style="color: #f59e0b;">★ ${facility.rating}</span>
              <span style="color: #666; font-size: 12px;">${facility.distance}</span>
              ${facility.available ? '<span style="color: #10b981; font-size: 12px; font-weight: bold;">Open Now</span>' : ''}
            </div>
          </div>
        `,
      });

      marker.addListener('click', () => {
        onFacilitySelect(facility);
        infoWindow.open(mapInstanceRef.current, marker);
      });

      markersRef.current.push(marker);
    });

  }, [facilities, selectedType, isLoaded, onFacilitySelect]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'hospital':
        return <Hospital className="w-5 h-5" />;
      case 'pharmacy':
        return <Store className="w-5 h-5" />;
      case 'clinic':
        return <Building2 className="w-5 h-5" />;
      default:
        return <MapPin className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'hospital':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'pharmacy':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'clinic':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  // Calculate distance between two points in kilometers
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Filter facilities within 10km radius
  const getNearbyResources = (userLat: number, userLng: number, facilities: HealthcareFacility[]): HealthcareFacility[] => {
    return facilities.map(facility => {
      const distance = calculateDistance(userLat, userLng, facility.coordinates.lat, facility.coordinates.lng);
      return {
        ...facility,
        distance: distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`
      };
    }).filter(facility => {
      const distance = calculateDistance(userLat, userLng, facility.coordinates.lat, facility.coordinates.lng);
      return distance <= 10; // Within 10km
    });
  };

  const getDirections = () => {
    if (!selectedFacility || !userLocation) return;
    
    const directionsUrl = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${selectedFacility.coordinates.lat},${selectedFacility.coordinates.lng}`;
    window.open(directionsUrl, '_blank');
  };

  const requestLocationPermission = () => {
    setLocationPermission('loading');
    setShowLocationPopup(false);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(newLocation);
          setLocationPermission('granted');
          setLocationError(null);
          
          // Update nearby resources based on new location
          const nearby = getNearbyResources(newLocation.lat, newLocation.lng, facilities);
          setNearbyResources(nearby);
        },
        (error) => {
          setLocationPermission('denied');
          setLocationError('Location access denied. Using default location.');
          // Use default location and show nearby resources
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setUserLocation(defaultLocation);
          const nearby = getNearbyResources(defaultLocation.lat, defaultLocation.lng, facilities);
          setNearbyResources(nearby);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    }
  };

  if (!isLoaded) {
    return (
      <Card className="border-none shadow-lg animate-scale-in overflow-hidden">
        <CardContent className="p-0 relative">
          <div className="h-[600px] bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="inline-block p-6 bg-gradient-primary rounded-full shadow-glow animate-pulse-glow">
                <MapPin className="w-12 h-12 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Loading Map...</h3>
                <p className="text-muted-foreground max-w-md">
                  Initializing Google Maps with your API key
                </p>
                {locationPermission === 'loading' && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Requesting location permission...
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show location permission popup
  if (showLocationPopup && locationPermission === 'prompt') {
    return (
      <Card className="border-none shadow-lg animate-scale-in overflow-hidden">
        <CardContent className="p-0 relative">
          <div className="h-[600px] bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center">
            <div className="text-center space-y-6 max-w-lg mx-4">
              <div className="inline-block p-8 bg-gradient-primary rounded-full shadow-glow animate-pulse-glow">
                <MapPin className="w-16 h-16 text-white" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-primary">📍 Enable Location Access</h2>
                <p className="text-lg text-muted-foreground">
                  To show you <strong>healthcare resources within 10km</strong> of your location
                </p>
                <div className="bg-card/50 rounded-lg p-4 space-y-2">
                  <p className="text-sm font-medium">What you'll get:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Nearby hospitals, pharmacies, and clinics</li>
                    <li>• Real-time distance calculations</li>
                    <li>• Directions to healthcare facilities</li>
                    <li>• Emergency services locations</li>
                  </ul>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    onClick={requestLocationPermission}
                    size="lg"
                    className="flex-1 bg-gradient-primary shadow-md hover:shadow-glow text-lg"
                  >
                    <MapPin className="w-5 h-5 mr-2" />
                    Allow Location Access
                  </Button>
                  <Button 
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setShowLocationPopup(false);
                      setLocationPermission('denied');
                      const defaultLocation = { lat: 13.0827, lng: 80.2707 };
                      setUserLocation(defaultLocation);
                      const nearby = getNearbyResources(defaultLocation.lat, defaultLocation.lng, facilities);
                      setNearbyResources(nearby);
                    }}
                    className="flex-1"
                  >
                    Use Default Location
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your location data is only used to show nearby healthcare facilities and is not stored
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (locationPermission === 'denied' && locationError) {
    return (
      <Card className="border-none shadow-lg animate-scale-in overflow-hidden">
        <CardContent className="p-0 relative">
          <div className="h-[600px] bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center">
            <div className="text-center space-y-4 max-w-md">
              <div className="inline-block p-6 bg-gradient-to-r from-warning to-destructive rounded-full shadow-glow">
                <MapPin className="w-12 h-12 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Location Access Denied</h3>
                <p className="text-muted-foreground mb-4">
                  {locationError}
                </p>
                <Button 
                  onClick={requestLocationPermission}
                  className="bg-gradient-primary shadow-md hover:shadow-glow"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  Showing default location with nearby facilities
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-lg animate-scale-in overflow-hidden">
      <CardContent className="p-0 relative">
        <div ref={mapRef} className="h-[600px] w-full" />
        
        {/* Map Legend */}
        <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-lg z-10">
          <h4 className="font-semibold text-sm mb-2">Map Legend</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Your Location (500m radius)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full opacity-50"></div>
              <span>Search Area (10km radius)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Hospitals</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Pharmacies</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Clinics</span>
            </div>
          </div>
        </div>
        
        {/* Selected Facility Detail Card */}
        {selectedFacility && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-lg z-20 animate-slide-up px-4">
            <Card className="border-none shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${getTypeColor(selectedFacility.type)}`}>
                      {getTypeIcon(selectedFacility.type)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-1">{selectedFacility.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{selectedFacility.distance}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-warning" />
                          <span>{selectedFacility.rating}</span>
                        </div>
                        {selectedFacility.available && (
                          <Badge className="bg-success/10 text-success border-success/20">
                            Open Now
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onFacilitySelect(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <span className="text-muted-foreground">{selectedFacility.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`tel:${selectedFacility.phone}`}
                      className="text-primary hover:underline"
                    >
                      {selectedFacility.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{selectedFacility.hours}</span>
                  </div>
                  {selectedFacility.services && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedFacility.services.slice(0, 3).map((service, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {service}
                        </Badge>
                      ))}
                      {selectedFacility.services.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{selectedFacility.services.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    className="flex-1 bg-gradient-primary shadow-md hover:shadow-glow"
                    onClick={getDirections}
                  >
                    <Navigation2 className="w-4 h-4 mr-2" />
                    Get Directions
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Phone className="w-4 h-4 mr-2" />
                    Call Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RealTimeMap;
