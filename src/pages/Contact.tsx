import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForms } from "@/core/hooks/useForms";
import { useForm } from "@/core/hooks/useForm";
import { useSubmitForm } from "@/core/hooks/useSubmitForm";
import { useToast } from "@/core/hooks/use-toast";
import { useAuth } from "@/core/providers/AuthProvider";
import {
  Send,
  CheckCircle,
  Mail,
  MessageSquare,
  Star,
  Loader2
} from "lucide-react";
import type { FormField } from "@/types/form";

const formIcons: Record<string, React.ReactNode> = {
  contact: <MessageSquare className="w-5 h-5" />,
  newsletter: <Mail className="w-5 h-5" />,
  feedback: <Star className="w-5 h-5" />,
};

interface FormCardProps {
  slug: string;
  onSuccess?: () => void;
}

const FormCard = ({ slug, onSuccess }: FormCardProps) => {
  const { DynamicFormField } = useThemeComponents();
  const { toast } = useToast();
  const { user, token } = useAuth();
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { data: formData, isLoading, error } = useForm(slug);
  const submitForm = useSubmitForm();

  const handleFieldChange = (name: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    if (!formData?.fields) return false;

    const newErrors: Record<string, string> = {};

    formData.fields.forEach((field) => {
      const value = formValues[field.name];

      if (field.required) {
        if (value === undefined || value === null || value === "") {
          newErrors[field.name] = `${field.label} is required`;
        }
      }

      if (field.type === "email" && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value as string)) {
          newErrors[field.name] = "Invalid email format";
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please check required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      const submitData = {
        ...formValues,
        ...(user?.id && { member_id: user.id }),
      };

      await submitForm.mutateAsync({
        slug,
        data: submitData,
        token,
      });

      setIsSubmitted(true);
      toast({
        title: "Submitted!",
        description: formData?.success_message || "Your submission was successful.",
      });
      onSuccess?.();
    } catch (err) {
      toast({
        title: "Submission Failed",
        description: err instanceof Error ? err.message : "Failed to submit form.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Failed to load form
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-12 animate-fade-in">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Thank You!</h3>
        <p className="text-muted-foreground mb-6">
          {formData?.success_message || "Your submission was successful."}
        </p>
        <Button variant="outline" onClick={() => setIsSubmitted(false)}>
          Submit Another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formData?.fields?.map((field) => (
        <DynamicFormField
          key={field.name}
          field={field as FormField}
          value={formValues[field.name]}
          onChange={handleFieldChange}
          error={errors[field.name]}
        />
      ))}

      <Button
        type="submit"
        disabled={submitForm.isPending}
        className="w-full gradient-primary"
      >
        {submitForm.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            {formData?.submit_button_text || "Submit"}
          </>
        )}
      </Button>
    </form>
  );
};

const Contact = () => {
  const { Header, Footer, LoadingState, ErrorState } = useThemeComponents();
  const navigate = useNavigate();
  const { data: formsData, isLoading, error } = useForms();
  const forms = formsData?.data ?? [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <LoadingState />
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <ErrorState message="Failed to load forms" onRetry={() => window.location.reload()} />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <div className="gradient-bg py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold gradient-text mb-4">Get in Touch</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We'd love to hear from you. Choose a form below to reach out to us.
            </p>
          </div>
        </div>

        {/* Forms Section */}
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Form Cards Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {forms.map((form) => (
                <Card key={form.slug} className="hover-lift text-center">
                  <CardContent className="pt-8 pb-6">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                      {formIcons[form.slug] || <MessageSquare className="w-6 h-6" />}
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{form.name}</h3>
                    <p className="text-sm text-muted-foreground">{form.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Tabbed Forms */}
            <Tabs defaultValue={forms[0]?.slug || "contact"} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                {forms.map((form) => (
                  <TabsTrigger key={form.slug} value={form.slug} className="gap-2">
                    {formIcons[form.slug]}
                    <span className="hidden sm:inline">{form.name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {forms.map((form) => (
                <TabsContent key={form.slug} value={form.slug}>
                  <Card className="animate-fade-in">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                          {formIcons[form.slug] || <MessageSquare className="w-6 h-6" />}
                        </div>
                        <div>
                          <CardTitle>{form.name}</CardTitle>
                          <CardDescription>{form.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <FormCard slug={form.slug} />
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
