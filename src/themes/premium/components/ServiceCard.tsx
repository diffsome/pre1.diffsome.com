import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, CreditCard } from "lucide-react";
import type { ReservationService } from "@diffsome/sdk";

interface ServiceCardProps {
  service: ReservationService;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const formatPrice = (price: number) => {
    return "$" + new Intl.NumberFormat("en-US").format(price);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {service.thumbnail ? (
        <div className="aspect-video relative overflow-hidden">
          <img
            src={service.thumbnail}
            alt={service.name}
            className="w-full h-full object-cover"
          />
          {service.requires_payment && (service.deposit ?? 0) > 0 && (
            <Badge className="absolute top-2 right-2" variant="secondary">
              Deposit {formatPrice(service.deposit!)}
            </Badge>
          )}
        </div>
      ) : (
        <div className="aspect-video relative bg-muted flex items-center justify-center">
          <span className="text-muted-foreground text-4xl">
            {service.name.charAt(0)}
          </span>
          {service.requires_payment && (service.deposit ?? 0) > 0 && (
            <Badge className="absolute top-2 right-2" variant="secondary">
              Deposit {formatPrice(service.deposit!)}
            </Badge>
          )}
        </div>
      )}

      <CardContent className="p-4">
        <h3 className="font-semibold text-lg text-foreground mb-2 line-clamp-1">
          {service.name}
        </h3>

        {service.description && (
          <div
            className="text-muted-foreground text-sm mb-3 line-clamp-2 [&>p]:m-0"
            dangerouslySetInnerHTML={{ __html: service.description }}
          />
        )}

        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{formatDuration(service.duration)}</span>
          </div>
          {service.requires_staff && service.staffs.length > 0 && (
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{service.staffs.length} staff</span>
            </div>
          )}
          {service.requires_payment && (
            <div className="flex items-center gap-1">
              <CreditCard className="w-4 h-4" />
              <span>Payment Required</span>
            </div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t">
          <span className="text-xl font-bold text-primary">
            {service.price > 0 ? formatPrice(service.price) : "Free"}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Link to={`/reservations/book/${service.slug}`} className="w-full">
          <Button className="w-full">Book Now</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
