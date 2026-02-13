"use client";

import { login } from "@/actions/auth";
import { HookFormInput } from "@/components/hook-form/hook-form-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  loginFormDefaultvalues,
  loginFormSchema,
  LoginFormType,
} from "@/form-schemas/login";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    register,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormType>({
    defaultValues: loginFormDefaultvalues,
    resolver: zodResolver(loginFormSchema),
  });

  const searchParams = useSearchParams();

  useEffect(() => {
    setValue("redirectTo", searchParams.get("callbackURL") ?? "/dashboard");
  }, [searchParams, setValue]);

  const onSubmit = async (formData: LoginFormType) => {
    setIsLoading(true);

    const result = await login(formData);
    toast.error(result);

    setIsLoading(false);
  };

  const onError = () => {
    console.log(errors);
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="mb-3">
          <CardTitle>Login to Farmlokal Admin Dashboard</CardTitle>
          <CardDescription>Enter your username and password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, onError)}>
            <FieldGroup className="gap-3">
              {/* hidden input for redirect */}
              <Input type="hidden" {...register("redirectTo")} />

              <HookFormInput
                required
                name="username"
                control={control}
                label="Username"
                placeholder="Your username"
                disabled={isLoading}
              />

              <div className="relative">
                <HookFormInput
                  required
                  name="password"
                  control={control}
                  label="Password"
                  placeholder="Your password"
                  type={showPassword ? "text" : "password"}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-9 right-3 text-gray-500
                    hover:text-gray-700 focus:outline-none
                    disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </button>
              </div>

              <Field>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Spinner className="size-10 p-1.5" />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
