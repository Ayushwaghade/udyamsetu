import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateShgRequest } from "@workspace/api-client-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, Users, MapPin, Contact } from "lucide-react";

const memberSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  gender: z.string().min(1, "Gender is required"),
  mobile: z.string().optional(),
});

const formSchema = z.object({
  name: z.string().min(2, "Group name is required"),
  village: z.string().min(2, "Village is required"),
  taluka: z.string().min(2, "Taluka is required"),
  district: z.string().min(2, "District is required"),
  state: z.string().min(2, "State is required"),
  description: z.string().min(10, "Description is required"),
  contactEmail: z.string().email("Invalid email"),
  contactMobile: z.string().min(10, "Valid mobile number is required"),
  members: z.array(memberSchema).min(1, "At least one member is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function ShgRegistration() {
  const { toast } = useToast();
  const createRequest = useCreateShgRequest();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, control, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      members: [{ fullName: "", email: "", gender: "female", mobile: "" }],
      state: "Maharashtra",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "members",
  });

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      await createRequest.mutateAsync({ data });
      setIsSuccess(true);
      toast({
        title: "Registration Submitted",
        description: "Your SHG registration request has been sent for admin approval.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.response?.data?.error || "Something went wrong.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50/50">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center max-w-lg shadow-sm">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Submitted!</h2>
            <p className="text-gray-600 mb-8">
              Your Self Help Group registration request has been successfully submitted. Our team will review your application. Once approved, members will receive their login credentials.
            </p>
            <Button onClick={() => window.location.href = "/"} className="rounded-full px-8">
              Return Home
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <Navbar />
      
      <div className="bg-primary/5 py-12 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Register Your Self Help Group</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join UdyamSetu to showcase your authentic village products to a wider audience. Fill out the details below to get started.
          </p>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
            
            {/* Group Details */}
            <div>
              <div className="flex items-center gap-2 mb-6 border-b pb-4">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-semibold">Group Details</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Group Name *</label>
                  <Input {...register("name")} placeholder="e.g. Mahila Utkarsh Bachat Gat" />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <Textarea {...register("description")} placeholder="Tell us about what your group creates..." className="resize-none" rows={1} />
                  {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <div className="flex items-center gap-2 mb-6 border-b pb-4">
                <MapPin className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-semibold">Location</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Village *</label>
                  <Input {...register("village")} placeholder="Village name" />
                  {errors.village && <p className="text-red-500 text-sm mt-1">{errors.village.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Taluka *</label>
                  <Input {...register("taluka")} placeholder="Taluka name" />
                  {errors.taluka && <p className="text-red-500 text-sm mt-1">{errors.taluka.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">District *</label>
                  <Input {...register("district")} placeholder="District" />
                  {errors.district && <p className="text-red-500 text-sm mt-1">{errors.district.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">State *</label>
                  <Input {...register("state")} placeholder="State" />
                  {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>}
                </div>
              </div>
            </div>

            {/* Contact */}
            <div>
              <div className="flex items-center gap-2 mb-6 border-b pb-4">
                <Contact className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-semibold">Primary Contact</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Contact Email *</label>
                  <Input type="email" {...register("contactEmail")} placeholder="Group's primary email" />
                  {errors.contactEmail && <p className="text-red-500 text-sm mt-1">{errors.contactEmail.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Contact Mobile *</label>
                  <Input {...register("contactMobile")} placeholder="Primary phone number" />
                  {errors.contactMobile && <p className="text-red-500 text-sm mt-1">{errors.contactMobile.message}</p>}
                </div>
              </div>
            </div>

            {/* Members */}
            <div>
              <div className="flex items-center justify-between mb-6 border-b pb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-semibold">Members</h3>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ fullName: "", email: "", gender: "female", mobile: "" })}>
                  <Plus className="w-4 h-4 mr-2" /> Add Member
                </Button>
              </div>

              {errors.members?.root && <p className="text-red-500 text-sm mb-4">{errors.members.root.message}</p>}

              <div className="space-y-6">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl relative">
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(index)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                    
                    <h4 className="font-medium mb-4">Member {index + 1}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Input {...register(`members.${index}.fullName` as const)} placeholder="Full Name *" />
                        {errors.members?.[index]?.fullName && <p className="text-red-500 text-xs mt-1">{errors.members[index]?.fullName?.message}</p>}
                      </div>
                      <div>
                        <Input type="email" {...register(`members.${index}.email` as const)} placeholder="Email Address *" />
                        {errors.members?.[index]?.email && <p className="text-red-500 text-xs mt-1">{errors.members[index]?.email?.message}</p>}
                      </div>
                      <div>
                        <Input {...register(`members.${index}.mobile` as const)} placeholder="Mobile Number (Optional)" />
                      </div>
                      <div>
                        <Select onValueChange={(val) => setValue(`members.${index}.gender`, val)} defaultValue="female">
                          <SelectTrigger>
                            <SelectValue placeholder="Gender *" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t">
              <Button type="submit" size="lg" className="w-full md:w-auto md:min-w-[200px]" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit Registration"}
              </Button>
            </div>
          </form>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
