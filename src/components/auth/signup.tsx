"use client";

import { useState, useEffect } from "react";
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
import {
  Shield,
  CheckCircle2,
  Copy,
  ArrowRight,
  RefreshCcw,
} from "lucide-react";
import {
  generateMnemonic,
  hashMnemonicWords,
  signChallenge,
} from "@/lib/crypto-utils";
import { useAuthStore } from "@/store/auth-store";
import { useAuthEndpoints } from "@/hooks/useAuthEndpoints";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { paths } from "@/paths";

enum SignupStep {
  INFO = "info",
  MNEMONIC = "mnemonic",
  PIN = "pin",
}

const infoSchema = z.object({
  pseudonym: z.string().min(3, "Pseudonym must be at least 3 characters"),
});

const pinSchema = z
  .object({
    pin: z.string().min(4, "PIN must be at least 4 digits"),
    confirmPin: z.string().min(4, "PIN must be at least 4 digits"),
  })
  .refine((data) => data.pin === data.confirmPin, {
    message: "PINs do not match",
    path: ["confirmPin"],
  });

type InfoFormData = z.infer<typeof infoSchema>;
type PinFormData = z.infer<typeof pinSchema>;

export default function SignUpForm() {
  const [step, setStep] = useState<SignupStep>(SignupStep.INFO);
  const [mnemonic, setMnemonic] = useState<string>("");
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { actions } = useAuthStore();
  const { checkPseudonym, signup, verify } = useAuthEndpoints();

  const infoForm = useForm<InfoFormData>({
    resolver: zodResolver(infoSchema),
    defaultValues: { pseudonym: "" },
  });

  const pinForm = useForm<PinFormData>({
    resolver: zodResolver(pinSchema),
    defaultValues: { pin: "", confirmPin: "" },
  });

  const pseudonym = infoForm.watch("pseudonym");

  useEffect(() => {
    if (pseudonym.length < 3) {
      setIsAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsChecking(true);
      const available = await checkPseudonym(pseudonym);
      setIsAvailable(available);
      setIsChecking(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [pseudonym, checkPseudonym]);

  const onInfoSubmit = (data: InfoFormData) => {
    if (!isAvailable) {
      toast.error("This pseudonym is already taken");
      return;
    }
    const newMnemonic = generateMnemonic();
    setMnemonic(newMnemonic);
    setStep(SignupStep.MNEMONIC);
    toast.success("Recovery phrase generated!");
  };

  const copyMnemonic = () => {
    navigator.clipboard.writeText(mnemonic);
    toast.success("Phrase copied to clipboard");
  };

  const onPinSubmit = async (data: PinFormData) => {
    setIsLoading(true);
    try {
      // 1. Get public key and word hashes
      await actions.setMnemonic(mnemonic);
      const state = useAuthStore.getState();
      if (!state.keyPair) throw new Error("Keypair derivation failed");

      const wordHashes = await hashMnemonicWords(mnemonic);

      // 2. Signup (get challenge)
      const challenge = await signup(
        pseudonym,
        state.keyPair.publicKey,
        wordHashes,
      );

      if (!challenge) {
        return;
      }

      // 3. Sign the challenge
      const signature = await signChallenge(
        state.keyPair.privateKey,
        challenge,
      );

      // 4. Verify with signed challenge
      const authData = await verify(pseudonym, signature);

      if (!authData) {
        return;
      }

      // 6. Update store with backend data
      actions.setAuthData({
        id: authData.user_id,
        pseudonym: authData.pseudonym,
      });

      // 7. Setup PIN locally
      await actions.setupPIN(data.pin, mnemonic);

      toast.success("Account created successfully!");
      router.push(paths.app.home);
    } catch (err: any) {
      console.error(err);
      toast.error(
        err.response?.data?.detail || "Signup failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderInfoStep = () => (
    <form
      onSubmit={infoForm.handleSubmit(onInfoSubmit)}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="pseudonym"
          className="text-sm font-medium"
        >
          Digital Identity
        </label>
        <div className="relative">
          <Input
            id="pseudonym"
            placeholder="Choose an anonymous name"
            {...infoForm.register("pseudonym")}
            className={`bg-secondary border-border pr-10 ${
              isAvailable === true
                ? "border-green-500/50"
                : isAvailable === false
                  ? "border-destructive/50"
                  : ""
            }`}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isChecking ? (
              <RefreshCcw className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : isAvailable === true ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : null}
          </div>
        </div>
        {infoForm.formState.errors.pseudonym && (
          <p className="text-xs text-destructive">
            {infoForm.formState.errors.pseudonym.message}
          </p>
        )}
        {isAvailable === false && (
          <p className="text-xs text-destructive">
            This pseudonym is already taken
          </p>
        )}
      </div>
      <Button
        type="submit"
        disabled={!isAvailable}
        className="w-full bg-primary hover:bg-primary/90 rounded-full h-11"
      >
        Generate Identity
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </form>
  );

  const renderMnemonicStep = () => (
    <div className="space-y-6">
      <div className="p-4 bg-secondary/50 border border-border rounded-xl text-center">
        <div className="grid grid-cols-3 gap-2">
          {mnemonic.split(" ").map((word, i) => (
            <div
              key={i}
              className="flex gap-2 items-center bg-background p-2 rounded border border-border/50"
            >
              <span className="text-[10px] text-muted-foreground">{i + 1}</span>
              <span className="text-sm font-mono font-medium">{word}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={copyMnemonic}
          className="flex-1"
        >
          <Copy className="w-4 h-4 mr-2" />
          Copy
        </Button>
        <Button
          onClick={() => setStep(SignupStep.PIN)}
          className="flex-1 bg-primary"
        >
          Confirm
        </Button>
      </div>
    </div>
  );

  const renderPinStep = () => (
    <form
      onSubmit={pinForm.handleSubmit(onPinSubmit)}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Session PIN</label>
          <Input
            type="password"
            maxLength={8}
            placeholder="4-8 digits"
            {...pinForm.register("pin")}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              pinForm.setValue("pin", val);
            }}
            className="text-center text-lg tracking-widest bg-secondary"
          />
          {pinForm.formState.errors.pin && (
            <p className="text-xs text-destructive">
              {pinForm.formState.errors.pin.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Confirm PIN</label>
          <Input
            type="password"
            maxLength={8}
            placeholder="Repeat PIN"
            {...pinForm.register("confirmPin")}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              pinForm.setValue("confirmPin", val);
            }}
            className="text-center text-lg tracking-widest bg-secondary"
          />
          {pinForm.formState.errors.confirmPin && (
            <p className="text-xs text-destructive">
              {pinForm.formState.errors.confirmPin.message}
            </p>
          )}
        </div>
      </div>
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-primary h-11 rounded-full"
      >
        {isLoading ? "Securing Account..." : "Complete Setup"}
      </Button>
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
          <p className="text-muted-foreground">Shadow Communications Network</p>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>
              {step === SignupStep.INFO
                ? "Create Identity"
                : step === SignupStep.MNEMONIC
                  ? "Recovery Phrase"
                  : "Security Lock"}
            </CardTitle>
            <CardDescription>
              {step === SignupStep.INFO && "Choose your pseudonym to begin"}
              {step === SignupStep.MNEMONIC &&
                "Write down these 12 words. They are your ONLY way to recover your account."}
              {step === SignupStep.PIN &&
                "Set a quick PIN for this device session"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === SignupStep.INFO && renderInfoStep()}
            {step === SignupStep.MNEMONIC && renderMnemonicStep()}
            {step === SignupStep.PIN && renderPinStep()}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <a
            href="/auth/login"
            className="text-primary hover:underline font-medium"
          >
            Log in instead
          </a>
        </p>
      </div>
    </div>
  );
}
