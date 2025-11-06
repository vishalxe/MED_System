import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, AlertTriangle, Ambulance, Shield, Heart, Users } from "lucide-react";

const ChennaiEmergencyServices: React.FC = () => {
  const emergencyServices = [
    {
      name: 'Police Emergency',
      number: '100',
      description: 'தமிழ்நாடு காவல்துறை அவசர சேவை',
      icon: Shield,
      color: 'bg-blue-500',
    },
    {
      name: 'Ambulance Service',
      number: '108',
      description: 'அவசர மருத்துவ சேவை - 108',
      icon: Ambulance,
      color: 'bg-red-500',
    },
    {
      name: 'Fire Service',
      number: '101',
      description: 'தீயணைப்பு சேவை',
      icon: AlertTriangle,
      color: 'bg-orange-500',
    },
    {
      name: 'Women Helpline',
      number: '1091',
      description: 'பெண்கள் உதவி தொலைபேசி',
      icon: Users,
      color: 'bg-pink-500',
    },
    {
      name: 'Child Helpline',
      number: '1098',
      description: 'குழந்தைகள் உதவி தொலைபேசி',
      icon: Heart,
      color: 'bg-green-500',
    },
    {
      name: 'Disaster Management',
      number: '1077',
      description: 'பேரிடர் மேலாண்மை',
      icon: AlertTriangle,
      color: 'bg-purple-500',
    },
  ];

  const chennaiSpecificServices = [
    {
      name: 'Chennai Corporation Health',
      number: '044-25619200',
      description: 'சென்னை மாநகராட்சி சுகாதார சேவை',
    },
    {
      name: 'Chennai Traffic Police',
      number: '044-23455858',
      description: 'சென்னை போக்குவரத்து காவல்துறை',
    },
    {
      name: 'Chennai Metro Rail',
      number: '044-23792000',
      description: 'சென்னை மெட்ரோ ரயில் சேவை',
    },
    {
      name: 'Chennai Airport',
      number: '044-22560551',
      description: 'சென்னை விமான நிலையம்',
    },
  ];

  const handleCall = (number: string) => {
    window.open(`tel:${number}`, '_self');
  };

  return (
    <div className="space-y-6">
      {/* Emergency Services */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-6 h-6" />
            அவசர சேவைகள் / Emergency Services
          </CardTitle>
          <CardDescription>
            Tamil Nadu & Chennai specific emergency contact numbers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {emergencyServices.map((service, index) => (
              <Card key={index} className="border-none shadow-md hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-3 ${service.color} rounded-lg`}>
                      <service.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{service.name}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {service.description}
                      </p>
                      <Button
                        size="sm"
                        className="w-full bg-gradient-primary"
                        onClick={() => handleCall(service.number)}
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Call {service.number}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chennai Specific Services */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            சென்னை சிறப்பு சேவைகள் / Chennai Special Services
          </CardTitle>
          <CardDescription>
            Chennai-specific government and municipal services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chennaiSpecificServices.map((service, index) => (
              <Card key={index} className="border-none shadow-md hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{service.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        {service.description}
                      </p>
                      <p className="text-sm font-mono text-primary">{service.number}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCall(service.number)}
                    >
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Health Tips in Tamil */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-blue-50 to-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            உடல்நல குறிப்புகள் / Health Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3 text-blue-800">அவசர சூழ்நிலைகளுக்கு / Emergency Situations</h4>
              <ul className="text-sm text-blue-700 space-y-2">
                <li>• மாரடைப்பு அல்லது மூச்சுத்திணறல் - உடனடியாக 108 அழைக்கவும்</li>
                <li>• விபத்து அல்லது காயம் - அருகிலுள்ள மருத்துவமனைக்கு செல்லவும்</li>
                <li>• நச்சு உட்கொள்ளல் - உடனடியாக மருத்துவ உதவி பெறவும்</li>
                <li>• குழந்தை நோய் - குழந்தை மருத்துவர் அல்லது 108 அழைக்கவும்</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-green-800">தினசரி உடல்நலம் / Daily Health</h4>
              <ul className="text-sm text-green-700 space-y-2">
                <li>• வழக்கமான உடற்பயிற்சி செய்யுங்கள்</li>
                <li>• சமச்சீரான உணவு உண்ணுங்கள்</li>
                <li>• போதுமான தண்ணீர் குடிக்கவும்</li>
                <li>• போதுமான உறக்கம் எடுக்கவும்</li>
                <li>• மன அழுத்தத்தை கட்டுப்படுத்துங்கள்</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weather & Health Advisory */}
      <Card className="border-none shadow-lg bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            சென்னை வானிலை & சுகாதார அறிவிப்பு / Chennai Weather & Health Advisory
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-orange-100 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">கோடை காலம் / Summer Season</h4>
              <p className="text-sm text-orange-700">
                சென்னையில் கோடை காலத்தில் வெப்ப அதிர்ச்சி மற்றும் நீரிழப்பு ஏற்படலாம். 
                போதுமான தண்ணீர் குடிக்கவும், நிழலில் இருக்கவும், மற்றும் வெளியில் செல்லும்போது 
                தலைப்பாகை அணியவும்.
              </p>
            </div>
            <div className="p-4 bg-blue-100 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">மழை காலம் / Monsoon Season</h4>
              <p className="text-sm text-blue-700">
                மழை காலத்தில் டெங்கு, மலேரியா போன்ற நோய்கள் பரவலாம். 
                நீர் தேங்கும் இடங்களை தவிர்க்கவும், மசகு தடுப்பு மருந்துகளை பயன்படுத்தவும்.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChennaiEmergencyServices;
