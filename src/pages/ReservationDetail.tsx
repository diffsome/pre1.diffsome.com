import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/core/providers/AuthProvider";
import { useReservation, useCancelReservation } from "@/core/hooks/useReservation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  FileText,
  XCircle,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { enUS } from "date-fns/locale";

const ReservationDetail = () => {
  const { Header, Footer, ErrorState } = useThemeComponents();
  const { reservationNumber } = useParams<{ reservationNumber: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [cancelReason, setCancelReason] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const {
    data: reservation,
    isLoading,
    error,
    refetch,
  } = useReservation(reservationNumber || null);

  const cancelReservation = useCancelReservation();

  const formatPrice = (price: number) => {
    return "$" + new Intl.NumberFormat("en-US").format(price);
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "confirmed":
        return "default";
      case "pending":
        return "secondary";
      case "completed":
        return "outline";
      case "cancelled":
      case "no_show":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getPaymentStatusVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "default";
      case "pending":
        return "secondary";
      case "refunded":
        return "outline";
      case "partial":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const handleCancel = async () => {
    if (!reservationNumber) return;

    try {
      await cancelReservation.mutateAsync({
        reservationNumber,
        reason: cancelReason || undefined,
      });
      toast.success("Reservation cancelled.");
      setShowCancelDialog(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to cancel reservation.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
          <Skeleton className="h-8 w-32 mb-6" />
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
          <ErrorState
            message="Reservation not found."
            onRetry={refetch}
          />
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
          onClick={() => navigate("/reservations/my")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          My Reservations
        </Button>

        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Reservation #: {reservation.reservation_number}
              </p>
              <h1 className="text-2xl font-bold">
                {reservation.service?.name || "Reservation"}
              </h1>
            </div>
            <div className="flex gap-2">
              <Badge variant={getStatusVariant(reservation.status)} className="text-sm">
                {reservation.status_label}
              </Badge>
              {reservation.price > 0 && (
                <Badge
                  variant={getPaymentStatusVariant(reservation.payment_status)}
                  className="text-sm"
                >
                  {reservation.payment_status_label}
                </Badge>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Reservation Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Reservation Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">
                      {format(
                        parseISO(reservation.reservation_date),
                        "MMMM d, yyyy (EEEE)",
                        { locale: enUS }
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">Date</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">{reservation.time_range}</p>
                    <p className="text-sm text-muted-foreground">
                      {reservation.service?.duration} min
                    </p>
                  </div>
                </div>

                {reservation.staff && (
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{reservation.staff.name}</p>
                      <p className="text-sm text-muted-foreground">Staff</p>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium text-lg text-primary">
                      {reservation.price > 0
                        ? formatPrice(reservation.price)
                        : "Free"}
                    </p>
                    {reservation.deposit > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Deposit: {formatPrice(reservation.deposit)}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">{reservation.customer_name}</p>
                    <p className="text-sm text-muted-foreground">Name</p>
                  </div>
                </div>

                {reservation.customer_phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{reservation.customer_phone}</p>
                      <p className="text-sm text-muted-foreground">Phone</p>
                    </div>
                  </div>
                )}

                {reservation.customer_email && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{reservation.customer_email}</p>
                      <p className="text-sm text-muted-foreground">Email</p>
                    </div>
                  </div>
                )}

                {reservation.customer_memo && (
                  <>
                    <Separator />
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Special Requests
                        </p>
                        <p className="text-sm">{reservation.customer_memo}</p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Created At */}
          <p className="text-sm text-muted-foreground text-center">
            Booked on:{" "}
            {format(parseISO(reservation.created_at), "MMMM d, yyyy HH:mm", {
              locale: enUS,
            })}
          </p>

          {/* Cancel Button */}
          {reservation.can_cancel && (
            <Card className="border-destructive/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Cancel Reservation</h3>
                    <p className="text-sm text-muted-foreground">
                      Would you like to cancel this reservation?
                    </p>
                  </div>
                  <AlertDialog
                    open={showCancelDialog}
                    onOpenChange={setShowCancelDialog}
                  >
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel Reservation
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel this reservation?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cancelled reservations cannot be restored.
                          {reservation.deposit > 0 && (
                            <span className="block mt-2">
                              Refunds will be processed according to the deposit refund policy.
                            </span>
                          )}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="py-4">
                        <Label htmlFor="cancelReason">Reason for cancellation (optional)</Label>
                        <Textarea
                          id="cancelReason"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Please enter your reason for cancellation"
                          className="mt-2"
                          rows={3}
                        />
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Go Back</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleCancel}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          disabled={cancelReservation.isPending}
                        >
                          {cancelReservation.isPending
                            ? "Cancelling..."
                            : "Cancel Reservation"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReservationDetail;
