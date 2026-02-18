"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Lock, ArrowRight } from "lucide-react"

interface SignUpFormProps {
  onAuthSuccess: () => void
}

export default function PasswordResetForm({ onAuthSuccess }: SignUpFormProps) {
  const [step, setStep] = useState<"signup" | "verify">("signup")
  const [username, setUsername] = useState("")
  const [publicKey, setPublicKey] = useState("")
  const [keyAlgorithm, setKeyAlgorithm] = useState("RSA-2048")
  const [challenge, setChallenge] = useState<string | null>(null)
  const [signedChallenge, setSignedChallenge] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const mockChallenge = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
      setChallenge(mockChallenge)
      setStep("verify")
    } catch (err) {
      setError("Failed to initiate authentication")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      if (signedChallenge.length > 0) {
        onAuthSuccess()
      } else {
        setError("Please sign the challenge with your private key")
      }
    } catch (err) {
      setError("Verification failed")
    } finally {
      setIsLoading(false)
    }
  }

  if (step === "verify") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              <CardTitle>Verify Identity</CardTitle>
            </div>
            <CardDescription>Sign the challenge with your private key</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Challenge</label>
                <div className="p-3 bg-secondary rounded-lg font-mono text-sm break-all text-muted-foreground">
                  {challenge}
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="signed-challenge" className="text-sm font-medium">
                  Signed Challenge
                </label>
                <textarea
                  id="signed-challenge"
                  placeholder="Paste the signed challenge here..."
                  value={signedChallenge}
                  onChange={(e) => setSignedChallenge(e.target.value)}
                  className="w-full p-3 bg-secondary border border-border rounded-lg text-foreground text-sm font-mono placeholder-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  rows={4}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep("signup")
                    setChallenge(null)
                  }}
                  disabled={isLoading}
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90" disabled={isLoading}>
                  {isLoading ? "Verifying..." : "Verify"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-background to-secondary/20">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent mb-4">
            <Shield className="w-6 h-6 text-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Incidents</h1>
          <p className="text-muted-foreground">Report and track incidents securely</p>
        </div>

        {/* Form Card */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Create Account</CardTitle>
            <CardDescription>Register with cryptographic authentication</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium">
                  Username
                </label>
                <Input
                  id="username"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="bg-secondary border-border placeholder-muted-foreground"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="algorithm" className="text-sm font-medium">
                  Key Algorithm
                </label>
                <select
                  id="algorithm"
                  value={keyAlgorithm}
                  onChange={(e) => setKeyAlgorithm(e.target.value)}
                  className="w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground text-sm placeholder-muted-foreground focus:border-primary focus:outline-none transition-colors"
                >
                  <option value="RSA-2048">RSA-2048</option>
                  <option value="RSA-4096">RSA-4096</option>
                  <option value="Ed25519">Ed25519</option>
                  <option value="ECDSA">ECDSA P-256</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="public-key" className="text-sm font-medium">
                  Public Key
                </label>
                <textarea
                  id="public-key"
                  placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
                  value={publicKey}
                  onChange={(e) => setPublicKey(e.target.value)}
                  required
                  className="w-full p-3 bg-secondary border border-border rounded-md text-foreground text-sm font-mono placeholder-muted-foreground focus:border-primary focus:outline-none transition-colors resize-none"
                  rows={6}
                />
                <p className="text-xs text-muted-foreground">Paste your public key (PEM format)</p>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 rounded-full h-11"
                disabled={isLoading || !username || !publicKey}
              >
                {isLoading ? "Creating Account..." : "Create Account"}
                {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Your private key is stored locally and never transmitted
        </p>
      </div>
    </div>
  )
}
