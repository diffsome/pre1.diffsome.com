import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { useReservationServices, useReservationSettings } from "@/core/hooks/useReservation";
import { Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/providers/AuthProvider";

function ServiceLoadingState() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="aspect-video w-full" />
          <CardContent className="p-4 space-y-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-24 mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ServiceEmptyState() {
  return (
    <Card className="border-border/50">
      <CardContent className="p-12 text-center">
        <Calendar className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <h3 className="font-semibold text-foreground mb-2">No services available</h3>
        <p className="text-muted-foreground text-sm">
          No bookable services have been registered yet.
        </p>
      </CardContent>
    </Card>
  );
}

const Reservations = () => {
  const { Header, Footer, ServiceCard, ErrorState } = useThemeComponents();
  const { isAuthenticated } = useAuth();
  const { data: services, isLoading, error, refetch } = useReservationServices();
  const { data: settings } = useReservationSettings();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Reservations</h1>
            <p className="text-muted-foreground">Select a service and make a reservation</p>
          </div>
          {isAuthenticated && (
            <Link to="/reservations/my">
              <Button variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                My Reservations
              </Button>
            </Link>
          )}
        </div>

        {settings && (
          <Card className="mb-6 bg-muted/30">
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p>
                Reservations must be made at least <strong>{settings.min_notice_hours} hours</strong> in advance
                and up to <strong>{settings.max_advance_days} days</strong> ahead.
                Cancellations can be made up to <strong>{settings.cancellation_hours} hours</strong> before the appointment.
              </p>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <ServiceLoadingState />
        ) : error ? (
          <ErrorState
            message="Failed to load services."
            onRetry={refetch}
          />
        ) : !services || services.length === 0 ? (
          <ServiceEmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Reservations;
