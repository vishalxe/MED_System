import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Activity, 
  Bell, 
  MapPin, 
  Package, 
  Shield, 
  TrendingUp,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import heroImage from "@/assets/hero-medical.jpg";

const Index: React.FC = () => {
  const features = [
    {
      icon: Bell,
      title: "Smart Alerts",
      description: "Automated notifications for expiring medicines and low stock levels via email, Telegram, or push notifications.",
    },
    {
      icon: Package,
      title: "Inventory Management",
      description: "Track all your medical supplies with real-time stock monitoring and expiry date tracking.",
    },
    {
      icon: TrendingUp,
      title: "Predictive Forecasting",
      description: "AI-powered stock forecasting ensures critical medicines are always available when needed.",
    },
    {
      icon: MapPin,
      title: "Healthcare Locator",
      description: "Find nearby pharmacies, hospitals, and clinics with integrated GPS navigation.",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security to protect your sensitive medical inventory data.",
    },
    {
      icon: CheckCircle2,
      title: "Easy to Use",
      description: "Intuitive interface designed for healthcare professionals and suppliers.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-12 md:pt-32 md:pb-20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-background -z-10" />
        
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-fade-in">
              <div className="inline-block">
                <span className="px-4 py-2 rounded-full bg-gradient-primary text-white text-sm font-medium shadow-glow">
                  Medical Supply Management
                </span>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                  Smart Healthcare
                </span>
                <br />
                Supply Management
              </h1>
              
              <p className="text-xl text-muted-foreground leading-relaxed">
                Never run out of critical medicines. Track inventory, manage expiry dates, 
                and locate nearby healthcare facilities—all in one elegant platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link to="/dashboard">
                  <Button size="lg" className="bg-gradient-primary shadow-lg hover:shadow-glow text-lg px-8">
                    Get Started
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/map">
                  <Button size="lg" variant="outline" className="text-lg px-8 hover:bg-primary/10">
                    Find Facilities
                    <MapPin className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-8 pt-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  <span>Real-time tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  <span>Smart alerts</span>
                </div>
              </div>
            </div>

            <div className="relative animate-scale-in">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl blur-3xl" />
              <img 
                src={heroImage} 
                alt="Medical supplies and healthcare management" 
                className="relative rounded-3xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Powerful Features for
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {" "}Healthcare Management
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Everything you need to manage medical supplies efficiently and ensure 
              critical medicines are always available.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="border-none shadow-md hover:shadow-xl transition-all hover:scale-105 bg-card"
              >
                <CardContent className="p-6">
                  <div className="p-3 bg-gradient-primary rounded-xl w-fit mb-4 shadow-glow">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="border-none shadow-2xl bg-gradient-hero overflow-hidden animate-scale-in">
            <CardContent className="p-12 md:p-16 text-center text-white">
              <Activity className="w-16 h-16 mx-auto mb-6 animate-pulse-glow" />
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Transform Your Healthcare Supply Management?
              </h2>
              <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
                Join healthcare professionals who trust MediTrack for efficient 
                inventory management and smart alerts.
              </p>
              <Link to="/dashboard">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-white/90 shadow-xl text-lg px-10"
                >
                  Start Managing Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Index;
