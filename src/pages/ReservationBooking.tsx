import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/core/providers/AuthProvider";
import {
  useReservationServices,
  useReservationStaff,
  useAvailableDates,
  useAvailableSlots,
  useCreateReservation,
} from "@/core/hooks/useReservation";
import {
  ArrowLeft,
  Clock,
  User,
  Calendar as CalendarIcon,
  CreditCard,
  CheckCircle,
} from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { enUS } from "date-fns/locale";
import type { ReservationStaffSummary } from "@diffsome/sdk";

const ReservationBooking = () => {
  const { Header, Footer, ErrorState } = useThemeComponents();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, member } = useAuth();

  const [selectedStaff, setSelectedStaff] = useState<number | undefined>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | undefined>();
  const [customerName, setCustomerName] = useState(member?.name || "");
  const [customerPhone, setCustomerPhone] = useState(member?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(member?.email || "");
  const [customerMemo, setCustomerMemo] = useState("");

  const { data: services, isLoading: servicesLoading } = useReservationServices();
  const service = useMemo(
    () => services?.find((s) => s.slug === slug),
    [services, slug]
  );

  const { data: staffList } = useReservationStaff(service?.id);

  const availableDatesParams = useMemo(() => {
    if (!service) return null;
    return {
      service_id: service.id,
      staff_id: selectedStaff,
    };
  }, [service, selectedStaff]);

  const { data: availableDates, isLoading: datesLoading } =
    useAvailableDates(availableDatesParams);

  const availableSlotsParams = useMemo(() => {
    if (!service || !selectedDate) return null;
    return {
      service_id: service.id,
      date: format(selectedDate, "yyyy-MM-dd"),
      staff_id: selectedStaff,
    };
  }, [service, selectedDate, selectedStaff]);

  const { data: availableSlots, isLoading: slotsLoading } =
    useAvailableSlots(availableSlotsParams);

  const createReservation = useCreateReservation();

  const formatPrice = (price: number) => {
    return "$" + new Intl.NumberFormat("en-US").format(price);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  const availableDateSet = useMemo(() => {
    if (!availableDates) return new Set<string>();
    return new Set(availableDates);
  }, [availableDates]);

  const isDateAvailable = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return availableDateSet.has(dateStr);
  };

  const handleStaffSelect = (staffId: number | undefined) => {
    setSelectedStaff(staffId);
    setSelectedDate(undefined);
    setSelectedTime(undefined);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedTime(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please log in to continue.");
      navigate("/login", { state: { from: `/reservations/book/${slug}` } });
      return;
    }

    if (!service || !selectedDate || !selectedTime || !customerName) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const result = await createReservation.mutateAsync({
        service_id: service.id,
        staff_id: selectedStaff,
        reservation_date: format(selectedDate, "yyyy-MM-dd"),
        start_time: selectedTime,
        customer_name: customerName,
        customer_phone: customerPhone || undefined,
        customer_email: customerEmail || undefined,
        customer_memo: customerMemo || undefined,
      });

      toast.success("Reservation completed!");

      if (result.requires_payment && result.deposit > 0) {
        // TODO: Navigate to payment page
        toast.info(`Deposit of ${formatPrice(result.deposit)} is required.`);
      }

      navigate(`/reservations/my/${result.reservation.reservation_number}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to make reservation.");
    }
  };

  if (servicesLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-64 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
          <ErrorState message="Service not found." />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Button
          variant="ghost"
          onClick={() => navigate("/reservations")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Services
        </Button>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Service Info */}
          <Card className="md:col-span-1">
            <CardContent className="p-4">
              {service.thumbnail && (
                <img
                  src={service.thumbnail}
                  alt={service.name}
                  className="w-full aspect-video object-cover rounded-lg mb-4"
                />
              )}
              <h2 className="font-semibold text-xl mb-2">{service.name}</h2>
              {service.description && (
                <div
                  className="text-muted-foreground text-sm mb-4 [&>p]:m-0"
                  dangerouslySetInnerHTML={{ __html: service.description }}
                />
              )}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{formatDuration(service.duration)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-muted-foreground" />
                  <span className="font-semibold text-primary">
                    {service.price > 0 ? formatPrice(service.price) : "Free"}
                  </span>
                </div>
                {service.requires_payment && (service.deposit ?? 0) > 0 && (
                  <Badge variant="secondary">
                    Deposit {formatPrice(service.deposit!)}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Booking Form */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Booking Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Staff Selection */}
                {service.requires_staff && staffList && staffList.length > 0 && (
                  <div className="space-y-3">
                    <Label>Select Staff (Optional)</Label>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant={selectedStaff === undefined ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStaffSelect(undefined)}
                      >
                        No Preference
                      </Button>
                      {staffList.map((staff) => (
                        <Button
                          key={staff.id}
                          type="button"
                          variant={selectedStaff === staff.id ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleStaffSelect(staff.id)}
                          className="flex items-center gap-2"
                        >
                          <Avatar className="w-5 h-5">
                            <AvatarImage src={staff.avatar || undefined} />
                            <AvatarFallback className="text-xs">
                              {staff.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          {staff.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Date Selection */}
                <div className="space-y-3">
                  <Label>Select Date *</Label>
                  {datesLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      locale={enUS}
                      disabled={(date) => !isDateAvailable(date)}
                      className="rounded-md border"
                    />
                  )}
                </div>

                {/* Time Slot Selection */}
                {selectedDate && (
                  <div className="space-y-3">
                    <Label>Select Time *</Label>
                    {slotsLoading ? (
                      <div className="flex flex-wrap gap-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <Skeleton key={i} className="h-10 w-20" />
                        ))}
                      </div>
                    ) : availableSlots && availableSlots.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {availableSlots.map((slot) => (
                          <Button
                            key={slot.time}
                            type="button"
                            variant={selectedTime === slot.time ? "default" : "outline"}
                            size="sm"
                            disabled={!slot.available}
                            onClick={() => setSelectedTime(slot.time)}
                          >
                            {slot.time}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        No available time slots for the selected date.
                      </p>
                    )}
                  </div>
                )}

                {/* Customer Info */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-medium">Contact Information</h3>

                  <div className="space-y-2">
                    <Label htmlFor="customerName">Name *</Label>
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customerPhone">Phone</Label>
                    <Input
                      id="customerPhone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="123-456-7890"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customerEmail">Email</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customerMemo">Special Requests</Label>
                    <Textarea
                      id="customerMemo"
                      value={customerMemo}
                      onChange={(e) => setCustomerMemo(e.target.value)}
                      placeholder="Enter any special requests"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Summary */}
                {selectedDate && selectedTime && (
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Booking Summary
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="text-muted-foreground">Service:</span>{" "}
                          {service.name}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Date:</span>{" "}
                          {format(selectedDate, "MMMM d, yyyy (EEEE)", {
                            locale: enUS,
                          })}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Time:</span>{" "}
                          {selectedTime}
                        </p>
                        {selectedStaff && staffList && (
                          <p>
                            <span className="text-muted-foreground">Staff:</span>{" "}
                            {staffList.find((s) => s.id === selectedStaff)?.name}
                          </p>
                        )}
                        <p className="pt-2 text-base font-semibold">
                          <span className="text-muted-foreground">Total:</span>{" "}
                          <span className="text-primary">
                            {service.price > 0 ? formatPrice(service.price) : "Free"}
                          </span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={
                    !selectedDate ||
                    !selectedTime ||
                    !customerName ||
                    createReservation.isPending
                  }
                >
                  {createReservation.isPending ? "Booking..." : "Book Now"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReservationBooking;
