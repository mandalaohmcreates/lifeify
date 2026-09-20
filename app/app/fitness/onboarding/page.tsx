"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function FitnessOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    primaryGoal: "",
    fitnessLevel: "",
    availableMinutes: 30,
    equipment: [] as string[],
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  const handleFinish = async () => {
    // Later this will POST to /api/fitness/onboarding
    console.log("Saving profile:", profile);
    router.push("/app/dashboard"); // Redirect back to dashboard for now
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>

        {/* Step 1: Goal */}
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800">What is your primary goal?</h2>
            <div className="grid grid-cols-1 gap-3">
              {['Fat Loss', 'Muscle Gain', 'Endurance', 'General Fitness'].map((g) => (
                <button
                  key={g}
                  onClick={() => setProfile({ ...profile, primaryGoal: g })}
                  className={`p-4 rounded-xl border text-left font-medium transition-all ${
                    profile.primaryGoal === g 
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200' 
                      : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Experience */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800">What is your experience level?</h2>
            <div className="grid grid-cols-1 gap-3">
              {['Beginner', 'Intermediate', 'Advanced', 'Athlete'].map((l) => (
                <button
                  key={l}
                  onClick={() => setProfile({ ...profile, fitnessLevel: l })}
                  className={`p-4 rounded-xl border text-left font-medium transition-all ${
                    profile.fitnessLevel === l 
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200' 
                      : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Time */}
        {step === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800">How much time do you have?</h2>
            <p className="text-gray-500">Select your typical available workout duration.</p>
            <div className="grid grid-cols-2 gap-3">
              {[15, 20, 30, 45, 60, 90].map((t) => (
                <button
                  key={t}
                  onClick={() => setProfile({ ...profile, availableMinutes: t })}
                  className={`p-4 rounded-xl border font-medium transition-all text-center ${
                    profile.availableMinutes === t 
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200' 
                      : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                  }`}
                >
                  {t} mins
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Equipment */}
        {step === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800">What equipment do you have?</h2>
            <p className="text-gray-500">Select all that apply.</p>
            <div className="grid grid-cols-2 gap-3">
              {['Bodyweight only', 'Dumbbells', 'Kettlebell', 'Barbell', 'Resistance Bands', 'Full Gym'].map((eq) => {
                const isSelected = profile.equipment.includes(eq);
                return (
                  <button
                    key={eq}
                    onClick={() => {
                      if (isSelected) {
                        setProfile({ ...profile, equipment: profile.equipment.filter(e => e !== eq) });
                      } else {
                        setProfile({ ...profile, equipment: [...profile.equipment, eq] });
                      }
                    }}
                    className={`p-4 rounded-xl border font-medium transition-all text-center ${
                      isSelected 
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200' 
                        : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                    }`}
                  >
                    {eq}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="mt-10 flex justify-between">
          <button 
            onClick={prevStep}
            disabled={step === 1}
            className={`px-6 py-2 rounded-lg font-medium ${step === 1 ? 'opacity-0' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            Back
          </button>
          
          {step < 4 ? (
            <button 
              onClick={nextStep}
              className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 shadow-md"
            >
              Continue
            </button>
          ) : (
            <button 
              onClick={handleFinish}
              className="px-8 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-md"
            >
              Complete Setup
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
