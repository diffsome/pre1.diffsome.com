import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/core/providers/AuthProvider";
import { diffsome } from "@/core/lib/diffsome";
import { Download, FileText, Image, Video, Music, Archive, Loader2, Clock } from "lucide-react";
import { toast } from "sonner";
import type { DigitalDownloadLink } from "@diffsome/sdk";

const MyDownloads = () => {
  const { Header, Footer } = useThemeComponents();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const { data: downloads, isLoading, error, refetch } = useQuery({
    queryKey: ["my-downloads"],
    queryFn: async () => {
      return await diffsome.shop.getMyDownloads();
    },
    enabled: isAuthenticated,
  });

  const handleDownload = (download: DigitalDownloadLink) => {
    if (!download.can_download) {
      toast.error(download.blocked_reason === 'expired' ? "Download expired" : "Download limit reached");
      return;
    }

    // Use web download URL (server-side authentication)
    const url = diffsome.shop.getDownloadUrl(download.token);
    window.open(url, "_blank");
    // Refetch after a short delay to update download count
    setTimeout(() => refetch(), 1000);
  };

  const getFileIcon = (mimeType?: string) => {
    if (!mimeType) return FileText;
    if (mimeType.includes("image")) return Image;
    if (mimeType.includes("video")) return Video;
    if (mimeType.includes("audio")) return Music;
    if (mimeType.includes("zip") || mimeType.includes("archive")) return Archive;
    return FileText;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Download className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Sign in to view downloads</h2>
            <p className="text-muted-foreground mb-6">Access your purchased digital products</p>
            <Button onClick={() => navigate("/login")} className="gradient-primary">
              Sign In
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">My Downloads</h1>
            <p className="text-muted-foreground">Access your purchased digital products</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <Card>
              <CardContent className="text-center py-20">
                <p className="text-muted-foreground">Failed to load downloads</p>
                <Button variant="outline" onClick={() => refetch()} className="mt-4">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          ) : !downloads?.length ? (
            <Card>
              <CardContent className="text-center py-20">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Download className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-lg font-semibold text-foreground mb-2">No downloads yet</h2>
                <p className="text-muted-foreground mb-6">Purchase digital products to access them here</p>
                <Button onClick={() => navigate("/downloads")} className="gradient-primary">
                  Browse Digital Products
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {downloads.map((download) => {
                const FileIcon = getFileIcon(download.file?.mime_type);
                const isExpired = download.blocked_reason === 'expired';
                const isLimitReached = download.blocked_reason === 'limit_exceeded';

                return (
                  <Card key={download.id}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileIcon className="w-6 h-6 text-muted-foreground" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {download.file?.original_filename || download.file?.name || "File"}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                          {download.file?.file_size_human && (
                            <span>{download.file.file_size_human}</span>
                          )}
                          {download.download_limit && (
                            <span>
                              {download.download_count}/{download.download_limit} downloads
                            </span>
                          )}
                          {download.remaining_downloads !== undefined && (
                            <span>{download.remaining_downloads} remaining</span>
                          )}
                          {download.expires_at && (
                            <span className={isExpired ? "text-destructive" : ""}>
                              {isExpired ? "Expired" : `Expires ${formatDate(download.expires_at)}`}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(download.created_at)}
                          </span>
                        </div>
                      </div>

                      {download.can_download ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(download)}
                          className="flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </Button>
                      ) : (
                        <Badge variant="secondary">
                          {isExpired ? "Expired" : isLimitReached ? "Limit Reached" : "Unavailable"}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MyDownloads;
