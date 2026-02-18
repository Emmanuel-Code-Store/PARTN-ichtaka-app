"use client";

import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, ArrowRight, Key, Smartphone } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { deriveKeyPair, signChallenge } from "@/lib/crypto-utils";
import { useAuthEndpoints } from "@/hooks/useAuthEndpoints";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { paths } from "@/paths";

enum LoginStep {
  PSEUDONYM = "pseudonym",
  UNLOCK = "unlock", // Choice between PIN or Mnemonic
  MNEMONIC = "mnemonic",
  PIN = "pin",
}

const pseudonymSchema = z.object({
  pseudonym: z.string().min(3, "Pseudonym must be at least 3 characters"),
});

const mnemonicSchema = z.object({
  mnemonic: z
    .string()
    .min(10, "Please enter your full 12-word recovery phrase"),
});

const pinSchema = z.object({
  pin: z.string().min(4, "PIN must be at least 4 digits"),
});

type PseudonymFormData = z.infer<typeof pseudonymSchema>;
type MnemonicFormData = z.infer<typeof mnemonicSchema>;
type PinFormData = z.infer<typeof pinSchema>;

export default function LoginForm() {
  const [step, setStep] = useState<LoginStep>(LoginStep.PSEUDONYM);
  const [pseudonym, setPseudonym] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { actions, encryptedMnemonic } = useAuthStore();
  const { login, verify } = useAuthEndpoints();

  const pseudonymForm = useForm<PseudonymFormData>({
    resolver: zodResolver(pseudonymSchema),
    defaultValues: { pseudonym: "" },
  });

  const mnemonicForm = useForm<MnemonicFormData>({
    resolver: zodResolver(mnemonicSchema),
    defaultValues: { mnemonic: "" },
  });

  const pinForm = useForm<PinFormData>({
    resolver: zodResolver(pinSchema),
    defaultValues: { pin: "" },
  });

  const onPseudonymSubmit = (data: PseudonymFormData) => {
    setPseudonym(data.pseudonym);
    if (encryptedMnemonic) {
      setStep(LoginStep.UNLOCK);
    } else {
      setStep(LoginStep.MNEMONIC);
    }
  };

  const handleVerification = async (mnemonic: string) => {
    // 1. Derive keypair
    const { privateKey } = await deriveKeyPair(mnemonic);

    console.log("Got Here");
    // 2. Get login challenge
    const loginResponse = await login(pseudonym);
    if (!loginResponse) {
      return;
    }

    // 3. Sign challenge
    const signature = await signChallenge(privateKey, loginResponse.challenge);

    // 4. Verify
    const authData = await verify(pseudonym, signature);
    if (!authData) {
      return;
    }

    // 6. Update store
    actions.setAuthData({
      id: authData.user_id,
      pseudonym: authData.pseudonym,
    });

    // 7. Keep mnemonic in memory for current session
    await actions.setMnemonic(mnemonic);
  };

  const onMnemonicSubmit = async (data: MnemonicFormData) => {
    setIsLoading(true);
    try {
      await handleVerification(data.mnemonic);
      toast.success("Logged in successfully!");
      router.push(paths.app.home);
    } catch (err: any) {
      console.error(err);
      toast.error(
        err.response?.data?.detail ||
        "Login failed. Check your recovery phrase.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onPinSubmit = async (data: PinFormData) => {
    setIsLoading(true);
    try {
      const success = await actions.unlockWithPIN(data.pin);
      if (!success) {
        toast.error("Invalid PIN");
        setIsLoading(false);
        return;
      }

      // Mnemonic is now in useAuthStore memory after unlock
      const state = useAuthStore.getState();
      if (!state.mnemonic) throw new Error("Mnemonic missing after unlock");

      await handleVerification(state.mnemonic);
      toast.success("Welcome back!");
      router.push(paths.app.home);
    } catch (err: any) {
      console.error(err);
      toast.error("Authentication failed. Please use your recovery phrase.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderPseudonymStep = () => (
    <form
      onSubmit={pseudonymForm.handleSubmit(onPseudonymSubmit)}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="pseudonym"
          className="text-sm font-medium"
        >
          Pseudonym
        </label>
        <Input
          id="pseudonym"
          placeholder="Enter your anonymous name"
          {...pseudonymForm.register("pseudonym")}
          className="bg-secondary border-border"
        />
        {pseudonymForm.formState.errors.pseudonym && (
          <p className="text-xs text-destructive">
            {pseudonymForm.formState.errors.pseudonym.message}
          </p>
        )}
      </div>
      <Button
        type="submit"
        className="w-full bg-primary hover:bg-primary/90 rounded-full h-11"
      >
        Next
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </form>
  );

  const renderUnlockChoice = () => (
    <div className="space-y-4">
      <Button
        variant="outline"
        onClick={() => setStep(LoginStep.PIN)}
        className="w-full h-16 flex items-center justify-start gap-4 px-6"
      >
        <Smartphone className="w-6 h-6 text-primary" />
        <div className="text-left">
          <div className="font-bold">Unlock with PIN</div>
          <div className="text-xs text-muted-foreground">
            Quick access for this device
          </div>
        </div>
      </Button>
      <Button
        variant="outline"
        onClick={() => setStep(LoginStep.MNEMONIC)}
        className="w-full h-16 flex items-center justify-start gap-4 px-6"
      >
        <Key className="w-6 h-6 text-primary" />
        <div className="text-left">
          <div className="font-bold">Use Recovery phrase</div>
          <div className="text-xs text-muted-foreground">
            Required for new devices
          </div>
        </div>
      </Button>
      <Button
        variant="ghost"
        onClick={() => setStep(LoginStep.PSEUDONYM)}
        className="w-full"
      >
        Back
      </Button>
    </div>
  );

  const renderMnemonicStep = () => (
    <form
      onSubmit={mnemonicForm.handleSubmit(onMnemonicSubmit)}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="mnemonic"
          className="text-sm font-medium"
        >
          12-Word Phrase
        </label>
        <textarea
          id="mnemonic"
          placeholder="Enter your 12 words separated by spaces..."
          {...mnemonicForm.register("mnemonic")}
          className="w-full p-3 bg-secondary border border-border rounded-lg text-foreground text-sm font-mono focus:border-primary focus:outline-none min-h-25"
        />
        {mnemonicForm.formState.errors.mnemonic && (
          <p className="text-xs text-destructive">
            {mnemonicForm.formState.errors.mnemonic.message}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          onClick={() => setStep(LoginStep.PSEUDONYM)}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-2 bg-primary hover:bg-primary/90"
        >
          {isLoading ? "Logging in..." : "Login"}
        </Button>
      </div>
    </form>
  );

  const renderPinStep = () => (
    <form
      onSubmit={pinForm.handleSubmit(onPinSubmit)}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="pin"
          className="text-sm font-medium"
        >
          Session PIN
        </label>
        <Input
          id="pin"
          type="password"
          placeholder="Enter your device PIN"
          {...pinForm.register("pin")}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "");
            pinForm.setValue("pin", val);
          }}
          className="bg-secondary text-center text-2xl tracking-widest h-14"
          autoFocus
        />
        {pinForm.formState.errors.pin && (
          <p className="text-xs text-destructive">
            {pinForm.formState.errors.pin.message}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          onClick={() => setStep(LoginStep.UNLOCK)}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-2 bg-primary hover:bg-primary/90"
        >
          {isLoading ? "Unlocking..." : "Unlock & Login"}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-linear-to-b from-background to-secondary/20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-linear-to-br from-primary to-accent mb-4">
            <Shield className="w-6 h-6 text-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Incidents</h1>
          <p className="text-muted-foreground">Welcome back, Agent</p>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>
              {step === LoginStep.PSEUDONYM
                ? "Identity Verification"
                : step === LoginStep.UNLOCK
                  ? "Choose Unlock Method"
                  : step === LoginStep.MNEMONIC
                    ? "Recovery Login"
                    : "Fast Unlock"}
            </CardTitle>
            <CardDescription>

              <div
                className="flex items-start sm:items-center p-4 mb-4 text-sm text-green-800 bg-gray-100 rounded-md"
                role="alert"
              >
                <svg
                  className="w-4 h-4 mr-2 flex-shrink-0 text-gray-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11V5a1 1 0 10-2 0v2a1 1 0 102 0zm-1 4a1 1 0 100 2 1 1 0 000-2z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  {step === LoginStep.PSEUDONYM &&
                    "Enter your pseudonym to continue"}
                  {step === LoginStep.UNLOCK &&
                    "How would you like to verify your identity?"}
                  {step === LoginStep.MNEMONIC &&
                    "Enter your 12-word recovery phrase"}
                  {step === LoginStep.PIN &&
                    "Enter your 4-8 digit session PIN"}
                </span>
              </div>


            </CardDescription>

          </CardHeader>
          <CardContent>
            {step === LoginStep.PSEUDONYM && renderPseudonymStep()}
            {step === LoginStep.UNLOCK && renderUnlockChoice()}
            {step === LoginStep.MNEMONIC && renderMnemonicStep()}
            {step === LoginStep.PIN && renderPinStep()}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          New to this app?{" "}
          <a
            href="/auth/signup"
            className="text-primary hover:underline font-medium"
          >
            Sign up instead
          </a>
        </p>
      </div>
    </div>
  );
}
