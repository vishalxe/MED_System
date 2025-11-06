import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Globe, Phone, MapPin, Clock, Star } from "lucide-react";

interface TamilLanguageSupportProps {
  facility: any;
  onClose: () => void;
}

const TamilLanguageSupport: React.FC<TamilLanguageSupportProps> = ({ facility, onClose }) => {
  const [language, setLanguage] = useState<'english' | 'tamil'>('english');

  const translations = {
    hospital: {
      english: 'Hospital',
      tamil: 'மருத்துவமனை'
    },
    pharmacy: {
      english: 'Pharmacy',
      tamil: 'மருந்தகம்'
    },
    clinic: {
      english: 'Clinic',
      tamil: 'மருத்துவமனை'
    },
    emergency: {
      english: 'Emergency',
      tamil: 'அவசர சிகிச்சை'
    },
    openNow: {
      english: 'Open Now',
      tamil: 'இப்போது திறந்திருக்கிறது'
    },
    closed: {
      english: 'Closed',
      tamil: 'மூடப்பட்டுள்ளது'
    },
    rating: {
      english: 'Rating',
      tamil: 'மதிப்பீடு'
    },
    distance: {
      english: 'Distance',
      tamil: 'தூரம்'
    },
    hours: {
      english: 'Hours',
      tamil: 'நேரம்'
    },
    services: {
      english: 'Services',
      tamil: 'சேவைகள்'
    },
    getDirections: {
      english: 'Get Directions',
      tamil: 'வழிகாட்டி பெற'
    },
    callNow: {
      english: 'Call Now',
      tamil: 'இப்போது அழைக்க'
    }
  };

  const serviceTranslations = {
    'Emergency': 'அவசர சிகிச்சை',
    'Cardiology': 'இதயவியல்',
    'Neurology': 'நரம்பியல்',
    'Oncology': 'புற்றுநோயியல்',
    'Transplant': 'உறுப்பு மாற்று',
    'Orthopedics': 'எலும்பியல்',
    'Pediatrics': 'குழந்தை மருத்துவம்',
    'Maternity': 'மகப்பேறு',
    'Surgery': 'அறுவை சிகிச்சை',
    'General Medicine': 'பொது மருத்துவம்',
    'Trauma': 'காயம்',
    'ICU': 'அவசர சிகிச்சை பிரிவு',
    'Prescription': 'மருந்து பரிந்துரை',
    'OTC': 'கவுண்டர் மருந்துகள்',
    'Ayurvedic': 'ஆயுர்வேதம்',
    'Health Checkup': 'உடல்நல சோதனை',
    'Vaccinations': 'தடுப்பூசிகள்',
    'Health Screening': 'உடல்நல திரையிடல்',
    'Eye Care': 'கண் பராமரிப்பு',
    'Cataract Surgery': 'வெள்ளைப்படல அறுவை',
    'Lasik': 'லேசிக்',
    'Retina Care': 'விழித்திரை பராமரிப்பு',
    'Glaucoma': 'கண்ணழுத்தம்',
    'Pediatric Eye Care': 'குழந்தை கண் பராமரிப்பு',
    'Cancer Care': 'புற்றுநோய் பராமரிப்பு',
    'Minimal Access Surgery': 'குறைந்த அறுவை சிகிச்சை',
    'Urology': 'சிறுநீரகவியல்',
    'Gynaecology': 'மகளிர் மருத்துவம்',
    'Homeopathy': 'ஹோமியோபதி'
  };

  const getTranslatedService = (service: string) => {
    return serviceTranslations[service as keyof typeof serviceTranslations] || service;
  };

  const getTranslatedText = (key: keyof typeof translations) => {
    return translations[key][language];
  };

  const getFacilityTypeInTamil = (type: string) => {
    switch (type) {
      case 'hospital':
        return 'மருத்துவமனை';
      case 'pharmacy':
        return 'மருந்தகம்';
      case 'clinic':
        return 'மருத்துவமனை';
      default:
        return type;
    }
  };

  if (!facility) return null;

  return (
    <Card className="border-none shadow-2xl max-w-lg mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            <CardTitle className="text-xl">
              {language === 'tamil' ? 'மருத்துவ வசதிகள்' : 'Healthcare Facilities'}
            </CardTitle>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={language === 'english' ? 'default' : 'outline'}
              onClick={() => setLanguage('english')}
            >
              EN
            </Button>
            <Button
              size="sm"
              variant={language === 'tamil' ? 'default' : 'outline'}
              onClick={() => setLanguage('tamil')}
            >
              தமிழ்
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Facility Header */}
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-primary rounded-lg">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1">
              {language === 'tamil' ? facility.name : facility.name}
            </h3>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
              <Badge className="bg-primary/10 text-primary border-primary/20">
                {language === 'tamil' ? getFacilityTypeInTamil(facility.type) : facility.type}
              </Badge>
              {facility.available && (
                <Badge className="bg-success/10 text-success border-success/20">
                  {getTranslatedText('openNow')}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">
            {language === 'tamil' ? 'முகவரி' : 'Address'}
          </h4>
          <p className="text-sm text-muted-foreground">
            {facility.address}
          </p>
        </div>

        {/* Contact & Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <Phone className="w-4 h-4" />
              {language === 'tamil' ? 'தொலைபேசி' : 'Phone'}
            </h4>
            <p className="text-sm text-muted-foreground">{facility.phone}</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <Star className="w-4 h-4" />
              {getTranslatedText('rating')}
            </h4>
            <p className="text-sm text-muted-foreground">★ {facility.rating}</p>
          </div>
        </div>

        {/* Hours */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {getTranslatedText('hours')}
          </h4>
          <p className="text-sm text-muted-foreground">{facility.hours}</p>
        </div>

        {/* Services */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">
            {getTranslatedText('services')}
          </h4>
          <div className="flex flex-wrap gap-2">
            {facility.services.map((service: string, index: number) => (
              <Badge key={index} variant="outline" className="text-xs">
                {language === 'tamil' ? getTranslatedService(service) : service}
              </Badge>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button className="flex-1 bg-gradient-primary shadow-md hover:shadow-glow">
            <MapPin className="w-4 h-4 mr-2" />
            {getTranslatedText('getDirections')}
          </Button>
          <Button variant="outline" className="flex-1">
            <Phone className="w-4 h-4 mr-2" />
            {getTranslatedText('callNow')}
          </Button>
        </div>

        {/* Tamil Health Tips */}
        {language === 'tamil' && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-sm mb-2 text-blue-800">
              உடல்நல குறிப்புகள்
            </h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• அவசர சூழ்நிலையில் உடனடியாக மருத்துவ உதவி பெறுங்கள்</li>
              <li>• வழக்கமான உடல்நல சோதனைகளை மேற்கொள்ளுங்கள்</li>
              <li>• மருந்துகளை சரியான நேரத்தில் எடுத்துக்கொள்ளுங்கள்</li>
              <li>• ஆரோக்கியமான வாழ்க்கை முறையை பின்பற்றுங்கள்</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TamilLanguageSupport;
