"use client";

import React, { useState, useEffect } from "react";
import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Link,
  Navbar,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
} from "@nextui-org/react";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { Loader2, User } from "lucide-react";
import { signOut } from "@/components/tutorme/auth/signout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { FormMultiSelectDropdown } from "@/components/tutorme/inputs/FormMultiSelectDropdown";
import { subjectsOptions } from "@/components/utils/common";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { BsExclamationCircle } from "react-icons/bs";

export function TeacherNavbarClient({ user }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();
  const routerUrl = usePathname();

  const menuItems = [
    { label: "Dashboard", link: "/teacher/tutor-requests" },
    { label: "Create a Request", link: "/teacher/request/create" },
    { label: "Tutor Pairings", link: "/teacher/tutor-pairings" },
  ];

  const form = useForm({
    defaultValues: {
      classes: [],
    },
  });

  const fetchProfile = async () => {
    setInitialLoading(true);
    try {
      const response = await fetch("/api/teacher/profile", {
        cache: "no-store",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.classes) {
          form.setValue("classes", JSON.parse(data.classes));
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleProfileOpen = () => {
    setIsProfileOpen(true);
    setSuccess(false);
    setError("");
    fetchProfile();
  };

  async function onSubmit(data) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classes: data.classes,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update profile");
      }

      setSuccess(true);
      toast({
        title: "Profile Updated",
        description: "Your class preferences have been saved successfully.",
      });

      setTimeout(() => {
        setIsProfileOpen(false);
      }, 1000);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar
        onMenuOpenChange={setIsMenuOpen}
        maxWidth="full"
        classNames={{
          item: [
            "flex",
            "relative",
            "h-full",
            "items-center",
            "data-[active=true]:after:content-['']",
            "data-[active=true]:after:absolute",
            "data-[active=true]:after:bottom-0",
            "data-[active=true]:after:left-0",
            "data-[active=true]:after:right-0",
            "data-[active=true]:after:h-[2px]",
            "data-[active=true]:after:rounded-[2px]",
            "data-[active=true]:after:bg-primary",
          ],
        }}
      >
        <NavbarContent>
          <NavbarMenuToggle
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="sm:hidden"
          />
          <Link href="/teacher/tutor-requests">
            <h1 className="text-lg font-semibold text-primary mr-6 whitespace-nowrap">
              <span className="text-black">NHS</span> TutorMe
            </h1>
          </Link>

          <NavbarContent className="hidden sm:flex gap-6" justify="center">
            {menuItems.map((item, index) => (
              <NavbarItem
                key={`${item.label}-${index}`}
                isActive={routerUrl === item.link}
              >
                <Link
                  href={item.link}
                  aria-current={routerUrl === item.link ? "page" : undefined}
                  color={routerUrl === item.link ? "" : "foreground"}
                >
                  {item.label}
                </Link>
              </NavbarItem>
            ))}
          </NavbarContent>
        </NavbarContent>

        <NavbarContent justify="end">
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                isBordered
                as="button"
                className="transition-transform"
                color="secondary"
                name={user.name}
                size="sm"
                src={user.image}
              />
            </DropdownTrigger>
            <DropdownMenu aria-label="Profile Actions">
              <DropdownItem
                key="signed-in"
                className="h-14 gap-2"
                textValue="Signed in info"
              >
                <p className="font-semibold">Signed in as</p>
                <p className="font-semibold">{user.email}</p>
              </DropdownItem>
              <DropdownItem
                key="profile"
                startContent={<User className="h-4 w-4" />}
                onClick={handleProfileOpen}
              >
                Profile
              </DropdownItem>
              <DropdownItem
                key="logout"
                color="danger"
                onClick={() => signOut()}
              >
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </NavbarContent>

        <NavbarMenu>
          {menuItems.map((item, index) => (
            <NavbarMenuItem
              key={`${item.label}-${index}`}
              isActive={routerUrl === item.link}
            >
              <Link
                className="w-full"
                href={item.link}
                size="lg"
                color={routerUrl === item.link ? "" : "foreground"}
              >
                {item.label}
              </Link>
            </NavbarMenuItem>
          ))}
        </NavbarMenu>
      </Navbar>

      {/* Profile Modal */}
      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Teacher Profile</DialogTitle>
            <DialogDescription>
              Select the classes you teach to help match students with the right
              tutors.
            </DialogDescription>
          </DialogHeader>

          {initialLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className={cn("space-y-6", {
                  "opacity-50 pointer-events-none": loading,
                })}
              >
                <FormMultiSelectDropdown
                  name="classes"
                  label="Classes You Teach"
                  options={subjectsOptions}
                  form={form}
                  isRequired
                  disabled={loading}
                />

                {error && (
                  <p className="text-destructive flex items-center gap-2 text-sm">
                    <BsExclamationCircle />
                    <span>{error}</span>
                  </p>
                )}

                <div className="flex gap-3 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsProfileOpen(false)}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || success}
                    className={cn({
                      "bg-green-500 hover:bg-green-600": success,
                    })}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : success ? (
                      "Saved!"
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
