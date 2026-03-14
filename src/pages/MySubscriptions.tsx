import { useNavigate } from "react-router-dom";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/core/providers/AuthProvider";
import {
  useMySubscriptions,
  useCancelSubscription,
  usePauseSubscription,
  useResumeSubscription,
} from "@/core/hooks/useSubscription";
import { CreditCard, Loader2, Calendar, CheckCircle, XCircle, PauseCircle, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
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

const MySubscriptions = () => {
  const { Header, Footer } = useThemeComponents();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: subscriptions, isLoading, error } = useMySubscriptions(isAuthenticated);

  const cancelMutation = useCancelSubscription();
  const pauseMutation = usePauseSubscription();
  const resumeMutation = useResumeSubscription();

  const handleCancel = (id: number) => {
    cancelMutation.mutate(
      { id, immediately: false },
      {
        onSuccess: () => toast.success("Subscription canceled"),
        onError: (err: any) => toast.error(err.message || "Failed to cancel subscription"),
      }
    );
  };

  const handlePause = (id: number) => {
    pauseMutation.mutate(id, {
      onSuccess: () => toast.success("Subscription paused"),
      onError: (err: any) => toast.error(err.message || "Failed to pause subscription"),
    });
  };

  const handleResume = (id: number) => {
    resumeMutation.mutate(id, {
      onSuccess: () => toast.success("Subscription resumed"),
      onError: (err: any) => toast.error(err.message || "Failed to resume subscription"),
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case "trialing":
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            <AlertCircle className="w-3 h-3 mr-1" />
            Trial
          </Badge>
        );
      case "paused":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            <PauseCircle className="w-3 h-3 mr-1" />
            Paused
          </Badge>
        );
      case "canceled":
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
            <XCircle className="w-3 h-3 mr-1" />
            Canceled
          </Badge>
        );
      case "past_due":
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
            <AlertCircle className="w-3 h-3 mr-1" />
            Past Due
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getIntervalLabel = (interval: string, count: number) => {
    if (count === 1) {
      return interval === "month" ? "month" : interval === "year" ? "year" : interval;
    }
    return `${count} ${interval}s`;
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign in to view subscriptions</h2>
            <p className="text-gray-500 mb-6">Manage your active subscriptions</p>
            <Button onClick={() => navigate("/login")} className="gradient-primary text-white">
              Sign In
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">My Subscriptions</h1>
              <p className="text-gray-500">Manage your subscription plans</p>
            </div>
            <Button onClick={() => navigate("/subscriptions")} variant="outline">
              Browse Plans
            </Button>
          </div>

          {isLoading || authLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
            </div>
          ) : error ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <p className="text-gray-500">Failed to load subscriptions</p>
            </div>
          ) : !subscriptions?.length ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">No active subscriptions</h2>
              <p className="text-gray-500 mb-6">Subscribe to unlock premium features</p>
              <Button onClick={() => navigate("/subscriptions")} className="gradient-primary text-white">
                View Plans
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-2xl border border-gray-100 p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {sub.plan?.name || sub.product?.name || "Subscription"}
                        </h3>
                        {getStatusBadge(sub.status)}
                      </div>
                      <p className="text-sm text-gray-500">{sub.product?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        ${Number(sub.current_price || sub.plan?.price || 0).toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">
                        per {getIntervalLabel(sub.plan?.interval || "month", sub.plan?.interval_count || 1)}
                      </p>
                    </div>
                  </div>

                  {/* Billing Info */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {sub.status === "trialing" && sub.trial_ends_at ? (
                        <>Trial ends {formatDate(sub.trial_ends_at)}</>
                      ) : sub.status === "canceled" && sub.current_period_end ? (
                        <>Access until {formatDate(sub.current_period_end)}</>
                      ) : sub.current_period_end ? (
                        <>Next billing {formatDate(sub.current_period_end)}</>
                      ) : null}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {sub.status === "active" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePause(sub.id)}
                          disabled={pauseMutation.isPending}
                        >
                          {pauseMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <PauseCircle className="w-4 h-4 mr-1" />
                              Pause
                            </>
                          )}
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                              Cancel
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
                              <AlertDialogDescription>
                                You'll continue to have access until {sub.current_period_end ? formatDate(sub.current_period_end) : "the end of your billing period"}.
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancel(sub.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Cancel Subscription
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}

                    {sub.status === "paused" && (
                      <Button
                        size="sm"
                        onClick={() => handleResume(sub.id)}
                        disabled={resumeMutation.isPending}
                        className="gradient-primary text-white"
                      >
                        {resumeMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4 mr-1" />
                            Resume
                          </>
                        )}
                      </Button>
                    )}

                    {sub.status === "trialing" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            Cancel Trial
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancel Free Trial?</AlertDialogTitle>
                            <AlertDialogDescription>
                              You'll lose access to premium features immediately.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep Trial</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleCancel(sub.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Cancel Trial
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MySubscriptions;
