import { AIOutput } from '@/lib/ai/schema';
import { 
  AlertCircle, 
  Activity, 
  BrainCircuit, 
  ListChecks, 
  Stethoscope, 
  ShieldAlert 
} from 'lucide-react';

interface AIInsightCardProps {
  insight: AIOutput;
}

export function AIInsightCard({ insight }: AIInsightCardProps) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center space-x-3 mb-2">
          <BrainCircuit className="w-8 h-8" />
          <h2 className="text-2xl font-bold">Health Intelligence</h2>
        </div>
        <h3 className="text-xl font-semibold mb-2">{insight.title}</h3>
        <p className="text-indigo-100">{insight.summary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Observations & Patterns */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold dark:text-white">What Changed</h3>
          </div>
          <ul className="space-y-2 mb-6">
            {insight.observations.map((obs, i) => (
              <li key={i} className="flex items-start text-sm text-gray-600 dark:text-gray-300">
                <span className="mr-2 mt-1 block w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></span>
                {obs}
              </li>
            ))}
          </ul>

          <div className="flex items-center space-x-2 mb-4">
            <BrainCircuit className="w-5 h-5 text-purple-500" />
            <h3 className="text-lg font-semibold dark:text-white">Possible Patterns</h3>
          </div>
          <ul className="space-y-2">
            {insight.patterns.map((pattern, i) => (
              <li key={i} className="flex items-start text-sm text-gray-600 dark:text-gray-300">
                <span className="mr-2 mt-1 block w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0"></span>
                {pattern}
              </li>
            ))}
          </ul>
        </div>

        {/* Plan & Risk Signals */}
        <div className="space-y-6">
        {/* AI Personalized Plans */}
        {insight.personalizedPlan && (
        <div className="space-y-4">
          
          {/* AI Fitness */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border border-blue-100 dark:border-blue-900/30">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-xl">🏃</span>
              <h3 className="text-md font-semibold text-blue-700 dark:text-blue-400">AI Fitness</h3>
            </div>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <p><span className="font-medium">Focus:</span> {insight.personalizedPlan.fitness.focus}</p>
              <p><span className="font-medium">Intensity:</span> {insight.personalizedPlan.fitness.intensity}</p>
              <p className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg text-blue-800 dark:text-blue-300 mt-2">{insight.personalizedPlan.fitness.recommendation}</p>
            </div>
          </div>

          {/* AI Nutrition */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border border-emerald-100 dark:border-emerald-900/30">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-xl">🥗</span>
              <h3 className="text-md font-semibold text-emerald-700 dark:text-emerald-400">AI Nutrition</h3>
            </div>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <p><span className="font-medium">Focus:</span> {insight.personalizedPlan.nutrition.focus}</p>
              <p><span className="font-medium">Hydration:</span> {insight.personalizedPlan.nutrition.hydrationTarget}</p>
              <p className="bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded-lg text-emerald-800 dark:text-emerald-300 mt-2">{insight.personalizedPlan.nutrition.recommendation}</p>
            </div>
          </div>

          {/* AI Sleep */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow border border-indigo-100 dark:border-indigo-900/30">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-xl">😴</span>
              <h3 className="text-md font-semibold text-indigo-700 dark:text-indigo-400">AI Sleep</h3>
            </div>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              <p><span className="font-medium">Bedtime Target:</span> {insight.personalizedPlan.sleep.targetBedtime}</p>
              <p><span className="font-medium">Wind Down:</span> {insight.personalizedPlan.sleep.windDownRoutine}</p>
              <p className="bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded-lg text-indigo-800 dark:text-indigo-300 mt-2">{insight.personalizedPlan.sleep.recommendation}</p>
            </div>
          </div>
        </div>
        )}

          {insight.riskSignals.length > 0 && (
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-6 shadow border border-orange-100 dark:border-orange-800">
              <div className="flex items-center space-x-2 mb-4">
                <ShieldAlert className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200">Risk Signals</h3>
              </div>
              <ul className="space-y-2">
                {insight.riskSignals.map((signal, i) => (
                  <li key={i} className="flex items-start text-sm text-orange-700 dark:text-orange-300">
                    <span className="mr-2 mt-1 block w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0"></span>
                    {signal}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Safety & Medical Questions */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        {insight.questionsForDoctor.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-3">
              <Stethoscope className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">Discuss with your healthcare provider</h4>
            </div>
            <ul className="space-y-2">
              {insight.questionsForDoctor.map((q, i) => (
                <li key={i} className="text-sm text-gray-600 dark:text-gray-400 italic">"{q}"</li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="flex items-start space-x-3 text-xs text-gray-500 dark:text-gray-500 border-t border-gray-200 dark:border-gray-700 pt-4 mb-6">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{insight.safetyNotice}</p>
        </div>

        {/* Ask About Your Health - UX Requirement */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <input 
                type="text" 
                placeholder="Ask your Health Intelligence Engine..." 
                className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-3 text-sm font-semibold transition-all shrink-0 shadow-md">
              Ask AI
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-3">
            Your personal AI health coach understands your sleep, nutrition, and fitness context.
          </p>
        </div>
      </div>

    </div>
  );
}
